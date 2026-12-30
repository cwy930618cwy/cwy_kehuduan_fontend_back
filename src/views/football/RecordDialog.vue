<template>
  <el-dialog
    :title="(draft.id ? '编辑' : '新增') + section.label"
    :visible="true"
    width="min(520px, 94vw)"
    top="8vh"
    append-to-body
    :close-on-click-modal="false"
    :before-close="close"
  >
    <el-form size="small" label-width="106px" @submit.native.prevent>
      <el-form-item v-for="[key, label, type, limit, optional] in section.fields" :key="key" :label="label" :required="!optional">
        <el-select v-if="Array.isArray(type)" v-model="draft[key]">
          <el-option v-for="value in type" :key="value" :label="value" :value="value" />
        </el-select>
        <el-select v-else-if="type === 'competition'" v-model="draft[key]" placeholder="请选择已建赛事">
          <el-option v-for="cup in competitions" :key="cup.id" :label="cup.name" :value="cup.id" />
        </el-select>
        <el-date-picker v-else-if="type === 'date'" v-model="draft[key]" type="date" placeholder="可输入 YYYY-MM-DD" value-format="yyyy-MM-dd" />
        <el-input-number v-else-if="type === 'year'" v-model="draft[key]" :min="1930" :max="9999" :precision="0" />
        <el-input v-else-if="key === 'avatar'" v-model.trim="draft[key]" :maxlength="limit" placeholder="football/players/8/avatar-v1.jpg 或完整图片链接" />
        <el-input v-else v-model.trim="draft[key]" :type="type" :rows="4" :maxlength="limit" :placeholder="optional ? '可稍后补充' : '请输入' + label" />
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button size="small" :disabled="saving" @click="close">取消</el-button>
      <el-button size="small" type="primary" :loading="saving" @click="save">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { saveRecord } from '@/api/football'
import { sections } from './catalog'

export default {
  name: 'RecordDialog',
  props: {
    kind: { type: String, required: true },
    item: { type: Object, default: () => ({}) },
    competitions: { type: Array, default: () => [] }
  },
  data() {
    const section = sections[this.kind]
    const draft = {}
    section.fields.forEach(([key, , type]) => {
      draft[key] = Array.isArray(type) ? type[0] : undefined
    })
    return { section, draft: { ...draft, ...this.item }, saving: false }
  },
  methods: {
    close() {
      if (!this.saving) this.$emit('close')
    },
    async save() {
      const missing = this.section.fields.find(([key, , , , optional]) => !optional && !this.draft[key])
      if (missing) return this.$message.warning('请填写' + missing[1])
      this.saving = true
      try {
        const { data: id } = await saveRecord(this.kind, this.draft)
        this.$message.success('已保存' + this.section.label)
        this.$emit('saved', { ...this.draft, id })
      } catch (e) {
        this.$message.error(e.message)
      } finally {
        this.saving = false
      }
    }
  }
}
</script>
