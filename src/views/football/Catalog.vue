<template>
  <section v-loading="loading" class="app-container">
    <el-tabs v-if="sectionKey === 'competitions'" v-model="kind" @tab-click="keyword = ''">
      <el-tab-pane v-for="key in ['competitions', 'seasons']" :key="key" :name="key" :label="sections[key].label + '  ' + catalog[key].length" />
    </el-tabs>
    <h2 v-else>{{ section.label }}管理 <small>共 {{ catalog[kind].length }} {{ kind === 'teams' ? '支' : '人' }}</small></h2>
    <div class="toolbar">
      <el-input v-model.trim="keyword" size="small" clearable prefix-icon="el-icon-search" :placeholder="'查找' + section.label" style="max-width: 320px" />
      <el-button icon="el-icon-plus" type="primary" size="small" @click="edit({})">新增{{ section.label }}</el-button>
    </div>
    <el-table :key="kind" :data="rows" stripe>
      <el-table-column label="编号" prop="id" width="80" />
      <el-table-column v-for="field in section.fields" :key="field[0]" :label="field[1]" :min-width="field[0] === 'name' ? 170 : 112" show-overflow-tooltip>
        <template slot-scope="{row}">
          <el-button v-if="field[0] === 'name'" type="text" @click="edit(row)">{{ row.name }}</el-button>
          <player-avatar v-else-if="field[0] === 'avatar'" :player="row" />
          <span v-else>{{ value(row, field[0]) || '—' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="80" fixed="right">
        <template slot-scope="{row}">
          <el-button type="text" @click="edit(row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <record-dialog v-if="editing" :kind="kind" :item="editing" :competitions="catalog.competitions" @saved="load" @close="editing = null" />
  </section>
</template>

<script>
import { getCatalog } from '@/api/football'
import { sections, emptyCatalog, byId } from './catalog'
import RecordDialog from './RecordDialog'
import PlayerAvatar from './PlayerAvatar'

export default {
  name: 'FootballCatalog',
  components: { RecordDialog, PlayerAvatar },
  props: {
    sectionKey: { type: String, required: true }
  },
  data() {
    return { sections, catalog: emptyCatalog(), keyword: '', editing: null, loading: false, kind: this.sectionKey }
  },
  computed: {
    section() {
      return sections[this.kind]
    },
    rows() {
      const q = this.keyword.toLowerCase()
      return this.catalog[this.kind].filter(row => this.section.fields.some(([key]) =>
        String(this.value(row, key) || '').toLowerCase().includes(q)))
    }
  },
  created() {
    this.load()
  },
  methods: {
    async load() {
      this.editing = null
      this.loading = true
      try {
        this.catalog = (await getCatalog()).data
      } catch (e) {
        this.$message.error(e.message)
      } finally {
        this.loading = false
      }
    },
    value(row, key) {
      return key === 'competitionId' ? byId(this.catalog.competitions, row[key]).name : row[key]
    },
    edit(row) {
      if (this.kind === 'seasons' && !this.catalog.competitions.length) return this.$message.warning('请先创建赛事')
      this.editing = row
    }
  }
}
</script>

<style scoped>
h2 { margin: 0 0 20px; color: #22334a; font-size: 21px; }
small { margin-left: 10px; color: #61748b; font-size: 13px; font-weight: 400; }
.toolbar { display: flex; justify-content: space-between; margin: 8px 0 18px; gap: 12px; }
</style>
