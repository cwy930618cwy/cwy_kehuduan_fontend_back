<template>
  <section class="match-page">
    <div class="bar">
      <h2>比赛管理</h2>
      <el-button type="primary" size="small" icon="el-icon-plus" @click="edit()">新增比赛</el-button>
    </div>
    <div v-if="error" class="bar">
      <el-alert :title="error" type="error" :closable="false" />
      <el-button size="small" @click="load()">重试</el-button>
    </div>
    <div v-loading="loading" class="workspace">
      <div class="panel">
        <div class="filters">
          <el-select v-model="year" size="small" placeholder="全部年份" clearable filterable @change="load()">
            <el-option v-for="y in years" :key="y" :value="y" :label="y + ' 年'" />
          </el-select>
          <el-select v-model="competitionId" size="small" placeholder="全部赛事" clearable @change="load()">
            <el-option v-for="c in catalog.competitions" :key="c.id" :value="c.id" :label="c.name" />
          </el-select>
        </div>
        <div class="count">比赛列表 · {{ total }} 场</div>
        <button v-for="row in rows" :key="row.id" class="fixture" :class="{ active: current && current.id === row.id }" @click="select(row.id)">
          <span class="meta">{{ row.matchDate }} · {{ row.stage }}</span>
          <span class="teams">
            <b>{{ team(row.homeTeamId) }}</b>
            <strong>{{ score(row) }}</strong>
            <b>{{ team(row.awayTeamId) }}</b>
          </span>
          <span class="meta">{{ season(row) }} · {{ row.published ? '已发布' : '草稿' }}</span>
        </button>
        <p v-if="!rows.length && !loading" class="empty">暂无符合条件的比赛</p>
        <el-pagination v-if="total > 20" small layout="prev, pager, next" :page-size="20" :pager-count="5" :total="total" :current-page="page" @current-change="load($event)" />
      </div>
      <article v-if="current" v-loading="reading" class="panel">
        <header class="board">
          <div class="bar">
            <span>{{ season(current) }} / {{ current.stage }}</span>
            <el-button size="mini" plain icon="el-icon-edit" @click="edit(current)">编辑比赛</el-button>
          </div>
          <div class="teams">
            <b>{{ team(current.homeTeamId) }}</b>
            <strong>{{ score(current) }}</strong>
            <b>{{ team(current.awayTeamId) }}</b>
          </div>
          <div class="location">{{ current.matchDate }} {{ current.stadium }}</div>
        </header>
        <div class="body">
          <h3>比赛经过</h3>
          <div class="summary">{{ current.summary || '暂无赛况记录' }}</div>
          <h3>双方阵容</h3>
          <div class="lists">
            <section v-for="id in [current.homeTeamId, current.awayTeamId]" :key="id">
              <div class="side">
                {{ team(id) }} · {{ lineup(id).length }} 人
                <span class="formation">{{ formationLabel(id) }}</span>
              </div>
              <button v-for="entry in lineup(id)" :key="entry.playerId" class="person" @click="player = players[entry.playerId]">
                <player-avatar :size="30" :player="players[entry.playerId]" />
                <span>{{ entry.shirtNumber == null ? '' : entry.shirtNumber + ' ' }}{{ players[entry.playerId].name }}</span>
                <small>{{ entry.starter ? '' : '替补 ' }}{{ entry.positionName }}</small>
              </button>
            </section>
          </div>
          <div v-if="sources.length" class="sources">
            <a v-for="(url, index) in sources" :key="index" :href="url" target="_blank" rel="noopener noreferrer">资料来源 {{ index + 1 }} <i class="el-icon-link" /></a>
          </div>
        </div>
      </article>
    </div>
    <el-dialog v-if="player" :visible="true" title="球员档案" width="min(450px, 94vw)" @close="player = null">
      <player-avatar :size="62" :player="player" />
      <h3>{{ player.name }} {{ player.originalName }}</h3>
      <p>{{ player.nationality }} {{ player.birthDate ? player.birthDate + ' 出生' : '生日待补充' }}</p>
      <p class="summary">{{ player.bio || '简介待补充' }}</p>
      <el-button type="text" @click="editingPlayer = player">编辑球员资料</el-button>
    </el-dialog>
    <record-dialog v-if="editingPlayer" kind="players" :item="editingPlayer" @close="editingPlayer = null" @saved="playerSaved" />
    <match-editor v-if="editing" :item="editing" :catalog="catalog" @close="editing = null" @saved="saved" @created-record="addRecord" />
  </section>
</template>

<script>
import { getCatalog, getMatches, getMatch } from '@/api/football'
import { byId, score, emptyCatalog } from './catalog'
import RecordDialog from './RecordDialog'
import MatchEditor from './MatchEditor'
import PlayerAvatar from './PlayerAvatar'

