<template>
  <el-dialog
    :title="draft.id ? '编辑比赛' : '新增比赛'"
    :visible="true"
    top="4vh"
    width="min(970px, 96vw)"
    :close-on-click-modal="false"
    :before-close="close"
    append-to-body
  >
    <el-form class="editor" size="small" label-position="top" @submit.native.prevent>
      <div class="basic">
        <el-form-item label="届次 / 赛季" required>
          <el-select v-model="draft.seasonId" filterable>
            <el-option v-for="s in catalog.seasons" :key="s.id" :value="s.id" :label="s.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="比赛日期（当地）" required>
          <el-date-picker v-model="draft.matchDate" :default-value="defaultDate" type="date" value-format="yyyy-MM-dd" placeholder="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="阶段 / 轮次" required>
          <el-input v-model.trim="draft.stage" maxlength="100" placeholder="小组赛第 1 组 · 第 1 轮" />
        </el-form-item>
      </div>
      <div class="two">
        <div v-for="side in sides" :key="side.key" class="pair">
          <el-form-item :label="side.title" required>
            <el-select :value="draft[side.key]" filterable placeholder="选择球队" @input="changeTeam(side.key, $event)">
              <el-option v-for="t in catalog.teams" :key="t.id" :label="t.name" :value="t.id" :disabled="t.id === draft[side.other]" />
            </el-select>
            <el-button type="text" @click="create('teams', side.key)">+ 新球队</el-button>
          </el-form-item>
          <el-form-item label="进球">
            <el-input v-model="draft[side.score]" maxlength="3" placeholder="待补" />
          </el-form-item>
        </div>
      </div>
      <el-form-item label="球场">
        <el-input v-model.trim="draft.stadium" maxlength="160" />
      </el-form-item>
      <el-form-item label="比赛经过">
        <el-input v-model="draft.summary" type="textarea" :rows="5" maxlength="10000" placeholder="每行记录一次进球或关键事件" />
      </el-form-item>
      <el-form-item label="资料来源">
        <el-input v-model="draft.source" type="textarea" :rows="2" maxlength="4000" placeholder="每行一条来源链接" />
      </el-form-item>
      <div class="two">
        <section v-for="side in sides" :key="side.key" class="squad">
          <div class="heading">
            <b>{{ team(draft[side.key]) || side.title }} · {{ roster(side.key).length }} 人</b>
            <el-button type="text" :disabled="!draft[side.key] || !draft.matchDate" @click="copy(side.key)">沿用上场阵容</el-button>
          </div>
          <div class="formation-choice">
            <b>首发阵型</b>
            <el-select
              v-model="draft[side.formation].selectedCode"
              :disabled="!draft[side.key]"
              filterable
              clearable
              placeholder="自动排阵"
              no-match-text="未找到阵型"
            >
              <el-option label="自动排阵" value="" />
              <el-option-group v-for="group in formationGroups" :key="group.label" :label="group.label">
                <el-option v-for="code in group.codes" :key="code" :value="code" :label="code" />
              </el-option-group>
            </el-select>
          </div>
          <p class="formation-hint">
            {{ draft[side.formation].selectedCode ? '同排按名单顺序站位，可上移调整。' : '按首发位置推算，资料不足时用 4-4-2 示意。' }}
          </p>
          <div class="heading">
            <el-select :value="null" filterable :disabled="!draft[side.key]" placeholder="搜索并添加球员" @change="add(side.key, $event)">
              <el-option
                v-for="p in catalog.players"
                :key="p.id"
                :label="[p.name, p.originalName, p.birthDate, '#' + p.id].filter(Boolean).join(' · ')"
                :value="p.id"
                :disabled="selected.has(p.id)"
              />
            </el-select>
            <el-button type="text" :disabled="!draft[side.key]" @click="create('players', side.key)">+ 新球员</el-button>
          </div>
          <div v-for="(entry, index) in roster(side.key)" :key="entry.playerId" class="row">
            <span>{{ person(entry.playerId) }}</span>
            <el-switch v-model="entry.starter" :active-text="entry.starter ? '首发' : '替补'" />
            <el-input v-model="entry.shirtNumber" maxlength="3" placeholder="号码" />
            <el-input v-model.trim="entry.positionName" maxlength="32" placeholder="位置" />
            <el-button type="text" icon="el-icon-top" :disabled="!index" title="上移一位" @click="moveUp(side.key, index)" />
            <el-button type="text" icon="el-icon-close" title="从本场移除" @click="draft.lineup.splice(draft.lineup.indexOf(entry), 1)" />
          </div>
        </section>
      </div>
    </el-form>
    <div slot="footer">
      <el-button size="small" :disabled="saving" @click="close">取消</el-button>
      <el-button size="small" :disabled="saving" @click="save(false)">{{ item.published ? '撤回为草稿' : '存草稿' }}</el-button>
      <el-button size="small" :loading="saving" type="primary" @click="save(true)">{{ item.published ? '保存修改' : '保存并发布' }}</el-button>
    </div>
    <record-dialog v-if="quick" :kind="quick.kind" @saved="created" @close="quick = null" />
  </el-dialog>
</template>

<script>
import { saveRecord, getPrevious } from '@/api/football'
import { byId } from './catalog'
import RecordDialog from './RecordDialog'

// 空值保留为未知比分，不能按零球处理。
function numberOrNull(value) {
  if (value == null || value === '') return null
  if (!/^\d{1,3}$/.test(String(value))) throw new Error('比分和号码请填写非负整数')
  return Number(value)
}

