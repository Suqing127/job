<template>
  <div class="resume-uploader">
    <!-- 如果已有简历 -->
    <div v-if="resumeUrl" class="resume-info-container">
      <div class="resume-info">
        <el-icon class="resume-icon"><Document /></el-icon>
        <div class="resume-details">
          <div class="resume-name">{{ resumeName }}</div>
          <div class="resume-meta">
            <span class="file-size">{{ formatFileSize(resumeSize) }}</span>
            <span v-if="resumeDate" class="upload-time">上传于 {{ formatDate(resumeDate) }}</span>
          </div>
        </div>
      </div>
      <div class="resume-actions">
        <el-button 
          type="primary" 
          size="small" 
          @click="viewResume"
          :loading="loading"
          icon="View"
        >
          查看
        </el-button>
        <el-button 
          type="primary" 
          size="small" 
          @click="downloadResume"
          :loading="downloading"
          icon="Download"
        >
          下载
        </el-button>
        <el-button 
          type="warning" 
          size="small" 
          @click="showUploadDialog = true"
          :loading="uploading"
          icon="Upload"
        >
          更换
        </el-button>
        <el-button 
          type="danger" 
          size="small" 
          @click="removeResume"
          icon="Delete"
          plain
        >
          删除
        </el-button>
      </div>
    </div>

    <!-- 如果无简历 -->
    <div v-else class="resume-upload-area">
      <el-upload
        class="resume-uploader"
        action="#"
        :show-file-list="false"
        :before-upload="beforeResumeUpload"
        accept=".pdf,.doc,.docx,.txt"
        :multiple="false"
        :disabled="uploading"
      >
        <div class="upload-content" :class="{ 'is-uploading': uploading }">
          <el-icon class="upload-icon"><Upload /></el-icon>
          <div class="upload-text">点击上传简历</div>
          <div class="upload-hint">支持 PDF、Word、TXT 格式，大小不超过 10MB</div>
          <div v-if="uploading" class="upload-progress">
            <el-progress 
              :percentage="uploadProgress" 
              :show-text="false" 
              :stroke-width="4"
            />
            <div class="progress-text">上传中... {{ uploadProgress }}%</div>
          </div>
        </div>
      </el-upload>
    </div>

    <!-- 上传新简历弹窗 -->
    <el-dialog
      v-model="showUploadDialog"
      title="上传新简历"
      width="500px"
      :before-close="handleDialogClose"
    >
      <div class="upload-dialog">
        <div v-if="!resumePreview" class="upload-area">
          <el-upload
            class="dialog-uploader"
            action="#"
            :show-file-list="false"
            :before-upload="handleResumeBeforeUpload"
            accept=".pdf,.doc,.docx,.txt"
            :multiple="false"
          >
            <div class="dialog-upload-content">
              <el-icon class="dialog-upload-icon"><FolderOpened /></el-icon>
              <div class="dialog-upload-text">选择简历文件</div>
              <div class="dialog-upload-hint">支持 PDF、Word、TXT 格式</div>
            </div>
          </el-upload>
        </div>
        
        <div v-else class="preview-area">
          <h4>文件预览</h4>
          <div class="file-preview">
            <el-icon class="file-preview-icon"><Document /></el-icon>
            <div class="file-preview-info">
              <div class="file-name">{{ resumePreview.name }}</div>
              <div class="file-size">{{ formatFileSize(resumePreview.size) }}</div>
              <div class="file-type">{{ getFileType(resumePreview.type) }}</div>
            </div>
          </div>
          <div class="preview-actions">
            <el-button @click="resumePreview = null; resumeFile = null">重新选择</el-button>
            <el-button 
              type="primary" 
              @click="confirmResumeUpload" 
              :loading="uploading"
            >
              确认上传
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Upload, FolderOpened, View, Download, Delete } from '@element-plus/icons-vue'
import { uploadResume } from '@/api/index'
import { getResumeUrl } from '@/utils/image'
import api from '@/api/index'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
interface Props {
  modelValue?: string // 简历URL
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const resumeUrl = ref(props.modelValue || '')
const resumeName = ref('我的简历')
const resumeSize = ref(0)
const resumeDate = ref<Date | null>(null)
const loading = ref(false)
const uploading = ref(false)
const downloading = ref(false)
const uploadProgress = ref(0)
const showUploadDialog = ref(false)

// 新简历上传相关
const resumePreview = ref<any>(null)
const resumeFile = ref<File | null>(null)

// 监听props变化
watch(() => props.modelValue, (newVal) => {
  resumeUrl.value = newVal || ''
  loadResumeInfo()
})

// 组件挂载时加载简历信息
onMounted(() => {
  if (resumeUrl.value) {
    loadResumeInfo()
  }
})

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 格式化日期
const formatDate = (date: Date): string => {
  return date.toLocaleDateString('zh-CN')
}

// 获取文件类型
const getFileType = (mimeType: string): string => {
  const types: Record<string, string> = {
    'application/pdf': 'PDF文档',
    'application/msword': 'Word文档',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word文档',
    'text/plain': '文本文件'
  }
  return types[mimeType] || mimeType
}

// 加载简历信息 - 修复URL解析问题
const loadResumeInfo = async () => {
  if (!resumeUrl.value) return
  
  try {
    loading.value = true
    
    // 修复URL解析问题
    let filename = '我的简历'
    let filePath = resumeUrl.value
    
    // 尝试解析URL，处理相对路径
    try {
      // 如果是完整URL
      if (resumeUrl.value.startsWith('http')) {
        const url = new URL(resumeUrl.value)
        filePath = url.pathname
      }
      
      // 从路径中提取文件名
      const pathParts = filePath.split('/')
      const lastPart = pathParts[pathParts.length - 1]
      
      if (lastPart) {
        filename = decodeURIComponent(lastPart)
        
        // 去掉时间戳和随机字符串部分
        filename = filename
          .replace(/^resume_\w+_\d+_\w+\./, '') // 去掉前缀
          .replace(/\.[^/.]+$/, '') // 去掉扩展名
          .replace(/^\d+_/, '') // 去掉开头的数字
        
        if (!filename || filename === 'resume') {
          filename = '我的简历'
        }
      }
    } catch (error) {
      console.log('URL解析失败，使用默认文件名:', error)
      filename = '我的简历'
    }
    
    resumeName.value = filename
    
    // 这里可以添加获取文件大小和日期的逻辑
    // 如果后端有API可以获取这些信息的话
    
  } catch (error) {
    console.error('加载简历信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 上传前验证（直接上传）
const beforeResumeUpload = (file: File) => {
  // 验证文件类型
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
  
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('请上传PDF、Word或TXT格式的文件')
    return false
  }
  
  // 验证文件大小 (10MB)
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB')
    return false
  }
  
  // 直接上传
  uploadResumeFile(file)
  return false // 阻止自动上传
}

// 处理弹窗中的文件选择
const handleResumeBeforeUpload = (file: File) => {
  // 验证文件类型
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
  
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('请上传PDF、Word或TXT格式的文件')
    return false
  }
  
  // 验证文件大小 (10MB)
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB')
    return false
  }
  
