<template>
  <div v-if="profile" class="app-container">
    <el-card class="account" shadow="never">
      <div class="account-heading">
        <img :src="avatar" alt="" width="52" height="52">
        <div>
          <span>当前登录账号</span>
          <h2>{{ profile.username }}</h2>
        </div>
      </div>
      <dl>
        <div>
          <dt>用户编号</dt>
          <dd>{{ profile.id }}</dd>
        </div>
        <div>
          <dt>注册时间</dt>
          <dd>{{ profile.createTime ? profile.createTime.replace('T', ' ') : '暂无记录' }}</dd>
        </div>
      </dl>
    </el-card>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'DashboardEditor',
  computed: {
    ...mapGetters(['profile', 'avatar'])
  }
}
</script>

<style lang="scss" scoped>
.account {
  max-width: 620px;
  margin: 24px auto;
  color: #303133;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.account-heading {
  display: flex;
  align-items: center;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;

  img {
    margin-right: 16px;
  }

  h2 {
    margin: 6px 0 0;
  }
}

dl {
  display: flex;
  flex-wrap: wrap;
  margin: 0;

  div {
    flex: 1 0 170px;
    margin-top: 20px;
  }

  dd {
    margin: 6px 0 0;
  }
}

span, dt {
  color: #606266;
}
</style>
