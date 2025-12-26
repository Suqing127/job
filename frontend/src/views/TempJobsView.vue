<!-- src/views/TempJobsView.vue -->
<template>
  <div class="temp-jobs-view">
    <h1>职位列表（临时页面）</h1>
    <p>正在修复 JobsView 组件...</p>
    
    <div class="test-section">
      <h3>API 测试</h3>
      <el-button @click="testAPI">测试后端 API</el-button>
      <div v-if="apiResult" class="result">
        <p>API 状态: {{ apiResult.status }}</p>
        <pre>{{ apiResult.data }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const apiResult = ref<any>(null)

const testAPI = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/jobs')
    const data = await response.json()
    apiResult.value = {
      status: response.status,
      data: data
    }
    ElMessage.success('API 测试成功')
  } catch (error: any) {
    apiResult.value = {
      status: 'Error',
      data: error.message
    }
    ElMessage.error('API 测试失败: ' + error.message)
  }
}
</script>

<style scoped>
.temp-jobs-view {
  padding: 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.test-section {
  margin: 30px 0;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.result {
  margin-top: 20px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 6px;
  max-height: 400px;
  overflow: auto;
}

pre {
  margin: 10px 0 0 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 14px;
}
</style>