export default {
  name: 'MatchEditor',
  components: { RecordDialog },
  props: {
    item: { type: Object, required: true },
    catalog: { type: Object, required: true }
  },
  data() {
    const draft = { homeTeamId: null, awayTeamId: null, ...JSON.parse(JSON.stringify(this.item)) }
    for (const key of ['homeFormation', 'awayFormation']) {
      draft[key] = { selectedCode: (draft[key] && draft[key].selectedCode) || '' }
    }
    return {
      sides: [
        { key: 'homeTeamId', title: '主队', score: 'homeScore', other: 'awayTeamId', formation: 'homeFormation' },
        { key: 'awayTeamId', title: '客队', score: 'awayScore', other: 'homeTeamId', formation: 'awayFormation' }
      ],
      draft,
      saving: false, quick: null
    }
  },
  computed: {
    formationGroups() {
      const groups = new Map()
      for (const { category, code } of this.catalog.formations || []) {
        if (!groups.has(category)) groups.set(category, [])
        groups.get(category).push(code)
      }
      return Array.from(groups, ([label, codes]) => ({ label, codes }))
    },
    defaultDate() {
      const year = byId(this.catalog.seasons, this.draft.seasonId).startYear
      return year ? new Date(year, 0, 1) : new Date()
    },
    selected() {
      return new Set(this.draft.lineup.map(p => p.playerId))
    }
  },
  methods: {
    close() {
      if (!this.saving) this.$emit('close')
    },
    team(id) {
      return byId(this.catalog.teams, id).name
    },
    person(id) {
      return byId(this.catalog.players, id).name
    },
    roster(key) {
      return this.draft.lineup.filter(e => e.teamId === this.draft[key])
    },
    moveUp(key, index) {
      if (index < 1) return
      const list = this.roster(key)
      list.splice(index - 1, 0, list.splice(index, 1)[0])
      this.replace(key, list)
    },
    create(kind, key) {
      this.quick = { kind, key }
    },
    created(record) {
      const { kind, key } = this.quick
      this.quick = null
      this.$emit('created-record', kind, record)
      if (kind === 'teams') this.changeTeam(key, record.id)
      else this.add(key, record.id)
    },
    async changeTeam(key, id) {
      if (id === this.draft[key]) return
      if (this.roster(key).length) {
        try {
          await this.$confirm('更换球队会清空这一侧的本场名单，继续吗？', '更换球队')
        } catch { return }
      }
      this.replace(key, [])
      this.draft[this.sides.find(s => s.key === key).formation].selectedCode = ''
      this.draft[key] = id
    },
    add(key, id) {
      if (!id || this.selected.has(id)) return
      this.draft.lineup.push({
        teamId: this.draft[key], playerId: id, positionName: '', shirtNumber: null,
        starter: this.roster(key).filter(p => p.starter).length < 11
      })
    },
    replace(key, list) {
      this.draft.lineup = this.draft.lineup.filter(e => e.teamId !== this.draft[key]).concat(list)
    },
    async copy(key) {
      const { seasonId, matchDate: date } = this.draft
      const teamId = this.draft[key]
      if (!seasonId) return this.$message.warning('请先选择届次')
      try {
        const { data } = await getPrevious({ seasonId, teamId, date })
        if (!data.length) return this.$message.info('同届没有可沿用的上场阵容')
        if (this.roster(key).length) await this.$confirm('要用上一场阵容替换该队当前名单吗？', '沿用上场阵容')
        if (teamId !== this.draft[key] || date !== this.draft.matchDate || seasonId !== this.draft.seasonId) return
        const other = this.draft.lineup.filter(e => e.teamId !== teamId)
        if (data.some(p => other.some(e => e.playerId === p.playerId))) return this.$message.warning('对方名单中已有相同球员')
        this.replace(key, data)
      } catch (e) {
        if (e.message) this.$message.error(e.message)
      }
    },
    async save(published) {
      if (this.saving) return
      this.saving = true
      try {
        const payload = {
          ...this.draft, published,
          homeScore: numberOrNull(this.draft.homeScore),
          awayScore: numberOrNull(this.draft.awayScore),
          lineup: this.draft.lineup.map(e => ({ ...e, shirtNumber: numberOrNull(e.shirtNumber) }))
        }
        const { data: id } = await saveRecord('matches', payload)
        this.$message.success(published ? '已保存并发布' : '已存为草稿')
        this.$emit('saved', { ...payload, id })
      } catch (e) {
        this.$message.error(e.message)
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<style scoped>
.editor { max-height: 66vh; overflow-y: auto; padding: 0 16px 4px 0; }
.two, .basic, .pair, .row { display: grid; gap: 12px; }
.basic { grid-template-columns: 1.2fr 1fr 1.2fr; }
.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.pair { grid-template-columns: minmax(0, 1fr) 90px; }
.editor .el-select, .editor .el-date-editor { width: 100%; }
.editor .el-form-item { margin-bottom: 8px; }
.squad { border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 12px; }
.heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
.formation-choice { display: flex; align-items: center; gap: 16px; padding: 10px 12px; background: #eff6ff; border-radius: 6px; }
.formation-choice b { white-space: nowrap; font-size: 13px; color: #294f75; }
.formation-hint { margin: 6px 0 14px; font-size: 12px; color: #64748b; }
.row { grid-template-columns: minmax(0, 1fr) 88px 56px 68px 18px 18px; gap: 5px; align-items: center; font-size: 13px; margin: 8px 0; }
.row .el-button + .el-button { margin-left: 0; }
@media(max-width: 915px) { .two, .basic { grid-template-columns: 1fr; } }
</style>
