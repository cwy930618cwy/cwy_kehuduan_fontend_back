<template>
  <el-dialog
    :title="title"
    :visible="true"
    width="min(440px, 92%)"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    :show-close="!saving"
    @close="$emit('close')"
  >
    <div v-if="mode === 'delete'" class="confirm-text">
      确认删除用户 <strong>{{ user.username }}</strong>（编号 {{ user.id }}）？删除后无法恢复。
    </div>
    <el-form v-else label-position="top" @submit.native.prevent="save">
      <el-form-item label="账号">
        <el-input v-model="username" label="账号" placeholder="请输入 1 至 64 个字符" :disabled="saving" />
      </el-form-item>
      <el-form-item v-if="mode === 'add'" label="初始密码">
        <el-input
          v-model="password"
          type="password"
          label="初始密码"
          autocomplete="new-password"
          placeholder="请输入初始密码"
          show-password
          :disabled="saving"
        />
      </el-form-item>
      <span v-else>用户编号 {{ user.id }}，修改账号后仍使用原密码登录。</span>
      <button type="submit" hidden />
    </el-form>
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
    <div slot="footer">
      <el-button :disabled="saving" @click="$emit('close')">取消</el-button>
      <el-button :loading="saving" :type="mode === 'delete' ? 'danger' : 'primary'" @click="save">
        {{ mode === 'delete' ? '确认删除' : '保存' }}
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { addUser, updateUser, deleteUser } from '@/api/admin-user'
import { validUsername } from '@/utils/validate'

export default {
  name: 'UserDialog',
  props: {
    mode: { type: String, required: true },
    user: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      username: this.user.username || '',
      password: '',
      errorMessage: '',
      saving: false
    }
  },
  computed: {
    title() {
      return { add: '新增用户', edit: '编辑用户', delete: '删除用户' }[this.mode]
    }
  },
  methods: {
    async save() {
      if (this.saving) return
      if (this.mode !== 'delete' && !validUsername(this.username)) {
        this.errorMessage = '请输入 1 至 64 个字符的账号'
        return
      }
      if (this.mode === 'add' && !this.password.trim()) {
        this.errorMessage = '请输入初始密码'
        return
      }
      this.saving = true
      this.errorMessage = ''
      try {
        const username = this.username.trim()
        if (this.mode === 'add') {
          await addUser({ username, password: this.password })
        } else if (this.mode === 'edit') {
          await updateUser({ id: this.user.id, username })
        } else if (this.mode === 'delete') {
          await deleteUser(this.user.id)
        }
        this.$emit('saved', username)
      } catch (error) {
        if (error.status === 401 || error.status === 403) {
          this.$emit('denied', error)
        } else {
          this.errorMessage = error.message
        }
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<style scoped>
.confirm-text {
  line-height: 1.8;
  overflow-wrap: anywhere;
}
.error {
  margin-bottom: 0;
  color: #d93838;
}
</style>
