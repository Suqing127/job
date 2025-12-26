<template>
  <div class="job-edit-form">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
      @submit.prevent
    >
      <!-- 基础信息 -->
      <el-form-item label="职位标题" prop="jobTitle">
        <el-input 
          v-model="formData.jobTitle" 
          placeholder="请输入职位标题"
          @input="markFieldChanged('jobTitle')"
        />
        <div v-if="changedFields.jobTitle" class="field-change-indicator">已修改</div>
      </el-form-item>
      
      <el-form-item label="职位类型" prop="jobType">
        <el-select 
          v-model="formData.jobType" 
          placeholder="请选择职位类型" 
          style="width: 100%"
          @change="markFieldChanged('jobType')"
        >
          <el-option label="全职" value="全职" />
          <el-option label="兼职" value="兼职" />
          <el-option label="实习" value="实习" />
          <el-option label="远程" value="远程" />
        </el-select>
        <div v-if="changedFields.jobType" class="field-change-indicator">已修改</div>
      </el-form-item>
      
      <el-form-item label="薪资范围" prop="salary">
        <el-input 
          v-model="formData.salary" 
          placeholder="如：5000-8000元/月"
          @input="markFieldChanged('salary')"
        />
        <div v-if="changedFields.salary" class="field-change-indicator">已修改</div>
      </el-form-item>
      
      <el-form-item label="工作地点" prop="location">
        <el-input 
          v-model="formData.location" 
          placeholder="如：北京·海淀区"
          @input="markFieldChanged('location')"
        />
        <div v-if="changedFields.location" class="field-change-indicator">已修改</div>
      </el-form-item>
      
      <!-- 公司信息 -->
      <el-form-item label="公司名称" prop="companyName">
        <el-input 
          v-model="formData.companyName" 
          placeholder="请输入公司名称"
          @input="markFieldChanged('companyName')"
        />
        <div v-if="changedFields.companyName" class="field-change-indicator">已修改</div>
      </el-form-item>
      
      <el-form-item label="公司Logo">
        <div class="logo-upload-section">
          <div class="logo-preview" v-if="formData.companyLogo">
            <img :src="getFullImageUrl(formData.companyLogo)" alt="公司Logo" class="logo-image" />
            <div class="logo-actions">
              <el-button type="text" @click="showLogoUpload = true">更换</el-button>
              <el-button type="text" @click="removeLogo">删除</el-button>
            </div>
            <div v-if="changedFields.companyLogo" class="field-change-indicator">已修改</div>
          </div>
          <div class="logo-upload-btn" v-else @click="showLogoUpload = true">
            <el-icon><Plus /></el-icon>
            <span>上传Logo</span>
          </div>
        </div>
      </el-form-item>
      
      <!-- 详细描述 -->
      <el-form-item label="职位描述" prop="jobDescription">
        <el-input
          v-model="formData.jobDescription"
          type="textarea"
          :rows="6"
          placeholder="详细描述职位要求、工作内容等"
          maxlength="2000"
          show-word-limit
          @input="markFieldChanged('jobDescription')"
        />
        <div v-if="changedFields.jobDescription" class="field-change-indicator">已修改</div>
      </el-form-item>
      
      <!-- 状态 -->
      <el-form-item label="职位状态">
        <el-switch
          v-model="formData.isActive"
          active-text="活跃"
          inactive-text="关闭"
          active-value="true"
          inactive-value="false"
          @change="markFieldChanged('isActive')"
        />
        <div v-if="changedFields.isActive" class="field-change-indicator">已修改</div>
      </el-form-item>
      
      <!-- 操作按钮 -->
      <el-form-item>
        <div class="form-actions">
          <div v-if="hasChanges" class="form-status">
            已修改 {{ Object.keys(changedFields).length }} 个字段
          </div>
          <div class="form-buttons">
            <el-button @click="handleCancel">取消</el-button>
            <el-button 
              v-if="hasChanges" 
              @click="resetForm"
            >
              重置
            </el-button>
            <el-button 
              type="primary" 
              @click="handleSubmit" 
              :loading="submitting"
              :disabled="!hasChanges"
            >
              {{ submitting ? '保存中...' : '保存修改' }}
            </el-button>
          </div>
        </div>
      </el-form-item>
    </el-form>

    <!-- Logo上传弹窗 -->
    <el-dialog
      v-model="showLogoUpload"
      title="上传Logo"
      width="400px"
      @close="resetLogoUpload"
    >
      <div class="logo-upload-dialog">
        <el-upload
          class="logo-uploader"
          action="#"
          :show-file-list="false"
          :before-upload="handleLogoBeforeUpload"
          accept=".jpg,.jpeg,.png"
        >
          <div class="upload-content">
            <el-icon class="upload-icon"><Plus /></el-icon>
            <div class="upload-text">点击上传Logo</div>
            <div class="upload-hint">支持 JPG、PNG 格式，建议尺寸 200x200</div>
          </div>
        </el-upload>
        
        <div v-if="logoPreview" class="preview-section">
          <h4>预览</h4>
          <div class="preview-container">
            <img :src="logoPreview" alt="Logo预览" class="preview-image" />
          </div>
          <div class="preview-actions">
            <el-button @click="confirmLogoUpload" :loading="logoUploading">使用此Logo</el-button>
            <el-button @click="resetLogoUpload">取消</el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { uploadLogo } from '@/api/index'

