<template>
  <div class="app-container">
    <div class="filter-container">
      <el-checkbox-group v-model="formThead">
        <el-checkbox label="apple">
          苹果
        </el-checkbox>
        <el-checkbox label="banana">
          香蕉
        </el-checkbox>
        <el-checkbox label="orange">
          橙子
        </el-checkbox>
      </el-checkbox-group>
    </div>

    <el-table :data="tableData" border fit highlight-current-row style="width: 100%">
      <el-table-column prop="name" label="水果编号" width="180" />
      <el-table-column v-for="fruit in formThead" :key="fruit" :label="fruitLabels[fruit]">
        <template slot-scope="scope">
          {{ scope.row[fruit] }}
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  data() {
    return {
      fruitLabels: { apple: '苹果', banana: '香蕉', orange: '橙子' },
      tableData: [
        {
          name: '水果 1',
          apple: '苹果 10',
          banana: '香蕉 10',
          orange: '橙子 10'
        },
        {
          name: '水果 2',
          apple: '苹果 20',
          banana: '香蕉 20',
          orange: '橙子 20'
        }
      ],
      formThead: ['apple', 'banana']
    }
  }
}
</script>