  // 设置预览
  resumeFile.value = file
  resumePreview.value = {
    name: file.name,
    size: file.size,
    type: file.type
  }
  
  return false // 阻止自动上传
}

// 确认上传（弹窗中）
const confirmResumeUpload = async () => {
  if (!resumeFile.value) {
    ElMessage.error('请先选择文件')
    return
  }
  
  await uploadResumeFile(resumeFile.value)
}

// 上传简历文件
const uploadResumeFile = async (file: File) => {
  try {
    uploading.value = true
    uploadProgress.value = 0
    
    // 模拟上传进度
    const progressInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += 10
      }
    }, 200)
    
    const formData = new FormData()
    formData.append('resume', file)
    
    console.log('📤 开始上传简历...', {
      name: file.name,
      size: file.size,
      type: file.type
    })
    
    // 调用上传接口
    const response = await uploadResume(formData)
    const result = response.data
    
    console.log('✅ 简历上传响应:', result)
    
    clearInterval(progressInterval)
    uploadProgress.value = 100
    
    if (result.success) {
      // 获取简历URL - 处理不同的响应格式
      let resumeUrlValue = ''
      const data = result.data || result
      
      if (data.resumeUrl) {
        resumeUrlValue = data.resumeUrl
      } else if (data.fullUrl) {
        resumeUrlValue = data.fullUrl
      } else if (data.url) {
        resumeUrlValue = data.url
      } else if (data.profile?.resumeUrl) {
        resumeUrlValue = data.profile.resumeUrl
      }
      
      if (resumeUrlValue) {
        resumeUrl.value = resumeUrlValue
        resumeName.value = file.name
        resumeSize.value = file.size
        resumeDate.value = new Date()
        
        // 触发事件
        emit('update:modelValue', resumeUrlValue)
        emit('change', {
          url: resumeUrlValue,
          name: file.name,
          size: file.size,
          type: file.type
        })
        
        ElMessage.success('简历上传成功')
        showUploadDialog.value = false
        resumePreview.value = null
        resumeFile.value = null
      } else {
        throw new Error('无法获取简历URL')
      }
    } else {
      throw new Error(result.message || '上传失败')
    }
  } catch (error: any) {
    console.error('简历上传失败:', error)
    ElMessage.error(error.message || '简历上传失败')
    
    // 检查是否是因为认证问题
    if (error.response?.status === 401) {
      ElMessage.warning('请重新登录')
      // 可以在这里触发登出逻辑
    }
  } finally {
    uploading.value = false
    uploadProgress.value = 0
  }
}