const router = useRouter()

interface Props {
  job: any
}

interface Emits {
  (e: 'submit', data: any): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 表单数据
const formData = reactive({
  ...props.job,
  isActive: String(props.job.isActive) // 转为字符串用于 el-switch
})

// 原始数据备份
const originalData = ref({})
// 跟踪哪些字段被修改了
const changedFields = reactive<Record<string, boolean>>({})

const formRef = ref()
const submitting = ref(false)
const showLogoUpload = ref(false)
const logoUploading = ref(false)
const logoFile = ref<File | null>(null)
const logoPreview = ref('')

// 验证规则
const rules = {
  jobTitle: [
    { required: true, message: '请输入职位标题', trigger: 'blur' }
  ],
  jobType: [
    { required: true, message: '请选择职位类型', trigger: 'change' }
  ],
  salary: [
    { required: true, message: '请输入薪资范围', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '请输入工作地点', trigger: 'blur' }
  ],
  companyName: [
    { required: true, message: '请输入公司名称', trigger: 'blur' }
  ],
  jobDescription: [
    { required: true, message: '请输入职位描述', trigger: 'blur' },
    { min: 10, message: '至少10个字符', trigger: 'blur' }
  ]
}

// 计算是否有修改
const hasChanges = computed(() => {
  return Object.keys(changedFields).length > 0
})

// 监听props.job的变化，初始化数据
watch(() => props.job, (newJob) => {
  if (newJob) {
    // 深度复制原始数据
    originalData.value = JSON.parse(JSON.stringify(newJob))
    
    // 重置表单数据
    Object.assign(formData, {
      ...newJob,
      isActive: String(newJob.isActive)
    })
    
    // 重置修改标记
    Object.keys(changedFields).forEach(key => {
      delete changedFields[key]
    })
    
    console.log('📝 初始化表单数据，原始数据已保存')
  }
}, { immediate: true })

// 标记字段已修改
const markFieldChanged = (fieldName: string) => {
  changedFields[fieldName] = true
}

// 处理提交
const handleSubmit = async () => {
  try {
    // 检查是否有修改
    if (!hasChanges.value) {
      ElMessage.warning('没有检测到任何修改')
      return
    }
    
    // 检查修改的必填字段是否为空
    const requiredFields: Record<string, string> = {
      jobTitle: '职位标题',
      jobType: '职位类型',
      salary: '薪资范围',
      location: '工作地点',
      companyName: '公司名称',
      jobDescription: '职位描述'
    }
    
    // 验证修改过的必填字段
    for (const field of Object.keys(changedFields)) {
      if (requiredFields[field]) {
        // 检查字段值是否为空
        if (!formData[field] || String(formData[field]).trim() === '') {
          ElMessage.error(`${requiredFields[field]} 不能为空`)
          return
        }
      }
    }
    
    submitting.value = true
    
    // 只提交修改过的字段
    const submitData: any = {}
    Object.keys(changedFields).forEach(field => {
      if (field === 'isActive') {
        submitData[field] = formData[field] === 'true'
      } else {
        submitData[field] = formData[field]
      }
    })
    
    console.log('📤 准备提交修改的字段:', submitData)
    
    // 添加部分更新标记
    submitData._partialUpdate = true
    
    emit('submit', submitData)
  } catch (error) {
    console.error('提交失败:', error)
    submitting.value = false
  }
}

const handleCancel = () => {
  if (hasChanges.value) {
    if (confirm('有未保存的修改，确定要离开吗？')) {
      emit('cancel')
    }
  } else {
    emit('cancel')
  }
}

// 重置表单
const resetForm = () => {
  if (confirm('确定要重置所有修改吗？')) {
    // 恢复原始数据
    Object.assign(formData, {
      ...originalData.value,
      isActive: String((originalData.value as any).isActive)
    })
    // 清除修改标记
    Object.keys(changedFields).forEach(key => {
      delete changedFields[key]
    })
    // 重置表单验证状态
    nextTick(() => {
      if (formRef.value) {
        formRef.value.clearValidate()
      }
    })
    ElMessage.success('已重置所有修改')
  }
}

// 获取完整的图片URL
const getFullImageUrl = (url: string) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // 如果是相对路径，添加基础URL
  if (url.startsWith('/uploads/')) {
    return `http://localhost:3000${url}`
  }
  return url
}

