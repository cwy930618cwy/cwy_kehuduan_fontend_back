<template>
  <section class="planned">
    <i class="el-icon-time" aria-hidden="true" />
    <h2>{{ $route.meta.title }}</h2>
    <p>此功能将在后期开放。</p>
  </section>
</template>

<script>
export default {
  name: 'FootballPlanned'
}
</script>

<style scoped>
.planned { padding: 100px 20px; text-align: center; color: #65778c; }
.planned i { font-size: 36px; color: #879caf; }
.planned h2 { margin: 18px 0 12px; color: #22334a; font-size: 20px; }
.planned p { font-size: 14px; }
</style>
