<template>
  <div class="post-job-view">
    <div class="container">
      <!-- 头部 -->
      <div class="job-header">
        <h1><el-icon><Promotion /></el-icon> 发布招聘信息</h1>
        <p>为企业招募优秀人才</p>
      </div>
      
      <!-- 主要内容 -->
      <el-card class="job-form-card">
        <el-form 
          ref="formRef" 
          :model="jobForm" 
          :rules="rules" 
          label-width="120px" 
          label-position="top"
        >
          <!-- 职位基本信息 -->
          <div class="form-section">
            <h3><el-icon><Briefcase /></el-icon> 职位信息</h3>
            
            <div class="form-grid">
              <el-form-item label="职位标题" prop="jobTitle">
                <el-input 
                  v-model="jobForm.jobTitle" 
                  placeholder="如：前端开发工程师、产品经理等"
                  clearable
                />
                <div class="form-hint">必填，清晰描述职位名称</div>
              </el-form-item>
              
              <el-form-item label="职位类型" prop="jobType">
                <el-select 
                  v-model="jobForm.jobType" 
                  placeholder="请选择职位类型"
                  style="width: 100%"
                >
                  <el-option label="全职" value="全职" />
                  <el-option label="兼职" value="兼职" />
                  <el-option label="实习" value="实习" />
                  <el-option label="远程" value="远程" />
                  <el-option label="外包" value="外包" />
                </el-select>
                <div class="form-hint">必填</div>
              </el-form-item>
            </div>
            
            <el-form-item label="职位描述" prop="jobDescription">
              <el-input
                v-model="jobForm.jobDescription"
                type="textarea"
                :rows="6"
                placeholder="详细描述职位要求、工作内容、技能要求等"
                maxlength="2000"
                show-word-limit
              />
              <div class="form-hint">必填，建议包括：岗位职责、任职要求、技能要求等</div>
            </el-form-item>
            
            <div class="form-grid">
              <el-form-item label="工作经验" prop="experience">
                <el-select 
                  v-model="jobForm.experience" 
                  placeholder="请选择工作经验要求"
                  style="width: 100%"
                >
                  <el-option label="无经验" value="无经验" />
                  <el-option label="应届生" value="应届生" />
                  <el-option label="1年以下" value="1年以下" />
                  <el-option label="1-3年" value="1-3年" />
                  <el-option label="3-5年" value="3-5年" />
                  <el-option label="5-10年" value="5-10年" />
                  <el-option label="10年以上" value="10年以上" />
                </el-select>
                <div class="form-hint">必填</div>
              </el-form-item>
              
              <el-form-item label="学历要求" prop="education">
                <el-select 
                  v-model="jobForm.education" 
                  placeholder="请选择学历要求"
                  style="width: 100%"
                >
                  <el-option label="不限" value="不限" />
                  <el-option label="高中" value="高中" />
                  <el-option label="大专" value="大专" />
                  <el-option label="本科" value="本科" />
                  <el-option label="硕士" value="硕士" />
                  <el-option label="博士" value="博士" />
                </el-select>
                <div class="form-hint">必填</div>
              </el-form-item>
            </div>
            
            <div class="form-grid">
              <el-form-item label="薪资范围" prop="salary">
                <el-input 
                  v-model="jobForm.salary" 
                  placeholder="如：5000-8000元/月 或 面议"
                  clearable
                />
                <div class="form-hint">必填，如：3000-5000元/月</div>
              </el-form-item>
              
              <el-form-item label="招聘人数" prop="recruitNum">
                <el-input 
                  v-model="jobForm.recruitNum" 
                  placeholder="如：若干、3人、1人等"
                  clearable
                />
                <div class="form-hint">必填</div>
              </el-form-item>
            </div>
          </div>
          
          <!-- 工作地点 -->
          <div class="form-section">
            <h3><el-icon><Location /></el-icon> 工作地点</h3>
            
            <div class="form-grid">
              <el-form-item label="工作城市/区域" prop="location">
                <el-input 
                  v-model="jobForm.location" 
                  placeholder="如：北京·海淀区"
                  clearable
                />
                <div class="form-hint">必填</div>
              </el-form-item>
              
              <el-form-item label="详细工作地址" prop="workAddress">
                <el-input 
                  v-model="jobForm.workAddress" 
                  placeholder="如：北京市海淀区中关村大街1号"
                  clearable
                />
                <div class="form-hint">必填</div>
              </el-form-item>
            </div>
          </div>
          
          <!-- 公司信息 -->
          <div class="form-section">
            <h3><el-icon><OfficeBuilding /></el-icon> 公司信息</h3>
            
            <el-form-item label="公司名称" prop="companyName">
              <el-input 
                v-model="jobForm.companyName" 
                placeholder="请输入公司全称"
                clearable
              />
              <div class="form-hint">必填</div>
            </el-form-item>
            
            <el-form-item label="公司Logo">
              <div class="logo-upload-section">
                <div class="logo-preview" v-if="jobForm.companyLogo">
                  <img :src="jobForm.companyLogo" alt="公司Logo" class="logo-image" />
                  <div class="logo-actions">
                    <el-button type="primary" @click="showLogoUpload = true">更换</el-button>
                    <el-button type="danger" @click="jobForm.companyLogo = ''">删除</el-button>
                  </div>
                </div>
                <div class="logo-upload-btn" v-else @click="showLogoUpload = true">
                  <el-icon><Plus /></el-icon>
                  <span>上传公司Logo</span>
                </div>
                <div class="form-hint">选填，建议尺寸 200x200 像素，支持 JPG、PNG 格式</div>
              </div>
            </el-form-item>
            
            <div class="form-grid">
              <el-form-item label="公司行业" prop="companyIndustry">
                <el-input 
                  v-model="jobForm.companyIndustry" 
                  placeholder="如：互联网、金融、制造业等"
                  clearable
                />
                <div class="form-hint">必填</div>
              </el-form-item>
              
              <el-form-item label="公司规模" prop="companySize">
                <el-select 
                  v-model="jobForm.companySize" 
                  placeholder="请选择公司规模"
                  style="width: 100%"
                >
                  <el-option label="1-20人" value="1-20人" />
                  <el-option label="20-99人" value="20-99人" />
                  <el-option label="100-499人" value="100-499人" />
                  <el-option label="500-999人" value="500-999人" />
                  <el-option label="1000-9999人" value="1000-9999人" />
                  <el-option label="10000人以上" value="10000人以上" />
                </el-select>
                <div class="form-hint">必填</div>
              </el-form-item>
            </div>
            
            <el-form-item label="公司简介" prop="companyInfo">
              <el-input
                v-model="jobForm.companyInfo"
                type="textarea"
                :rows="4"
                placeholder="简要介绍公司业务、文化、发展等"
                maxlength="500"
                show-word-limit
              />
              <div class="form-hint">选填</div>
            </el-form-item>
            
            <el-form-item label="公司福利" prop="bonus">
              <el-input
                v-model="jobForm.bonus"
                type="textarea"
                :rows="3"
                placeholder="如：五险一金、带薪年假、定期体检、年终奖等"
                maxlength="200"
                show-word-limit
              />
              <div class="form-hint">选填，多个福利用逗号分隔</div>
            </el-form-item>
          </div>
          
          <!-- 发布者信息 -->
          <div class="form-section">
            <h3><el-icon><User /></el-icon> 发布者信息</h3>
            
            <div class="form-grid">
              <el-form-item label="发布者姓名" prop="poster">
                <el-input 
                  v-model="jobForm.poster" 
                  placeholder="如：张经理·HR"
                  clearable
                />
                <div class="form-hint">必填，格式：姓名·职位</div>
              </el-form-item>
              
              <el-form-item label="发布者头像">
                <div class="poster-avatar-section">
                  <div class="avatar-preview">
                    <el-avatar :size="60" :src="jobForm.posterAvatar || userStore.user?.avatar || defaultAvatar" />
                    <div class="avatar-info">
                      <div class="avatar-text">将使用您的个人头像</div>
                      <div class="avatar-hint">如需更换，请在个人资料页面修改头像</div>
                    </div>
                  </div>
                </div>
                <div class="form-hint">自动使用您的个人头像</div>
              </el-form-item>
            </div>
          </div>
          
          <!-- 提交按钮 -->
          <div class="form-actions">
            <el-button @click="router.back()">取消</el-button>
            <el-button 
              type="primary" 
              @click="submitJobForm" 
              :loading="submitting"
              :disabled="!userStore.user || userStore.user.role !== 'employer'"
            >
              发布招聘
            </el-button>
          </div>
          
          <!-- 权限提示 -->
          <div v-if="!userStore.user || userStore.user.role !== 'employer'" class="permission-alert">
            <el-alert
              title="只有招聘者才能发布职位"
              type="warning"
              description="您的账号不是招聘者身份，无法发布招聘信息"
              show-icon
              :closable="false"
            />
          </div>
        </el-form>
      </el-card>
    </div>

    <!-- Logo上传弹窗 -->
    <el-dialog
      v-model="showLogoUpload"
      title="上传公司Logo"
      width="400px"
    >
      <div class="logo-upload-dialog">
        <el-upload
          class="logo-uploader"
          action="#"
          :show-file-list="false"
          :before-upload="handleLogoBeforeUpload"
          :http-request="handleLogoUpload"
          accept=".jpg,.jpeg,.png"
        >
          <div class="upload-content">
            <el-icon class="upload-icon"><Plus /></el-icon>
            <div class="upload-text">点击上传Logo</div>
            <div class="upload-hint">支持 JPG、PNG 格式，建议正方形图片</div>
          </div>
        </el-upload>
        
        <!-- 预览 -->
        <div v-if="logoPreview" class="preview-section">
          <h4>预览</h4>
          <div class="preview-container">
            <img :src="logoPreview" alt="Logo预览" class="preview-image" />
          </div>
          <div class="preview-actions">
            <el-button @click="confirmLogoUpload" :loading="logoUploading">使用此Logo</el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Promotion, 
  Briefcase, 
  Location, 
  OfficeBuilding, 
  User, 
  Plus 
} from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import axios from 'axios' // 添加 axios 导入

