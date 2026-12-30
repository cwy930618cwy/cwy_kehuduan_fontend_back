<template>
  <div class="app-container">
    <div style="margin:0 0 5px 20px">
      固定列顺序，按预设顺序显示所选列
    </div>
    <fixed-thead />

    <div style="margin:30px 0 5px 20px">
      动态列顺序，按勾选顺序显示所选列
    </div>
    <unfixed-thead />
  </div>
</template>

<script>
import FixedThead from './components/FixedThead'
import UnfixedThead from './components/UnfixedThead'

export default {
  name: 'DynamicTable',
  components: { FixedThead, UnfixedThead }
}
</script>

