<template>
  <el-avatar :key="src" class="portrait" :class="frame" :size="size" :src="src">
    {{ player.name[0] }}
  </el-avatar>
</template>

<script>
export default {
  name: 'PlayerAvatar',
  props: {
    player: { type: Object, required: true },
    size: { type: Number, default: 36 }
  },
  computed: {
    frame() {
      const match = this.src.match(/\/(full|cover)-v\d+\./)
      return match ? match[1] : ''
    },
    src() {
      const url = this.player.avatarUrl || ''
      return url.startsWith('/') ? process.env.VUE_APP_BASE_API + url : url
    }
  }
}
</script>

<style scoped>
.portrait { vertical-align: middle; position: relative; }
.portrait ::v-deep img { width: 100%; object-position: center 15%; }
.full ::v-deep img { position: absolute; width: 240%; height: 360%; left: -42%; top: -8%; }
.cover ::v-deep img { position: absolute; width: 220%; height: 292%; left: -64%; top: -37%; }
</style>