const router = useRouter()
const userStore = useUserStore()
// 表单数据
const jobForm = reactive({
  // 职位信息
  jobTitle: '',
  jobType: '全职',
  jobDescription: '',
  experience: '1-3年',
  education: '大专',
  salary: '',
  recruitNum: '若干',
  
  // 工作地点
  location: '',
  workAddress: '',
  
  // 公司信息
  companyName: '',
  companyLogo: '',
  companyIndustry: '',
  companySize: '100-499人',
  companyInfo: '',
  bonus: '',
  
  // 发布者信息
  poster: '',
  posterAvatar: '', // 自动填充用户头像
  
  // 其他字段（自动生成）
  jobId: '', // 自动生成
  isActive: true,
  publishDate: new Date(),
  viewCount: 0,
  applyCount: 0,
  source: '本站发布'
})

// 表单验证规则
// 修改表单验证规则
const rules = {
  jobTitle: [
    { required: true, message: '请输入职位标题', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  jobType: [
    { required: true, message: '请选择职位类型', trigger: 'change' }
  ],
  jobDescription: [
    { required: true, message: '请输入职位描述', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (!value || value.trim().length < 10) {
          callback(new Error('职位描述至少需要10个字符'));
        } else if (value.length > 2000) {
          callback(new Error('职位描述不能超过2000个字符'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ],
  experience: [
    { required: true, message: '请选择工作经验要求', trigger: 'change' }
  ],
  education: [
    { required: true, message: '请选择学历要求', trigger: 'change' }
  ],
  salary: [
    { required: true, message: '请输入薪资范围', trigger: 'blur' }
  ],
  recruitNum: [
    { required: true, message: '请输入招聘人数', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '请输入工作地点', trigger: 'blur' }
  ],
  workAddress: [
    { required: true, message: '请输入详细工作地址', trigger: 'blur' }
  ],
  companyName: [
    { required: true, message: '请输入公司名称', trigger: 'blur' }
  ],
  companyIndustry: [
    { required: true, message: '请输入公司行业', trigger: 'blur' }
  ],
  companySize: [
    { required: true, message: '请选择公司规模', trigger: 'change' }
  ],
  poster: [
    { required: true, message: '请输入发布者姓名', trigger: 'blur' }
  ]
}

// 状态
const submitting = ref(false)
const showLogoUpload = ref(false)
const logoUploading = ref(false)
const logoFile = ref<File | null>(null)
const logoPreview = ref('')
const formRef = ref()

// 默认头像
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

onMounted(() => {
  // 自动填充发布者信息
  if (userStore.user) {
    // 设置发布者头像为用户头像
    jobForm.posterAvatar = userStore.user.avatar || defaultAvatar
    
    // 设置发布者姓名（默认为用户名）
    jobForm.poster = userStore.user.username + '·招聘者'
    
    // 如果用户有职位，添加到发布者姓名中
    if (userStore.user.role === 'employer') {
      jobForm.poster = userStore.user.username + '·HR'
    }
  }
})

// 新增：基础API配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

// 新增：postJob函数（修复API调用问题）
const postJob = async (jobData: any) => {
  try {
    console.log('📤 发送请求到:', `${API_BASE_URL}/jobs`)
    console.log('📤 请求数据:', jobData)
    
    const response = await axios.post(`${API_BASE_URL}/jobs`, jobData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': userStore.token ? `Bearer ${userStore.token}` : ''
      }
    })
    
    console.log('✅ 服务器响应:', response.data)
    return response.data
  } catch (error: any) {
    console.error('❌ API请求失败:', error)
    throw error
  }
}

// 新增：uploadLogo函数
const uploadLogo = async (formData: FormData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/upload/logo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': userStore.token ? `Bearer ${userStore.token}` : ''
      }
    })
    return response.data
  } catch (error: any) {
    console.error('❌ 上传Logo失败:', error)
    throw error
  }
}

