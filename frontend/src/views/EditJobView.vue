<template>
    <div class="edit-job-view">
      <div class="container">
        <div class="page-header">
          <h1><el-icon><Edit /></el-icon> 编辑职位</h1>
        </div>
  
        <el-card>
          <JobEditForm :job="job" @submit="handleSubmit" @cancel="handleCancel" />
        </el-card>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import { Edit } from '@element-plus/icons-vue'
  import JobEditForm from '@/components/JobEditForm.vue'
  import api from '@/api/index'
  
  const route = useRoute()
  const router = useRouter()
  const job = ref({})
  
  onMounted(async () => {
    const jobId = route.params.id as string
    try {
      const response = await api.get(`/jobs/${jobId}`)
      if (response.data.success) {
        job.value = response.data.data || response.data.job
      } else {
        ElMessage.error('加载职位失败')
      }
    } catch (error) {
      ElMessage.error('加载职位失败')
    }
  })
  
  const handleSubmit = async (data: any) => {
    try {
      const response = await api.put(`/jobs/${route.params.id}`, data)
      if (response.data.success) {
        const updatedCount = response.data.updatedFields?.length || Object.keys(data).length
        ElMessage.success(`成功更新 ${updatedCount} 个字段`)
        router.push('/jobs/my')
      } else {
        ElMessage.error(response.data.message || '更新失败')
      }
    } catch (error) {
      ElMessage.error('更新失败')
    }
  }
  
  const handleCancel = () => {
    router.back()
  }
  </script>
  
  <style scoped>
  .edit-job-view {
    min-height: 100vh;
    padding: 40px 0;
    background: #f5f7fa;
  }
  
  .container {
    max-width: 1000px;
    margin: 0 auto;
    padding: 0 20px;
  }
  
  .page-header {
    margin-bottom: 30px;
  }
  
  .page-header h1 {
    font-size: 32px;
    color: #303133;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  </style>