// 删除Logo
const removeLogo = () => {
  if (confirm('确定要删除Logo吗？')) {
    formData.companyLogo = ''
    markFieldChanged('companyLogo')
    ElMessage.success('Logo已删除')
  }
}

// Logo上传处理
const handleLogoBeforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  
  // 预览图片
  logoFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    logoPreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
  
  return false // 阻止自动上传
}

// 确认Logo上传
const confirmLogoUpload = async () => {
  if (!logoFile.value) {
    ElMessage.error('请先选择图片')
    return
  }
  
  try {
    logoUploading.value = true
    
    const formDataObj = new FormData()
    formDataObj.append('logo', logoFile.value)
    
    console.log('📤 开始上传Logo...')
    
    // 调用上传接口
    const response = await uploadLogo(formDataObj)
    
    console.log('✅ Logo上传响应:', response)
    
    if (response.data.success) {
      // 获取logo URL - 处理多种可能的字段名
      const result = response.data.data || response.data
      let logoUrl = ''
      
      if (result.companyLogo) {
        logoUrl = result.companyLogo
      } else if (result.logoUrl) {
        logoUrl = result.logoUrl
      } else if (result.logo) {
        logoUrl = result.logo
      } else if (result.url) {
        logoUrl = result.url
      } else if (result.avatar) {
        logoUrl = result.avatar
      } else if (response.data.companyLogo) {
        logoUrl = response.data.companyLogo
      }
      
      console.log('📸 获取到的Logo URL:', logoUrl)
      
      if (logoUrl) {
        // 更新表单数据
        formData.companyLogo = logoUrl
        // 标记Logo字段已修改
        markFieldChanged('companyLogo')
        ElMessage.success('Logo上传成功')
        showLogoUpload.value = false
        resetLogoUpload()
      } else {
        ElMessage.error('上传成功但无法获取Logo链接')
        console.log('完整响应:', response)
      }
    } else {
      throw new Error(response.data.message || '上传失败')
    }
  } catch (error: any) {
    console.error('上传Logo失败:', error)
    ElMessage.error(error.message || '上传失败')
    
    // 如果是401错误，跳转登录
    if (error.response?.status === 401) {
      router.push('/login')
    }
  } finally {
    logoUploading.value = false
  }
}

// 重置Logo上传状态
const resetLogoUpload = () => {
  logoPreview.value = ''
  logoFile.value = null
  showLogoUpload.value = false
}
</script>

<style scoped>
/* 保持原有样式不变 */
.job-edit-form {
  padding: 10px 0;
}

.logo-upload-section {
  margin-top: 10px;
}

.logo-preview {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 6px;
  border: 1px dashed #e4e7ed;
}

.logo-image {
  width: 60px;
  height: 60px;
  object-fit: contain;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  background: white;
}

.logo-upload-btn {
  width: 100px;
  height: 100px;
  border: 2px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  color: #606266;
  background: #f9f9f9;
}

.logo-upload-btn:hover {
  border-color: #409eff;
  color: #409eff;
  background: #ecf5ff;
}

.logo-upload-btn .el-icon {
  font-size: 24px;
  margin-bottom: 5px;
}

.form-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
}

.form-status {
  font-size: 14px;
  color: #67c23a;
  font-weight: 500;
  padding: 8px 12px;
  background-color: #f0f9eb;
  border-radius: 4px;
  border: 1px solid #e1f3d8;
}

.form-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

.field-change-indicator {
  font-size: 12px;
  color: #67c23a;
  margin-top: 4px;
  font-style: italic;
}

/* Logo上传弹窗样式 */
.logo-upload-dialog {
  min-height: 200px;
}

.upload-content {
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
  margin-bottom: 20px;
}

.upload-content:hover {
  border-color: #409eff;
}

.upload-icon {
  font-size: 40px;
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

.preview-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f2f5;
}

.preview-section h4 {
  font-size: 14px;
  color: #606266;
  margin: 0 0 10px 0;
}

.preview-container {
  display: flex;
  justify-content: center;
  margin-bottom: 15px;
}

.preview-image {
  max-width: 120px;
  max-height: 120px;
  object-fit: contain;
  border: 2px solid #e4e7ed;
  border-radius: 6px;
  padding: 5px;
  background: white;
}

.preview-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}
</style>