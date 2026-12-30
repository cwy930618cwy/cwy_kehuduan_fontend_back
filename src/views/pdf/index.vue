<template>
  <div class="app-container">
    <aside style="margin-top:15px;">
      打开打印预览后，选择“另存为 PDF”即可保存文档。
    </aside>
    <router-link target="_blank" to="/pdf/download">
      <el-button type="primary">
        打开打印预览
      </el-button>
    </router-link>
  </div>
</template>