export default {
  name: 'FootballMatches',
  components: { MatchEditor, RecordDialog, PlayerAvatar },
  data() {
    return {
      catalog: emptyCatalog(), current: null, year: '', competitionId: '', page: 1,
      total: 0, rows: [], loading: false, reading: false, error: '', request: 0,
      player: null, editingPlayer: null, editing: null, lastSeason: null
    }
  },
  computed: {
    years() {
      const years = new Set()
      this.catalog.seasons.forEach(s => {
        for (let y = s.startYear; y <= s.endYear; y++) years.add(y)
      })
      return Array.from(years).sort((a, b) => a - b)
    },
    players() {
      const map = {}
      this.catalog.players.forEach(p => { map[p.id] = p })
      return map
    },
    sources() {
      return ((this.current && this.current.source) || '').split(/\s+/).filter(url => /^https?:\/\//i.test(url))
    }
  },
  created() {
    this.load()
  },
  methods: {
    score,
    team(id) {
      return byId(this.catalog.teams, id).name
    },
    season(row) {
      return byId(this.catalog.seasons, row.seasonId).name
    },
    lineup(id) {
      return this.current.lineup.filter(r => r.teamId === id)
    },
    formationLabel(id) {
      const layout = id === this.current.homeTeamId ? this.current.homeFormation : this.current.awayFormation
      if (!layout) return ''
      const suffix = { recorded: '', inferred: ' · 推算', default: ' · 示意' }
      return layout.code + suffix[layout.source]
    },
    async load(page = 1, focusId) {
      const request = ++this.request
      this.loading = true
      this.error = ''
      this.page = page
      this.current = null
      this.rows = []
      this.total = 0
      try {
        const [catalog, list] = await Promise.all([
          getCatalog(), getMatches({ year: this.year || undefined, competitionId: this.competitionId || undefined, page })
        ])
        if (request !== this.request) return
        this.catalog = catalog.data
        this.rows = list.data.records
        this.total = list.data.total
        if (this.rows.length) await this.select(focusId || this.rows[0].id)
      } catch (e) {
        this.error = e.message
      } finally {
        this.loading = false
      }
    },
    async select(id) {
      const request = ++this.request
      this.reading = true
      try {
        const { data } = await getMatch(id)
        if (request === this.request) this.current = data
      } catch (e) {
        this.error = e.message
      } finally {
        this.reading = false
      }
    },
    edit(match) {
      if (!this.catalog.seasons.length) return this.$message.warning('请先在赛事管理中添加届次')
      const season = this.catalog.seasons.find(s => (!this.competitionId || s.competitionId === this.competitionId) &&
        (!this.year || (s.startYear <= this.year && s.endYear >= this.year)))
      this.editing = match || { seasonId: this.lastSeason || (season && season.id), lineup: [] }
    },
    saved(match) {
      this.editing = null
      this.lastSeason = match.seasonId
      this.year = Number(match.matchDate.slice(0, 4))
      this.competitionId = byId(this.catalog.seasons, match.seasonId).competitionId
      this.load(1, match.id)
    },
    addRecord(kind, record) {
      this.catalog[kind].push(record)
    },
    async playerSaved(person) {
      this.editingPlayer = null
      const current = this.players[person.id]
      const avatarChanged = current.avatar !== person.avatar
      Object.assign(current, person)
      if (!avatarChanged) return
      // 编辑的是对象路径，预览要重新获取后端解析的地址。
      current.avatarUrl = null
      try {
        const { data } = await getCatalog()
        if (current.avatar === person.avatar) current.avatarUrl = byId(data.players, person.id).avatarUrl
      } catch (e) {
        this.$message.warning('资料已保存，头像预览刷新失败，请重新打开比赛')
      }
    }
  }
}
</script>

<style scoped>
.match-page { padding: 24px; color: #22334a; background: #f3f6fa; min-height: calc(100vh - 85px); }
.bar, .filters, .person, .sources { display: flex; align-items: center; gap: 12px; }
.bar { justify-content: space-between; margin-bottom: 18px; }
h2 { font-size: 21px; margin: 0; }
h3 { font-size: 16px; margin: 3px 0 12px; }
.workspace { display: grid; grid-template-columns: minmax(305px, 32%) minmax(0, 1fr); gap: 18px; align-items: start; }
.panel { background: #fff; border: 1px solid #e0e6ed; border-radius: 10px; overflow: hidden; }
.filters { padding: 16px; }
.side { display: flex; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
.formation { color: #09654f; font-weight: 650; }
.count, .side { background: #f3f6fa; font-size: 13px; font-weight: 600; padding: 10px 16px; }
button.fixture, button.person { cursor: pointer; background: white; border: 0; width: 100%; text-align: left; color: inherit; border-bottom: 1px solid #edf1f6; }
button.fixture { padding: 17px 14px; border-left: 4px solid transparent; }
button.fixture.active, button.fixture:hover, button.person:hover { background: #edf8f6; border-left-color: #12846e; }
.meta, .empty, small { font-size: 12px; color: #61748b; }
.empty { padding: 20px; text-align: center; }
.teams { display: grid; align-items: center; grid-template-columns: 1fr auto 1fr; font-size: 16px; gap: 20px; margin: 14px 0; }
.teams b:first-child { text-align: right; }
.teams strong { font-size: 22px; font-variant-numeric: tabular-nums; }
.board { padding: 18px 24px 22px; background: linear-gradient(115deg,#152943,#155c60); color: #eefbf9; font-size: 13px; line-height: 1.6; }
.board .teams { color: white; font-size: 23px; gap: 28px; }
.board strong { font-size: 36px; }
.location { text-align: center; color: #c5e1e4; }
.body { padding: 20px 24px; }
.summary { white-space: pre-line; overflow-wrap: anywhere; font-size: 14px; line-height: 1.95; margin-bottom: 22px; }
.lists { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 16px; }
.person { padding: 8px; font-size: 14px; gap: 8px; }
.person .el-avatar { flex: none; background: #e1ebfa; color: #214b83; }
.lists section + section .el-avatar { background: #dff3ed; color: #12684c; }
small { margin-left: auto; flex-shrink: 0; }
.sources { margin-top: 20px; color: #127360; font-size: 13px; flex-wrap: wrap; }
@media(max-width: 1080px) { .workspace { grid-template-columns: 1fr; } }
@media(max-width: 680px) { .match-page { padding: 12px; } .lists { grid-template-columns: 1fr; } .board .teams { font-size: 18px; gap: 12px; } }
</style>
