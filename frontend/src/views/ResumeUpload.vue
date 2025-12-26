<template>
  <div class="resume-uploader">
    <el-upload
      action="#"
      :before-upload="beforeUpload"
      :http-request="uploadResume"
      :show-file-list="false"
      accept=".pdf"
    >
      <el-button type="primary" icon="Upload">上传 PDF 简历</el-button>
    </el-upload>

    <div v-if="resumeUrl" class="resume-actions">
      <el-link :href="resumeUrl" target="_blank" type="success">查看简历</el-link>
      <el-button type="text" @click="removeResume">删除</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/api/index'

const props = defineProps<{
  modelValue?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const resumeUrl = ref(props.modelValue || '')

const beforeUpload = (file: File) => {
  const isPDF = file.type === 'application/pdf'
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isPDF) {
    ElMessage.error('只能上传 PDF 文件')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB')
    return false
  }
  return true
}

const uploadResume = async (options: any) => {
  const formData = new FormData()
  formData.append('resume', options.file)

  try {
    const res = await api.post('/upload/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    if (res.data.success) {
      resumeUrl.value = res.data.data.fullUrl
      emit('update:modelValue', resumeUrl.value)
      ElMessage.success('简历上传成功')
    }
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || '上传失败')
  }
}

const removeResume = () => {
  resumeUrl.value = ''
  emit('update:modelValue', '')
}
</script>

<style scoped>
.resume-actions {
  margin-top: 10px;
  display: flex;
  gap: 10px;
}
</style>