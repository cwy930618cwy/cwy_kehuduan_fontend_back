<template>
  <div class="errPage-container">
    <ErrorA />
    <ErrorB />
    <h3>点击右上角的错误图标查看日志</h3>
    <aside>
      本页演示如何捕获页面异常。启用错误日志后，可以查看错误信息、页面地址和调用栈。
      <a target="_blank" class="link-type" href="https://panjiachen.github.io/vue-element-admin-site/guide/advanced/error.html">
        查看说明
      </a>
    </aside>
    <a href="#">
      <img src="https://wpimg.wallstcn.com/360e4842-4db5-42d0-b078-f9a84a825546.gif">
    </a>
  </div>
</template>

<script>
import ErrorA from './components/ErrorTestA'
import ErrorB from './components/ErrorTestB'

export default {
  name: 'ErrorLog',
  components: { ErrorA, ErrorB }
}
</script>

<style scoped>
  .errPage-container {
    padding: 30px;
  }
</style>
