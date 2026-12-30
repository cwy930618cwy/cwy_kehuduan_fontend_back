<template>
  <div v-loading="loading" class="app-container user-management">
    <div class="heading">
      <h2>用户管理</h2>
      <el-button v-if="records" type="primary" icon="el-icon-plus" aria-label="新增用户" @click="dialog = { mode: 'add' }">新增用户</el-button>
    </div>

    <div v-if="failure" class="notice" role="alert">
      <i :class="failure.status === 403 ? 'el-icon-lock' : 'el-icon-warning-outline'" />
      <h3>{{ failure.message }}</h3>
      <p v-if="failure.status === 403 && profile">当前登录账号为 {{ profile.username }}（编号 {{ profile.id }}），仅后端指定的管理员可管理用户。</p>
      <el-button @click="$router.push('/dashboard')">返回首页</el-button>
      <el-button type="primary" plain @click="loadPage()">重新加载</el-button>
    </div>

    <template v-if="records">
      <form class="toolbar" @submit.prevent="search">
        <el-input
          v-model="keyword"
          placeholder="输入账号关键词"
          label="搜索账号"
          prefix-icon="el-icon-search"
          clearable
          @clear="reset"
        />
        <el-button native-type="submit" type="primary">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </form>

      <el-table :key="device" :data="records" row-key="id" :empty-text="query.username ? '没有匹配的账号' : '暂无用户'">
        <el-table-column v-if="!mobile" prop="id" label="用户编号" width="106" />
        <el-table-column :label="mobile ? '用户资料' : '账号'" min-width="140">
          <template slot-scope="{ row }">
            {{ row.username }}
            <el-tag v-if="isCurrent(row)" size="mini">当前账号</el-tag>
            <div v-if="mobile" class="details">编号 {{ row.id }}<br>注册于 {{ formatTime(row) }}</div>
          </template>
        </el-table-column>
        <el-table-column v-if="!mobile" label="注册时间" min-width="180" :formatter="formatTime" />
        <el-table-column label="操作" :width="mobile ? 112 : 168" align="center">
          <template slot-scope="{ row }">
            <el-button type="text" @click="edit(row.id)">编辑</el-button>
            <el-button type="text" class="remove" :disabled="isCurrent(row)" @click="confirmDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <span>共 {{ total }} 条</span>
        <el-select :value="query.pageSize" size="small" aria-label="每页条数" @change="loadPage({ page: 1, pageSize: $event })">
          <el-option v-for="size in [10, 20, 50, 100]" :key="size" :value="size" :label="size + ' 条/页'" />
        </el-select>
        <el-pagination
          background
          layout="prev, pager, next"
          :pager-count="5"
          :total="total"
          :current-page="query.page"
          :page-size="query.pageSize"
          @current-change="loadPage({ page: $event })"
        />
      </div>
    </template>

    <user-dialog
      v-if="dialog"
      :mode="dialog.mode"
      :user="dialog.user"
      @close="dialog = null"
      @saved="onSaved"
      @denied="handleFailure"
    />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { getUserPage, getUserById } from '@/api/admin-user'
import UserDialog from './UserDialog'

export default {
  name: 'UserManagement',
  components: { UserDialog },
  data() {
    return {
      keyword: '',
      query: { username: '', page: 1, pageSize: 10 },
      records: null,
      total: 0,
      loading: false,
      requestId: 0,
      failure: null,
      dialog: null
    }
  },
  computed: {
    ...mapGetters(['profile', 'device']),
    mobile() {
      return this.device === 'mobile'
    }
  },
  created() {
    this.loadPage()
  },
  beforeDestroy() {
    this.requestId++
  },
  methods: {
    formatTime(user) {
      return user.createTime ? user.createTime.replace('T', ' ') : '暂无记录'
    },
    isCurrent(user) {
      return this.profile && user.id === this.profile.id
    },
    search() {
      this.loadPage({ username: this.keyword.trim(), page: 1 })
    },
    reset() {
      this.keyword = ''
      this.search()
    },
    async loadPage(changes = {}) {
      const id = ++this.requestId
      this.loading = true
      this.failure = null
      this.query = { ...this.query, ...changes }
      try {
        const { data } = await getUserPage(this.query)
        if (id !== this.requestId) return
        // 删除末页最后一条记录之后，退回到仍有数据的最后一页。
        const lastPage = Math.max(1, Math.ceil(data.total / this.query.pageSize))
        if (this.query.page > lastPage) return this.loadPage({ page: lastPage })
        this.records = data.records
        this.total = data.total
      } catch (error) {
        if (id === this.requestId) this.handleFailure(error)
      } finally {
        if (id === this.requestId) this.loading = false
      }
    },
    async edit(userId) {
      const id = ++this.requestId
      this.loading = true
      try {
        const { data } = await getUserById(userId)
        if (id === this.requestId) this.dialog = { mode: 'edit', user: data }
      } catch (error) {
        if (id === this.requestId) this.handleFailure(error)
      } finally {
        if (id === this.requestId) this.loading = false
      }
    },
    confirmDelete(user) {
      if (!this.isCurrent(user)) this.dialog = { mode: 'delete', user }
    },
    onSaved(username) {
      const { mode, user } = this.dialog
      this.dialog = null
      if (mode === 'edit' && this.isCurrent(user)) {
        this.$store.commit('user/SET_PROFILE', { ...this.profile, username })
      }
      const messages = { add: '已新增用户', edit: '已保存修改', delete: '已删除用户' }
      this.$message.success(messages[mode])
      if (mode === 'add') this.reset()
      else this.loadPage()
    },
    async handleFailure(error) {
      this.dialog = null
      this.records = null
      this.total = 0
      if (error.status === 401) {
        this.$message.warning(error.message)
        await this.$store.dispatch('user/clearSession')
        this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath }})
      } else {
        this.failure = error
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.user-management {
  min-height: 280px;
  color: #303133;
  .heading, .toolbar, .pager {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    .el-button + .el-button {
      margin-left: 0;
    }
  }
  .heading {
    justify-content: space-between;
    margin-bottom: 22px;
    h2 {
      margin: 0;
      font-size: 21px;
    }
  }
  .toolbar {
    margin-bottom: 16px;
    .el-input {
      width: 280px;
      max-width: 100%;
      @media (max-width: 540px) {
        width: 100%;
      }
    }
  }
  .details {
    font-size: 12px;
    color: #606266;
  }
  .el-tag {
    margin-left: 6px;
  }
  .remove:not(:disabled) {
    color: #d93838;
  }
  .pager {
    margin-top: 20px;
    justify-content: flex-end;
    font-size: 14px;
    color: #606266;
    .el-select {
      width: 110px;
    }
    .el-pagination {
      max-width: 100%;
      overflow-x: auto;
    }
  }
  .notice {
    padding: 40px 10px;
    text-align: center;
    overflow-wrap: anywhere;
    i {
      font-size: 36px;
      color: #909399;
    }
    p {
      margin-bottom: 24px;
      color: #606266;
    }
  }
}
</style>
