<template>
  <div>
    <p>账号 {{ user.username }}</p>
    <p>用户编号 {{ user.id }}</p>
    <p>注册时间 {{ user.createTime ? user.createTime.replace('T', ' ') : '暂无记录' }}</p>
  </div>
</template>

<script>
export default {
  props: {
    user: {
      type: Object,
      required: true
    }
  }
}
</script>