// 提交表单
// 提交表单 - 修复版本
const submitJobForm = async () => {
  try {
    // 检查用户权限
    if (!userStore.user || userStore.user.role !== 'employer') {
      ElMessage.warning('只有招聘者才能发布职位')
      return
    }
    
    // 验证表单 - 添加调试信息
    console.log('🔍 表单验证前的数据:', jobForm)
    try {
      await formRef.value.validate()
      console.log('✅ 表单验证通过')
    } catch (validationError) {
      console.error('❌ 表单验证失败:', validationError)
      throw validationError
    }
    
    submitting.value = true
    
    // 准备提交数据 - 确保字段正确
    const jobData = {
      // 职位信息
      jobTitle: jobForm.jobTitle,
      jobType: jobForm.jobType,
      jobDescription: jobForm.jobDescription, // 确保这是字符串，不是数组
      experience: jobForm.experience,
      education: jobForm.education,
      salary: jobForm.salary,
      recruitNum: jobForm.recruitNum,
      
      // 工作地点
      location: jobForm.location,
      workAddress: jobForm.workAddress || jobForm.location,
      
      // 公司信息
      companyName: jobForm.companyName,
      companyLogo: jobForm.companyLogo,
      companyIndustry: jobForm.companyIndustry,
      companySize: jobForm.companySize,
      companyInfo: jobForm.companyInfo || '',
      bonus: jobForm.bonus || '',
      
      // 发布者信息
      poster: jobForm.poster || userStore.user.username + '·HR',
      posterAvatar: jobForm.posterAvatar || userStore.user?.avatar || defaultAvatar,
      
      // 自动生成的字段
      publisher: userStore.user._id || userStore.user.id,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    console.log('🚀 提交职位数据 (检查jobDescription类型):', {
      jobTitle: jobData.jobTitle,
      jobDescription: jobData.jobDescription,
      jobDescriptionType: typeof jobData.jobDescription,
      jobDescriptionLength: jobData.jobDescription?.length || 0,
      jobDataFields: Object.keys(jobData)
    })
    
    // 确保 jobDescription 是字符串
    if (Array.isArray(jobData.jobDescription)) {
      console.warn('⚠️ jobDescription 是数组，转换为字符串')
      jobData.jobDescription = jobData.jobDescription[0]?.message || jobData.jobDescription.join(' ')
    }
    
    // 调用API
    const response = await postJob(jobData)
    
    console.log('📩 API响应:', response)
    
    if (response.success) {
      ElMessage.success('职位发布成功！')
      
      // 等待1秒后跳转
      setTimeout(() => {
        router.push('/jobs')
      }, 1000)
    } else {
      throw new Error(response.message || '发布失败')
    }
  } catch (error: any) {
    console.error('❌ 发布职位失败:', error)
    
    // 更详细的错误处理
    if (error.response) {
      // 服务器响应了错误状态码
      console.error('错误状态:', error.response.status)
      console.error('错误数据:', error.response.data)
      
      if (error.response.status === 400) {
        ElMessage.error(error.response.data.message || '表单验证失败')
      } else if (error.response.status === 401) {
        ElMessage.error('未授权，请先登录')
      } else if (error.response.status === 404) {
        ElMessage.error('API接口不存在，请检查后端服务是否启动')
      } else {
        ElMessage.error(`服务器错误: ${error.response.status}`)
      }
    } else if (error.request) {
      // 请求发送了但没有收到响应
      ElMessage.error('无法连接到服务器，请检查后端是否启动')
    } else if (error.errors) {
      // 表单验证错误
      const firstError = Object.values(error.errors)[0] as any
      ElMessage.error(firstError.message || '表单验证失败')
    } else {
      // 其他错误
      ElMessage.error(error.message || '发布失败，请稍后重试')
    }
  } finally {
    submitting.value = false
  }
}

// Logo上传前验证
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

// 处理Logo上传
const handleLogoUpload = () => {
  // 这里不需要实现，因为我们在 before-upload 中处理
}

// 确认使用Logo（修改版本）
const confirmLogoUpload = async () => {
  if (!logoFile.value) {
    ElMessage.error('请先选择图片')
    return
  }
  
  try {
    logoUploading.value = true
    
    // 创建 FormData
    const formData = new FormData()
    formData.append('logo', logoFile.value)
    formData.append('type', 'company')
    
    // 调用上传API
    const response = await uploadLogo(formData)
    
    // 处理响应
    if (response.url || response.logoUrl || response.data?.url) {
      const logoUrl = response.url || response.logoUrl || response.data?.url
      jobForm.companyLogo = logoUrl
      console.log('✅ Logo设置成功:', logoUrl)
      ElMessage.success('Logo上传成功')
      showLogoUpload.value = false
      logoPreview.value = ''
      logoFile.value = null
    } else {
      console.error('无法获取Logo URL:', response)
      ElMessage.error('上传成功但无法获取Logo链接')
    }
  } catch (error: any) {
    console.error('上传Logo失败:', error)
    ElMessage.error(error.message || '上传失败')
  } finally {
    logoUploading.value = false
  }
}
</script>

<style scoped>
.post-job-view {
  min-height: 100vh;
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px;
}

.job-header {
  text-align: center;
  margin-bottom: 40px;
}

.job-header h1 {
  font-size: 36px;
  color: #303133;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.job-header p {
  color: #606266;
  font-size: 16px;
}

.job-form-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: none;
}