// 查看简历
const viewResume = () => {
  if (!resumeUrl.value) {
    ElMessage.warning('暂无简历')
    return
  }
  
  const fullUrl = getResumeUrl(resumeUrl.value)
  window.open(fullUrl, '_blank')
}

// 下载简历
const downloadResume = async () => {
  if (!resumeUrl.value) {
    ElMessage.warning('暂无简历')
    return
  }
  
  try {
    downloading.value = true
    
    const fullUrl = getResumeUrl(resumeUrl.value)
    
    // 创建一个隐藏的链接并触发点击下载
    const link = document.createElement('a')
    link.href = fullUrl
    link.download = resumeName.value + '.pdf' // 使用获取的文件名
    link.target = '_blank'
    
    // 添加到DOM
    document.body.appendChild(link)
    link.click()
    
    // 清理
    document.body.removeChild(link)
    
    ElMessage.success('开始下载简历')
  } catch (error) {
    console.error('下载简历失败:', error)
    ElMessage.error('下载失败')
  } finally {
    downloading.value = false
  }
}

// 删除简历
// 在 ResumeUploader.vue 的 script 部分，修改 removeResume 函数：

// 删除简历
const removeResume = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要删除简历吗？删除后需要重新上传才能申请职位。',
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    console.log('开始删除简历:', resumeUrl.value)
    
    try {
      // 调用删除简历的API
      const response = await api.delete('/upload/resume')
      
      console.log('删除简历API响应:', response.data)
      
      if (response.data.success) {
        // 清除本地数据
        resumeUrl.value = ''
        resumeName.value = '我的简历'
        resumeSize.value = 0
        resumeDate.value = null
        
        emit('update:modelValue', '')
        emit('change', null)
        
        ElMessage.success('简历已删除')
      } else {
        throw new Error(response.data.message || '删除失败')
      }
      
    } catch (apiError: any) {
      console.error('调用删除API失败:', apiError)
      ElMessage.error(apiError.message || '删除失败')
    }
  } catch (error) {
    console.log('取消删除')
  }
}

// 处理弹窗关闭
const handleDialogClose = (done: () => void) => {
  if (resumePreview.value) {
    ElMessageBox.confirm('确定要放弃当前选择的文件吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      resumePreview.value = null
      resumeFile.value = null
      done()
    }).catch(() => {
      // 取消关闭
    })
  } else {
    done()
  }
}
</script>

<style scoped>
.resume-uploader {
  width: 100%;
}

/* 简历信息容器 */
.resume-info-container {
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.resume-info {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.resume-icon {
  font-size: 48px;
  color: #409eff;
}

.resume-details {
  flex: 1;
}

.resume-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 5px;
}

.resume-meta {
  display: flex;
  gap: 15px;
  font-size: 12px;
  color: #909399;
}

.file-size, .upload-time {
  display: flex;
  align-items: center;
  gap: 4px;
}

.resume-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* 上传区域 */
.resume-upload-area {
  padding: 40px 20px;
  text-align: center;
}

.upload-content {
  padding: 30px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-content:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.upload-content.is-uploading {
  background: #f0f9ff;
  border-color: #91d5ff;
  cursor: not-allowed;
}

.upload-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 10px;
}

.upload-text {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
}

.upload-hint {
  font-size: 12px;
  color: #909399;
}

.upload-progress {
  margin-top: 15px;
}

.progress-text {
  margin-top: 8px;
  font-size: 12px;
  color: #409eff;
}

/* 弹窗样式 */
.upload-dialog {
  min-height: 200px;
}

.upload-area {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 150px;
}

.dialog-uploader {
  width: 100%;
}

.dialog-upload-content {
  width: 100%;
  height: 150px;
  border: 2px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: border-color 0.3s;
}

.dialog-upload-content:hover {
  border-color: #409eff;
}

.dialog-upload-icon {
  font-size: 40px;
  color: #c0c4cc;
  margin-bottom: 10px;
}

.dialog-upload-text {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
}

.dialog-upload-hint {
  font-size: 12px;
  color: #909399;
}

/* 预览区域 */
.preview-area {
  margin-top: 20px;
}

.preview-area h4 {
  font-size: 16px;
  color: #606266;
  margin: 0 0 15px 0;
}

.file-preview {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  margin-bottom: 20px;
}

.file-preview-icon {
  font-size: 40px;
  color: #409eff;
}

.file-preview-info {
  flex: 1;
}

.file-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 5px;
  word-break: break-all;
}

.file-size, .file-type {
  font-size: 12px;
  color: #909399;
  margin-bottom: 2px;
}

.preview-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

@media (max-width: 768px) {
  .resume-info-container {
    padding: 15px;
  }
  
  .resume-info {
    flex-direction: column;
    text-align: center;
  }
  
  .resume-actions {
    flex-direction: column;
  }
  
  .resume-actions .el-button {
    width: 100%;
  }
}
</style>