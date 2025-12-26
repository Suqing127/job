<template>
  <div class="profile-view">
    <div class="container">
      <div class="profile-header">
        <h1>个人资料</h1>
        <p>管理您的个人信息和偏好设置</p>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        加载中...
      </div>
      
      <div v-else class="profile-content">
        <!-- 基本信息卡片 -->
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <h3>基本信息</h3>
              <el-button 
                type="primary" 
                @click="startEditing" 
                v-if="!editing"
                size="small"
              >
                编辑资料
              </el-button>
              <div v-else class="edit-actions">
                <el-button @click="cancelEdit" size="small">取消</el-button>
                <el-button 
                  type="primary" 
                  @click="saveProfile" 
                  :loading="saving"
                  size="small"
                >
                  保存
                </el-button>
              </div>
            </div>
          </template>
          
          <!-- 查看模式 -->
          <div v-if="!editing" class="view-mode">
            <div class="user-info">
              <div class="avatar-section">
                <div class="avatar-container" @click="showAvatarUpload = true">
                  <el-avatar :size="100" :src="userAvatar" class="user-avatar" />
                  <div class="avatar-upload-tip">
                    <el-icon><Camera /></el-icon>
                    <span>更换头像</span>
                  </div>
                </div>
                <div class="user-meta">
                  <h2>{{ userStore.user?.username || '用户' }}</h2>
                  <p class="user-role">{{ formatRole(userStore.user?.role) }}</p>
                </div>
              </div>
              
              <div class="info-grid">
                <div class="info-item">
                  <span class="label">邮箱：</span>
                  <span class="value">{{ userStore.user?.email }}</span>
                </div>
                <div class="info-item">
                  <span class="label">手机：</span>
                  <span class="value">{{ userStore.user?.phone || '未设置' }}</span>
                </div>
              </div>
              <div v-if="userStore.user?.role === 'employer'" class="employer-actions">
                <el-button 
                  type="success" 
                  @click="goToPostJob"
                  icon="Promotion"
                  size="large"
                >
                 发布招聘职位
                </el-button>
                <el-button
                  v-if="userStore.user?.role === 'employer'"
                  type="primary"
                  plain
                  @click="router.push('/jobs/my')"  <!-- 修复路由路径 -->
                >
                  <el-icon><Briefcase /></el-icon>
                  管理我的招聘职位
                </el-button>
              </div>
            </div>
          </div>
          
          <!-- 编辑模式 -->
          <el-form v-else :model="editForm" label-width="100px" class="edit-mode">
            <el-form-item label="头像">
              <div class="avatar-upload-section">
                <el-avatar :size="80" :src="editForm.avatar || userAvatar" />
                <div class="upload-actions">
                  <el-button @click="showAvatarUpload = true" type="primary" plain size="small">
                    上传新头像
                  </el-button>
                  <p class="upload-tip">支持 JPG、PNG 格式，大小不超过 2MB</p>
                </div>
              </div>
            </el-form-item>
            
            <el-form-item label="姓名">
              <el-input v-model="editForm.fullName" />
            </el-form-item>
            
            <el-form-item label="邮箱">
              <el-input v-model="editForm.email" type="email" />
            </el-form-item>
            
            <el-form-item label="手机号">
              <el-input v-model="editForm.phone" />
            </el-form-item>
          </el-form>
        </el-card>
        
        <!-- 简历上传卡片 -->
        <el-card class="profile-card" v-if="userStore.user?.role === 'job_seeker'">
          <template #header>
            <h3>我的简历</h3>
          </template>
          <ResumeUploader v-model="resumeUrl" />
        </el-card>

        <!-- 我的申请卡片 -->
        <el-card class="profile-card" v-if="userStore.user?.role === 'job_seeker'">
          <template #header>
            <h3>我的申请</h3>
          </template>
          <div class="applications-section">
            <p>查看和管理您提交的职位申请</p>
            <el-button 
              type="primary" 
              @click="router.push('/my-applications')"
              size="large"
              style="width: 100%;"
            >
              <el-icon><List /></el-icon>
              管理我的申请
            </el-button>
          </div>
        </el-card>
        
        <!-- 详细个人资料卡片 -->
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <h3>个人详细信息</h3>
            </div>
          </template>
          
          <!-- 查看模式 -->
          <div v-if="!editing" class="view-mode">
            <div v-if="profileData" class="profile-grid">
              <div class="profile-item">
                <span class="label">姓名：</span>
                <span class="value">{{ profileData.fullName || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">性别：</span>
                <span class="value">{{ formatGender(profileData.gender) }}</span>
              </div>
              <div class="profile-item">
                <span class="label">出生日期：</span>
                <span class="value">{{ formatDate(profileData.birthDate) }}</span>
              </div>
              <div class="profile-item">
                <span class="label">年龄：</span>
                <span class="value">{{ profileData.age || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">学历：</span>
                <span class="value">{{ formatEducation(profileData.education) }}</span>
              </div>
              <div class="profile-item">
                <span class="label">毕业院校：</span>
                <span class="value">{{ profileData.school || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">专业：</span>
                <span class="value">{{ profileData.major || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">毕业年份：</span>
                <span class="value">{{ profileData.graduationYear || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">当前公司：</span>
                <span class="value">{{ profileData.currentCompany || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">当前职位：</span>
                <span class="value">{{ profileData.currentPosition || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">工作年限：</span>
                <span class="value">{{ profileData.workYears || 0 }}年</span>
              </div>
              <div class="profile-item">
                <span class="label">年薪：</span>
                <span class="value">{{ profileData.annualSalary ? `${profileData.annualSalary}元` : '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">求职状态：</span>
                <span class="value">{{ formatJobStatus(profileData.jobStatus) }}</span>
              </div>
              <div class="profile-item">
                <span class="label">期望薪资：</span>
                <span class="value">{{ profileData.expectedSalary || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <span class="label">期望城市：</span>
                <span class="value">{{ profileData.expectedCity || '未设置' }}</span>
              </div>
              <div class="profile-item full-width">
                <span class="label">期望职位：</span>
                <span class="value">{{ Array.isArray(profileData.expectedPositions) ? profileData.expectedPositions.join(', ') : profileData.expectedPositions || '未设置' }}</span>
              </div>
            </div>
            
            <!-- 技能 -->
            <div class="skills-section" v-if="profileData?.skills && profileData.skills.length">
              <h4>技能</h4>
              <div class="skills-list">
                <el-tag 
                  v-for="(skill, index) in profileData.skills" 
                  :key="index"
                  class="skill-tag"
                >
                  {{ skill }}
                </el-tag>
              </div>
            </div>
            
            <!-- 个人简介 -->
            <div class="bio-section" v-if="profileData?.bio">
              <h4>个人简介</h4>
              <p class="bio-content">{{ profileData.bio }}</p>
            </div>
            
            <div v-if="!profileData" class="no-data">
              暂无个人资料，请点击编辑按钮添加
            </div>
          </div>
          
          <!-- 编辑模式 -->
          <el-form v-else :model="editForm" label-width="100px" class="edit-mode">
            <h4>基本信息</h4>
            <el-form-item label="性别">
              <el-select v-model="editForm.gender" placeholder="请选择性别">
                <el-option label="男" value="male" />
                <el-option label="女" value="female" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="出生日期">
              <el-date-picker
                v-model="editForm.birthDate"
                type="date"
                placeholder="选择出生日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                @change="calculateAge"
              />
            </el-form-item>
            
            <el-form-item label="年龄">
              <el-input-number 
                v-model="editForm.age" 
                :min="18" 
                :max="70" 
                style="width: 100%"
                disabled
              />
            </el-form-item>
            
            <h4>教育信息</h4>
            <el-form-item label="学历">
              <el-select v-model="editForm.education" placeholder="请选择学历">
                <el-option label="高中" value="high_school" />
                <el-option label="大专" value="associate" />
                <el-option label="本科" value="bachelor" />
                <el-option label="硕士" value="master" />
                <el-option label="博士" value="phd" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="毕业院校">
              <el-input v-model="editForm.school" placeholder="请输入毕业院校" />
            </el-form-item>
            
            <el-form-item label="专业">
              <el-input v-model="editForm.major" placeholder="请输入专业" />
            </el-form-item>
            
            <el-form-item label="毕业年份">
              <el-input-number 
                v-model="editForm.graduationYear" 
                  type="number"
                  placeholder="请输入毕业年份"
                style="width: 100%"
                :min="1970"
                :max="new Date().getFullYear()"
              />
            </el-form-item>
            
            <h4>工作信息</h4>
            <el-form-item label="当前公司">
              <el-input v-model="editForm.currentCompany" placeholder="请输入当前公司" />
            </el-form-item>
            
            <el-form-item label="当前职位">
              <el-input v-model="editForm.currentPosition" placeholder="请输入当前职位" />
            </el-form-item>
            
            <el-form-item label="工作年限">
              <el-input-number 
                v-model="editForm.workYears" 
                :min="0" 
                :max="50" 
                style="width: 100%"
              />
            </el-form-item>
            
            <el-form-item label="年薪（元）">
              <el-input-number 
                v-model="editForm.annualSalary" 
                :min="0" 
                style="width: 100%"
              />
            </el-form-item>
            
            <h4>求职意向</h4>
            <el-form-item label="求职状态">
              <el-select v-model="editForm.jobStatus" placeholder="请选择求职状态">
                <el-option label="积极寻找" value="actively_looking" />
                <el-option label="考虑机会" value="open_to_offers" />
                <el-option label="暂时不看" value="not_looking" />
                <el-option label="在职" value="employed" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="期望薪资">
              <el-input 
                v-model="editForm.expectedSalary" 
                placeholder="如：15000-25000元" 
              />
            </el-form-item>
            
            <el-form-item label="期望城市">
              <el-input 
                v-model="editForm.expectedCity" 
                placeholder="如：北京" 
              />
            </el-form-item>
            
            <el-form-item label="期望职位">
              <el-input
                v-model="expectedPositionsInput"
                placeholder="多个职位用逗号分隔，如：软件工程师,前端开发"
                @keyup.enter="addExpectedPositions"
              />
              <div v-if="editForm.expectedPositions.length > 0" class="tags-container">
                <el-tag
                  v-for="(position, index) in editForm.expectedPositions"
                  :key="index"
                  closable
                  @close="removeExpectedPosition(index)"
                  style="margin-right: 5px; margin-top: 5px;"
                >
                  {{ position }}
                </el-tag>
              </div>
            </el-form-item>
            
            <el-form-item label="技能">
              <el-input
                v-model="skillsInput"
                placeholder="多个技能用逗号分隔，如：JavaScript,React,Vue"
                @keyup.enter="addSkills"
              />
              <div v-if="editForm.skills.length > 0" class="tags-container">
                <el-tag
                  v-for="(skill, index) in editForm.skills"
                  :key="index"
                  closable
                  @close="removeSkill(index)"
                  style="margin-right: 5px; margin-top: 5px;"
                >
                  {{ skill }}
                </el-tag>
              </div>
            </el-form-item>
            
            <el-form-item label="个人简介">
              <el-input
                v-model="editForm.bio"
                type="textarea"
                :rows="4"
                placeholder="请输入个人简介"
              />
            </el-form-item>
          </el-form>
        </el-card>
        
      </div>
    </div>

    <!-- 头像上传弹窗 -->
    <el-dialog
      v-model="showAvatarUpload"
      title="上传头像"
      width="500px"
      :before-close="handleAvatarDialogClose"
    >
      <div class="avatar-upload-dialog">
        <div v-if="!previewAvatar" class="upload-area">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :before-upload="handleAvatarBeforeUpload"
            accept=".jpg,.jpeg,.png,.gif,.webp"
            :multiple="false"
          >
            <div class="upload-content">
              <el-icon class="upload-icon"><Plus /></el-icon>
              <div class="upload-text">点击上传图片</div>
              <div class="upload-hint">支持 JPG、PNG 格式，大小不超过 2MB</div>
            </div>
          </el-upload>
        </div>
        
        <div v-else class="preview-area">
          <h4>图片预览</h4>
          <div class="preview-container">
            <img :src="previewAvatar" alt="头像预览" class="preview-image" />
          </div>
          <div class="preview-info">
            <p>请确保头像清晰，建议使用正方形图片</p>
          </div>
          <div class="preview-actions">
            <el-button @click="previewAvatar = ''; avatarFile = null">重新选择</el-button>
            <el-button type="primary" @click="uploadAvatarFile" :loading="uploading">
              确认上传
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Camera, Plus, Briefcase, List } from '@element-plus/icons-vue'  // 添加 List 图标
import { useUserStore } from '@/store/user'
import { uploadAvatar, getProfile, updateProfile } from '@/api/index'
import ResumeUploader from '@/components/ResumeUploader.vue'
import { getAvatarUrl, getResumeUrl } from '@/utils/image'


const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const editing = ref(false)
const saving = ref(false)
const uploading = ref(false)
const showAvatarUpload = ref(false)

// 输入框
const expectedPositionsInput = ref('')
const skillsInput = ref('')

// 个人资料数据
const profileData = ref<any>(null)

// 头像上传相关
const previewAvatar = ref('')
const avatarFile = ref<File | null>(null)

const editForm = reactive({
  // 基本信息
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  birthDate: '',
  age: 0,
  avatar: '',
  
  // 教育信息
  education: '',
  school: '',
  major: '',
  graduationYear: 0,
  
  // 工作信息
  currentCompany: '',
  currentPosition: '',
  workYears: 0,
  annualSalary: 0,
  
  // 求职意向
  jobStatus: '',
  expectedSalary: '',
  expectedCity: '',
  expectedPositions: [] as string[],
  
  // 技能和简介
  skills: [] as string[],
  bio: '',
})

const resumeUrl = ref('')

// 计算头像URL - 修复版本
const userAvatar = computed(() => {
  // 1. 优先使用编辑表单中的头像
  if (editForm.avatar) {
    return ensureFullUrl(editForm.avatar)
  }
  
  // 2. 使用profileData中的头像
  if (profileData.value?.avatar) {
    return ensureFullUrl(profileData.value.avatar)
  }
  
  // 3. 使用userStore中的头像
  if (userStore.user?.avatar) {
    return ensureFullUrl(userStore.user.avatar)
  }
  
  // 4. 默认头像
  return 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
})

// 确保URL是完整的
const ensureFullUrl = (avatarPath: string) => {
  if (!avatarPath || avatarPath.trim() === '') {
    return 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
  }
  
  // 如果已经是完整URL，直接返回
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath
  }
  
  // 如果是相对路径，拼接完整URL
  const baseUrl = 'http://localhost:3000'
  
  // 确保路径以 / 开头
  let path = avatarPath
  if (!path.startsWith('/')) {
    path = `/${path}`
  }
  
  // 如果已经是/uploads开头，直接拼接
  if (path.startsWith('/uploads/')) {
    return baseUrl + path
  }
  
  // 否则添加/uploads前缀
  return baseUrl + '/uploads' + path
}

// 监听出生日期变化，自动计算年龄
watch(() => editForm.birthDate, (newDate) => {
  if (newDate) {
    calculateAge(newDate)
  }
})

onMounted(async () => {
  if (!userStore.isAuthenticated) {
    router.push('/login')
    return
  }
  
  await loadProfileData()
  loading.value = false
})

// 跳转到发布职位
const goToPostJob = () => {
  router.push('/post-job')
}

// 计算年龄函数
const calculateAge = (birthDate: string) => {
  if (!birthDate) return
  
  const birth = new Date(birthDate)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  
  // 如果还没过生日，年龄减1
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  
  editForm.age = age
}

// 数据转换函数
const formatGender = (gender: string) => {
  const genderMap: Record<string, string> = {
    'male': '男',
    'female': '女',
    'other': '其他'
  }
  return genderMap[gender] || gender || '未设置'
}

const formatEducation = (education: string) => {
  const educationMap: Record<string, string> = {
    'high_school': '高中',
    'associate': '大专',
    'bachelor': '本科',
    'master': '硕士',
    'phd': '博士'
  }
  return educationMap[education] || education || '未设置'
}

const formatJobStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    'actively_looking': '积极寻找',
    'open_to_offers': '考虑机会',
    'not_looking': '暂时不看',
    'employed': '在职'
  }
  return statusMap[status] || status || '未设置'
}

const formatDate = (dateString: string) => {
  if (!dateString) return '未设置'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN')
  } catch {
    return dateString
  }
}

const formatRole = (role: string) => {
  const roleMap: Record<string, string> = {
    'job_seeker': '求职者',
    'employer': '招聘方',
    'admin': '管理员'
  }
  return roleMap[role] || role
}

// 加载个人资料 - 修复API调用
// 在 loadProfileData 函数中，确保正确访问用户数据
// 在 ProfileView.vue 的 loadProfileData 函数中，确保正确更新头像
const loadProfileData = async () => {
  try {
    console.log('开始加载个人资料...')
    
    const response = await getProfile()
    const result = response.data
    
    if (result.success) {
      profileData.value = result.data || result
      
      // 确保头像URL是完整的
      if (profileData.value?.avatar) {
        editForm.avatar = getAvatarUrl(profileData.value.avatar)
        
        // 同时更新userStore中的头像
        if (userStore.user) {
          userStore.user.avatar = editForm.avatar
          localStorage.setItem('user', JSON.stringify(userStore.user))
        }
      }
      
      // 处理简历
      if (profileData.value?.resumeUrl) {
        resumeUrl.value = profileData.value.resumeUrl
      }
      
    } else {
      console.warn('API返回失败或无数据:', result.message)
    }
  } catch (error: any) {
    console.error('加载个人资料失败:', error)
    // 出错时使用用户store的数据
    editForm.avatar = getAvatarUrl(userStore.user?.avatar)
  }
}

// 添加期望职位
const addExpectedPositions = () => {
  if (expectedPositionsInput.value.trim()) {
    const positions = expectedPositionsInput.value.split(',')
      .map(p => p.trim())
      .filter(p => p)
    
    editForm.expectedPositions = [...new Set([...editForm.expectedPositions, ...positions])]
    expectedPositionsInput.value = ''
  }
}

// 移除期望职位
const removeExpectedPosition = (index: number) => {
  editForm.expectedPositions.splice(index, 1)
}

// 添加技能
const addSkills = () => {
  if (skillsInput.value.trim()) {
    const skills = skillsInput.value.split(',')
      .map(s => s.trim())
      .filter(s => s)
    
    editForm.skills = [...new Set([...editForm.skills, ...skills])]
    skillsInput.value = ''
  }
}

// 移除技能
const removeSkill = (index: number) => {
  editForm.skills.splice(index, 1)
}

// 保存个人资料
const saveProfile = async () => {
  try {
    saving.value = true
    
    console.log('保存个人资料，editForm:', editForm)
    
    // 准备要保存的数据
    const saveData = {
      fullName: editForm.fullName || userStore.user?.username || '',
      email: editForm.email || userStore.user?.email || '',
      phone: editForm.phone || '',
      gender: editForm.gender || '',
      birthDate: editForm.birthDate || null,
      age: editForm.age || 0,
      avatar: editForm.avatar || '',
      education: editForm.education || '',
      school: editForm.school || '',
      major: editForm.major || '',
      graduationYear: editForm.graduationYear || 0,
      currentCompany: editForm.currentCompany || '',
      currentPosition: editForm.currentPosition || '',
      workYears: editForm.workYears || 0,
      annualSalary: editForm.annualSalary || 0,
      jobStatus: editForm.jobStatus || '',
      expectedSalary: editForm.expectedSalary || '',
      expectedCity: editForm.expectedCity || '',
      expectedPositions: editForm.expectedPositions || [],
      skills: editForm.skills || [],
      bio: editForm.bio || '',
    }
    
    console.log('发送保存数据:', saveData)
    
    const response = await updateProfile(saveData)
    const result = response.data
    
    if (result.success) {
      // 更新用户store中的信息
      if (userStore.user) {
        // 更新基本信息
        userStore.user.username = editForm.fullName || userStore.user.username
        userStore.user.email = editForm.email || userStore.user.email
        userStore.user.phone = editForm.phone || userStore.user.phone
        userStore.user.avatar = editForm.avatar || userStore.user.avatar
        
        // 更新本地存储
        localStorage.setItem('user', JSON.stringify(userStore.user))
      }
      
      // 重新加载个人资料
      await loadProfileData()
      ElMessage.success('保存成功')
      editing.value = false
    } else {
      throw new Error(result.message || '保存失败')
    }
  } catch (error: any) {
    console.error('保存失败:', error)
    ElMessage.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

// 开始编辑
const startEditing = () => {
  editing.value = true
}

// 取消编辑
const cancelEdit = () => {
  editing.value = false
  // 重新加载数据以重置表单
  loadProfileData()
}

// 头像上传前验证
const handleAvatarBeforeUpload = (file: File) => {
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
  avatarFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    previewAvatar.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
  
  return false // 阻止自动上传
}

// 上传头像文件
// ProfileView.vue中的uploadAvatarFile函数修正
const uploadAvatarFile = async () => {
  if (!avatarFile.value) {
    ElMessage.error('请先选择图片')
    return
  }
  
  try {
    uploading.value = true
    
    // 创建 FormData
    const formData = new FormData()
    formData.append('avatar', avatarFile.value)
    
    console.log('📤 开始上传头像...')
    
    // 调用上传头像接口
    const response = await uploadAvatar(formData)
    const result = response.data
    
    console.log('✅ 头像上传响应:', result)
    
    if (result.success) {
      // 获取头像URL - 处理不同的响应格式
      let avatarUrl = ''
      const responseData = result.data || result
      
      if (responseData.avatarUrl) {
        avatarUrl = responseData.avatarUrl
      } else if (responseData.avatar) {
        avatarUrl = responseData.avatar
      } else if (responseData.url) {
        avatarUrl = responseData.url
      } else if (responseData.user?.avatar) {
        avatarUrl = responseData.user.avatar
      } else if (result.avatarUrl) {
        avatarUrl = result.avatarUrl
      }
      
      console.log('📸 获取到的头像URL:', avatarUrl)
      
      if (avatarUrl) {
        // 确保URL是完整的
        const fullAvatarUrl = ensureFullUrl(avatarUrl)
        
        // 更新编辑表单中的头像
        editForm.avatar = fullAvatarUrl
        
        // 更新用户store
        if (userStore.user) {
          userStore.user.avatar = fullAvatarUrl
          localStorage.setItem('user', JSON.stringify(userStore.user))
        }
        
        // 更新profileData
        if (profileData.value) {
          profileData.value.avatar = fullAvatarUrl
        }
        
        ElMessage.success('头像上传成功')
        
        // 关闭弹窗
        showAvatarUpload.value = false
        previewAvatar.value = ''
        avatarFile.value = null
        
        // 重新加载个人资料
        await loadProfileData()
        
      } else {
        throw new Error('无法获取头像URL，响应数据: ' + JSON.stringify(result))
      }
    } else {
      throw new Error(result.message || '上传失败')
    }
  } catch (error: any) {
    console.error('头像上传失败:', error)
    ElMessage.error(error.message || '头像上传失败')
    
    // 如果是401错误，跳转登录
    if (error.response?.status === 401) {
      router.push('/login')
    }
  } finally {
    uploading.value = false
  }
}

// 处理头像弹窗关闭
const handleAvatarDialogClose = (done: () => void) => {
  if (previewAvatar.value) {
    // 有预览图片，询问用户
    ElMessageBox.confirm('确定要放弃当前选择的图片吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      previewAvatar.value = ''
      avatarFile.value = null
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
/* 保持原有的样式不变，添加新样式 */
.applications-section {
  text-align: center;
  padding: 20px;
}

.applications-section p {
  margin-bottom: 20px;
  color: #606266;
}

.profile-view {
  min-height: 100vh;
  padding: 40px 0;
  background: #f5f7fa;
}

.profile-header {
  text-align: center;
  margin-bottom: 40px;
}

.profile-header h1 {
  font-size: 36px;
  color: #303133;
  margin-bottom: 10px;
}

.profile-header p {
  color: #606266;
  font-size: 16px;
}

.profile-content {
  max-width: 1000px;
  margin: 0 auto;
}

.profile-card {
  margin-bottom: 25px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: none;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #303133;
}

.edit-actions {
  display: flex;
  gap: 10px;
}

.view-mode {
  padding: 10px 0;
}

.user-info {
  margin-bottom: 30px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 25px;
  margin-bottom: 30px;
}

.avatar-container {
  position: relative;
  display: inline-block;
  cursor: pointer;
}

.user-avatar {
  border: 4px solid #e4e7ed;
  transition: all 0.3s ease;
}

.avatar-container:hover .user-avatar {
  border-color: #409eff;
  transform: scale(1.05);
}

.avatar-upload-tip {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  text-align: center;
  padding: 8px;
  font-size: 12px;
  border-bottom-left-radius: 4px;
  border-bottom-right-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.avatar-container:hover .avatar-upload-tip {
  opacity: 1;
}

.user-meta h2 {
  font-size: 24px;
  color: #303133;
  margin: 0 0 8px 0;
}

.user-role {
  color: #409eff;
  font-weight: 500;
  margin: 0 0 8px 0;
}

.avatar-upload-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.upload-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.upload-tip {
  margin: 0;
  font-size: 12px;
  color: #909399;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.info-item, .profile-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f2f5;
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.profile-item.full-width {
  grid-column: 1 / -1;
}

.info-item:last-child, .profile-item:last-child {
  border-bottom: none;
}

.label {
  min-width: 100px;
  color: #606266;
  font-weight: 500;
}

.value {
  color: #303133;
  font-weight: 500;
}

.skills-section {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.skills-section h4 {
  font-size: 16px;
  color: #303133;
  margin: 0 0 15px 0;
}

.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-tag {
  margin: 2px;
}

.bio-section {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.bio-section h4 {
  font-size: 16px;
  color: #303133;
  margin: 0 0 10px 0;
}

.bio-content {
  color: #555;
  line-height: 1.6;
  white-space: pre-wrap;
  margin: 0;
}

.edit-mode {
  padding: 10px 0;
}

.edit-mode h4 {
  font-size: 16px;
  color: #303133;
  margin: 20px 0 15px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.edit-mode h4:first-child {
  margin-top: 0;
}

.loading-state {
  text-align: center;
  padding: 50px;
  font-size: 16px;
  color: #606266;
}

.no-data {
  text-align: center;
  padding: 40px;
  color: #909399;
  font-size: 14px;
}

/* 头像上传弹窗样式 */
.avatar-upload-dialog {
  min-height: 200px;
}

.upload-area {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 150px;
}

.avatar-uploader {
  width: 100%;
}

.avatar-uploader :deep(.el-upload) {
  width: 100%;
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

/* 预览区域 */
.preview-area {
  margin-top: 20px;
}

.preview-area h4 {
  font-size: 16px;
  color: #606266;
  margin: 0 0 15px 0;
}

.preview-container {
  display: flex;
  justify-content: center;
  margin-bottom: 15px;
}

.preview-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 50%;
  border: 2px solid #e4e7ed;
  object-fit: cover;
}

.preview-info {
  text-align: center;
  margin-bottom: 20px;
  color: #909399;
  font-size: 12px;
}

.preview-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

/* 新增样式 */
.employer-actions {
  margin-top: 20px;
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.tags-container {
  margin-top: 10px;
  min-height: 32px;
}

@media (max-width: 768px) {
  .profile-view {
    padding: 20px 0;
  }
  
  .profile-header h1 {
    font-size: 28px;
  }
  
  .avatar-section {
    flex-direction: column;
    text-align: center;
    gap: 15px;
  }
  
  .avatar-upload-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .info-grid, .profile-grid {
    grid-template-columns: 1fr;
  }
  
  .label {
    min-width: 80px;
  }
  
  .preview-image {
    max-width: 150px;
    max-height: 150px;
  }
  
  .employer-actions {
    flex-direction: column;
  }
  
  .employer-actions .el-button {
    width: 100%;
  }
}
</style>