.form-section {
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 1px solid #f0f2f5;
}

.form-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.form-section h3 {
  font-size: 18px;
  color: #303133;
  margin: 0 0 25px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 25px;
}

.form-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

/* Logo上传样式 */
.logo-upload-section {
  margin-top: 10px;
}

.logo-preview {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
  border: 1px dashed #e4e7ed;
}

.logo-image {
  width: 80px;
  height: 80px;
  object-fit: contain;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  background: white;
}

.logo-actions {
  display: flex;
  gap: 10px;
}

.logo-upload-btn {
  width: 150px;
  height: 150px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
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
  font-size: 36px;
  margin-bottom: 8px;
}

.logo-upload-btn span {
  font-size: 14px;
}

/* 发布者头像样式 */
.poster-avatar-section {
  margin-top: 10px;
}

.avatar-preview {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.avatar-info {
  flex: 1;
}

.avatar-text {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.avatar-hint {
  font-size: 12px;
  color: #909399;
}

/* 提交按钮 */
.form-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #f0f2f5;
}

.form-actions .el-button {
  min-width: 120px;
}

/* 权限提示 */
.permission-alert {
  margin-top: 20px;
}

/* Logo上传弹窗 */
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
  max-width: 150px;
  max-height: 150px;
  object-fit: contain;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  padding: 5px;
  background: white;
}

.preview-actions {
  display: flex;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .post-job-view {
    padding: 20px 0;
  }
  
  .job-header h1 {
    font-size: 28px;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .logo-preview {
    flex-direction: column;
    text-align: center;
  }
  
  .avatar-preview {
    flex-direction: column;
    text-align: center;
  }
  
  .form-actions {
    flex-direction: column;
    gap: 10px;
  }
  
  .form-actions .el-button {
    width: 100%;
  }
}
</style>