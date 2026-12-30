<template>
  <div class="components-container">
    <aside>
      这里使用 TinyMCE 编辑富文本，可以在下方实时预览排版效果。
      <a target="_blank" class="link-type" href="https://panjiachen.github.io/vue-element-admin-site/zh/feature/component/rich-editor.html">使用说明</a>
    </aside>
    <div>
      <tinymce v-model="content" :height="300" />
    </div>
    <div class="editor-content" v-html="content" />
  </div>
</template>

<script>
import Tinymce from '@/components/Tinymce'

export default {
  name: 'TinymceDemo',
  components: { Tinymce },
  data() {
    return {
      content:
      `<h1 style="text-align: center;">欢迎使用富文本编辑器</h1><p style="text-align: center; font-size: 15px;"><img title="编辑器标志" src="//www.tinymce.com/images/glyph-tinymce@2x.png" alt="编辑器标志" width="110" height="97" /></p><ul>
        <li>如何配置编辑器？请查看<a href="//www.tinymce.com/docs/">使用文档</a>。</li><li>有疑问可以访问<a href="https://community.tinymce.com/forum/">社区论坛</a>。</li><li><a href="https://tinymce.com/pricing">订阅方案</a>中提供企业支持。</li>
      </ul>`
    }
  }
}
</script>

<style scoped>
.editor-content{
  margin-top: 20px;
}
</style>

