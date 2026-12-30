<template>
  <div>当前角色：{{ roles.join('、') || '未分配' }}</div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  computed: {
    ...mapGetters(['roles'])
  }
}
</script>
