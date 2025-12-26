<template>
  <div class="job-detail-view">
    <div class="container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/jobs' }">职位列表</el-breadcrumb-item>
          <el-breadcrumb-item>{{ job?.jobTitle || '职位详情' }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-skeleton :rows="8" animated />
      </div>
      
      <!-- 职位详情 -->
      <div v-else-if="job" class="job-detail">
        <!-- 职位头部 -->
        <div class="job-header">
          <div class="company-logo">
            <img 
              :src="getCompanyLogo(job.companyLogo)" 
              :alt="job.companyName"
              @error="handleImageError"
            />
          </div>
          
          <div class="job-info">
            <h1 class="job-title">{{ job.jobTitle }}</h1>
            <div class="company-info">
              <span class="company-name">{{ job.companyName }}</span>
              <span class="company-size" v-if="job.companySize">{{ job.companySize }}</span>
            </div>
            
            <div class="job-meta">
              <div class="meta-item salary">
                <span class="label">薪资：</span>
                <span class="value">{{ job.salary }}</span>
              </div>
              <div class="meta-item location">
                <span class="label">地点：</span>
                <span class="value">{{ job.location }}</span>
              </div>
              <div class="meta-item experience">
                <span class="label">经验：</span>
                <span class="value">{{ job.experience }}</span>
              </div>
              <div class="meta-item education">
                <span class="label">学历：</span>
                <span class="value">{{ job.education }}</span>
              </div>
            </div>
            
            <div class="job-tags">
              <el-tag type="success" size="large">{{ job.jobType }}</el-tag>
              <el-tag v-if="job.recruitNum" size="large">招聘{{ job.recruitNum }}人</el-tag>
              <el-tag type="warning" v-if="job.bonus" size="large">{{ job.bonus }}</el-tag>
            </div>
          </div>
          
          <div class="job-actions">
            <el-button 
              type="primary" 
              size="large" 
              @click="handleApply"
              :disabled="hasApplied"
              :loading="applying"
            >
              {{ getApplyButtonText() }}
            </el-button>
            <el-button 
              type="info" 
              size="large" 
              @click="viewOriginalPage"
              v-if="job.detailUrl"
            >
              查看原页面
            </el-button>
            <el-button 
              type="success" 
              size="large" 
              @click="shareJob"
              plain
            >
              分享
            </el-button>
          </div>
        </div>
        
        <!-- 主要内容区域 -->
        <div class="main-content">
          <!-- 左侧内容 -->
          <div class="content-left">
            <!-- 职位描述 -->
            <div class="section job-description-section">
              <h2 class="section-title">职位描述</h2>
              <div class="section-content" v-html="formatJobDescription(job.jobDescription)"></div>
            </div>
            
            <!-- 公司信息 -->
            <div class="section company-info-section" v-if="job.companyInfo">
              <h2 class="section-title">公司信息</h2>
              <div class="section-content">
                <p>{{ job.companyInfo }}</p>
                <div class="company-details">
                  <div class="detail-item" v-if="job.companyIndustry">
                    <span class="label">行业：</span>
                    <span class="value">{{ job.companyIndustry }}</span>
                  </div>
                  <div class="detail-item" v-if="job.entryCompany">
                    <span class="label">企业：</span>
                    <span class="value">{{ job.entryCompany }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 右侧边栏 -->
          <div class="content-right">
            <!-- 发布者信息 -->
            <div class="sidebar-section" v-if="job.poster">
              <h3 class="sidebar-title">发布者信息</h3>
              <div class="poster-info">
                <div class="poster-avatar">
                  <img 
                    :src="job.posterAvatar || '/default-avatar.png'" 
                    :alt="job.poster"
                    @error="handleAvatarError"
                  />
                </div>
                <div class="poster-details">
                  <p class="poster-name">{{ job.poster }}</p>
                  <p class="poster-role">招聘负责人</p>
                </div>
              </div>
            </div>
            
            <!-- 职位摘要 -->
            <div class="sidebar-section">
              <h3 class="sidebar-title">职位摘要</h3>
              <div class="job-summary">
                <div class="summary-item">
                  <span class="label">薪资范围：</span>
                  <span class="value">{{ job.salary }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">工作地点：</span>
                  <span class="value">{{ job.workAddress || job.location }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">工作经验：</span>
                  <span class="value">{{ job.experience }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">学历要求：</span>
                  <span class="value">{{ job.education }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">职位类型：</span>
                  <span class="value">{{ job.jobType }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">招聘人数：</span>
                  <span class="value">{{ job.recruitNum || '若干' }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">发布时间：</span>
                  <span class="value">{{ formatDate(job.publishDate) }}</span>
                </div>
                <div class="summary-item" v-if="job.source">
                  <span class="label">来源：</span>
                  <span class="value">{{ job.source }}</span>
                </div>
              </div>
            </div>
            
            <!-- 统计数据 -->
            <div class="sidebar-section stats-section">
              <h3 class="sidebar-title">统计数据</h3>
              <div class="stats-grid">
                <div class="stat-item">
                  <div class="stat-number">{{ job.viewCount || 0 }}</div>
                  <div class="stat-label">浏览量</div>
                </div>
                <div class="stat-item">
                  <div class="stat-number">{{ job.applyCount || 0 }}</div>
                  <div class="stat-label">申请数</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-else class="error-state">
        <el-empty description="职位不存在或已被删除">
          <el-button type="primary" @click="$router.push('/jobs')">返回职位列表</el-button>
        </el-empty>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/user'
import { jobAPI } from '@/api/job'
import type { Job } from '@/api/job'
import api from '@/api/index'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const job = ref<Job | null>(null)
const loading = ref(true)
const applying = ref(false)
const hasApplied = ref(false)

const jobId = computed(() => route.params.id as string)

// 监听用户状态变化，重新检查申请状态
watch(() => userStore.isAuthenticated, (isAuthenticated) => {
  if (!isAuthenticated) {
    hasApplied.value = false
  } else if (job.value && userStore.user?.role === 'job_seeker') {
    checkApplicationStatus()
  }
})

// 监听用户变化，重新检查申请状态
watch(() => userStore.user?._id, (newUserId, oldUserId) => {
  if (newUserId && newUserId !== oldUserId && job.value) {
    hasApplied.value = false
    if (userStore.user?.role === 'job_seeker') {
      checkApplicationStatus()
    }
  }
})

onMounted(() => {
  fetchJobDetail()
})

const fetchJobDetail = async () => {
  try {
    loading.value = true
    console.log('获取职位详情 ID:', jobId.value)
    
    const response = await jobAPI.getJob(jobId.value)
    
    if (response.success) {
      job.value = response.job
      console.log('职位详情:', response.job)
      
      // 获取职位详情后检查申请状态
      if (userStore.isAuthenticated && userStore.user?.role === 'job_seeker') {
        await checkApplicationStatus()
      }
    }
  } catch (error: any) {
    console.error('获取职位详情失败:', error)
    ElMessage.error(error.message || '获取职位详情失败')
  } finally {
    loading.value = false
  }
}

// 检查申请状态
const checkApplicationStatus = async () => {
  if (!userStore.isAuthenticated || !job.value) return
  
  try {
    console.log('检查职位申请状态:', job.value._id)
    const response = await jobAPI.getApplicationStatus(job.value._id)
    
    if (response.success) {
      hasApplied.value = response.hasApplied
      console.log('申请状态:', hasApplied.value)
    }
  } catch (error) {
    console.error('检查申请状态失败:', error)
    hasApplied.value = false
  }
}

const getApplyButtonText = () => {
  return hasApplied.value ? '已申请' : '立即申请'
}

const handleApply = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录后再申请职位')
    router.push('/login')
    return
  }

  if (userStore.user?.role !== 'job_seeker') {
    ElMessage.warning('只有求职者可以申请职位')
    return
  }

  if (hasApplied.value) {
    ElMessage.info('您已经申请过这个职位了')
    return
  }

  try {
    applying.value = true
    
    const result = await ElMessageBox.confirm(
      `确定要申请 "${job.value?.jobTitle}" 这个职位吗？`,
      '申请确认',
      {
        confirmButtonText: '确定申请',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (result && job.value) {
      // 尝试多种方式获取简历URL
      let resumeUrl = ''
      
      // 方式1：直接从用户信息获取（如果后端返回了resumeUrl）
      if (userStore.user?.resumeUrl) {
        resumeUrl = userStore.user.resumeUrl
        console.log('方式1：从userStore获取简历URL:', resumeUrl)
      } else {
        // 方式2：调用用户信息API获取完整用户信息
        console.log('方式2：调用用户API获取完整信息...')
        try {
          const userResponse = await api.get('/auth/me')
          console.log('用户API响应:', userResponse.data)
          
          // 检查可能的字段名
          const userData = userResponse.data.user || userResponse.data
          if (userData?.resumeUrl) {
            resumeUrl = userData.resumeUrl
            console.log('从用户API获取到resumeUrl:', resumeUrl)
          } else if (userData?.profile?.resumeUrl) {
            resumeUrl = userData.profile.resumeUrl
            console.log('从用户API profile获取到resumeUrl:', resumeUrl)
          }
        } catch (error) {
          console.error('获取用户信息失败:', error)
        }
      }
      
      // 方式3：调用个人资料API获取简历
      if (!resumeUrl) {
        console.log('方式3：调用个人资料API获取简历...')
        try {
          const profileResponse = await api.get('/profiles/me')
          console.log('个人资料API响应:', profileResponse.data)
          
          const profileData = profileResponse.data.data || profileResponse.data
          if (profileData?.resumeUrl) {
            resumeUrl = profileData.resumeUrl
            console.log('从个人资料API获取到resumeUrl:', resumeUrl)
          }
        } catch (error) {
          console.error('获取个人资料失败:', error)
        }
      }
      
      console.log('最终简历URL:', resumeUrl)
      
      if (!resumeUrl) {
        ElMessage.warning('请先上传简历后再申请职位')
        router.push('/profile')
        return
      }
      
      const response = await jobAPI.applyJob(job.value._id, {
        coverLetter: '我对这个职位非常感兴趣，希望有机会加入贵公司。',
        resumeUrl: resumeUrl
      })
      
      if (response.success) {
        // 更新申请状态
        hasApplied.value = true
        
        // 更新UI显示
        job.value.applyCount = (job.value.applyCount || 0) + 1
        
        ElMessage.success('职位申请成功！')
      } else {
        throw new Error(response.message || '申请失败')
      }
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('申请职位失败:', error)
      ElMessage.error(error.message || '申请职位失败，请稍后重试')
    }
  } finally {
    applying.value = false
  }
}

const viewOriginalPage = () => {
  if (job.value?.detailUrl) {
    window.open(job.value.detailUrl, '_blank')
  }
}

const shareJob = () => {
  const url = window.location.href
  const text = `推荐职位：${job.value?.jobTitle} - ${job.value?.companyName}`
  
  if (navigator.share) {
    navigator.share({
      title: job.value?.jobTitle || '职位分享',
      text: text,
      url: url
    })
  } else {
    navigator.clipboard.writeText(url)
    ElMessage.success('链接已复制到剪贴板')
  }
}

const getCompanyLogo = (logoUrl: string | undefined) => {
  if (!logoUrl) return '/default-company-logo.png'
  return logoUrl
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = '/default-company-logo.png'
}

const handleAvatarError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = '/default-avatar.png'
}

const formatJobDescription = (description: string) => {
  if (!description) return '<p>暂无职位描述</p>'
  
  let formatted = description
    .replace(/\n/g, '<br>')
    .replace(/技能要求:/g, '<strong>技能要求：</strong>')
    .replace(/任职要求:/g, '<strong>任职要求：</strong>')
    .replace(/岗位职责:/g, '<strong>岗位职责：</strong>')
    .replace(/职位描述:/g, '<strong>职位描述：</strong>')
  
  return `<div class="formatted-description">${formatted}</div>`
}

const formatDate = (dateString: string) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.job-detail-view {
  min-height: 100vh;
  padding: 40px 0;
  background: #f5f7fa;
}

/* 面包屑导航 */
.breadcrumb {
  margin-bottom: 30px;
}

/* 加载状态 */
.loading-state {
  background: white;
  border-radius: 12px;
  padding: 40px;
}

/* 职位详情 */
.job-detail {
  background: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

/* 职位头部 */
.job-header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 30px;
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 1px solid #e4e7ed;
  align-items: flex-start;
}

.company-logo {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
}

.company-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 10px;
  background: white;
}

.job-info {
  flex: 1;
}

.job-title {
  font-size: 32px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 15px 0;
  line-height: 1.3;
}

.company-info {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.company-name {
  font-size: 20px;
  color: #409eff;
  font-weight: 600;
}

.company-size {
  color: #606266;
  font-size: 14px;
  background: #f5f7fa;
  padding: 4px 12px;
  border-radius: 4px;
}

.job-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.meta-item .label {
  color: #606266;
  font-weight: 500;
}

.meta-item .value {
  color: #303133;
  font-weight: 600;
}

.meta-item.salary .value {
  color: #ff6b6b;
  font-size: 20px;
}

.job-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.job-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 200px;
}

/* 主要内容区域 */
.main-content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 40px;
}

/* 左侧内容 */
.content-left {
  flex: 1;
}

.section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 24px;
  color: #303133;
  margin: 0 0 20px 0;
  padding-bottom: 15px;
  border-bottom: 2px solid #409eff;
}

.section-content {
  line-height: 1.8;
  color: #555;
}

.company-details {
  margin-top: 20px;
  padding: 20px;
  background: #f9fafc;
  border-radius: 8px;
}

.detail-item {
  margin-bottom: 10px;
  display: flex;
}

.detail-item .label {
  min-width: 80px;
  color: #606266;
  font-weight: 500;
}

.detail-item .value {
  color: #303133;
}

/* 右侧边栏 */
.content-right {
  width: 350px;
  flex-shrink: 0;
}

.sidebar-section {
  background: #f9fafc;
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 25px;
}

.sidebar-title {
  font-size: 18px;
  color: #303133;
  margin: 0 0 20px 0;
  padding-bottom: 15px;
  border-bottom: 1px solid #e4e7ed;
}

/* 发布者信息 */
.poster-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.poster-avatar {
  width: 60px;
  height: 60px;
}

.poster-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e4e7ed;
}

.poster-details {
  flex: 1;
}

.poster-name {
  font-weight: 600;
  color: #303133;
  margin: 0 0 5px 0;
}

.poster-role {
  color: #606266;
  margin: 0;
  font-size: 14px;
}

/* 职位摘要 */
.job-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-item .label {
  color: #606266;
}

.summary-item .value {
  color: #303133;
  font-weight: 500;
  text-align: right;
  max-width: 200px;
}

/* 统计数据 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  text-align: center;
}

.stat-item {
  padding: 20px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 5px;
}

.stat-label {
  color: #606266;
  font-size: 14px;
}

/* 错误状态 */
.error-state {
  background: white;
  border-radius: 12px;
  padding: 60px 0;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .content-right {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .job-header {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .company-logo {
    width: 100px;
    height: 100px;
  }
  
  .job-title {
    font-size: 24px;
  }
  
  .job-meta {
    grid-template-columns: 1fr;
  }
  
  .job-actions {
    width: 100%;
  }
  
  .job-detail {
    padding: 25px 20px;
  }
}
</style>

<style>
.formatted-description {
  line-height: 1.8;
  color: #555;
}

.formatted-description strong {
  color: #303133;
  display: inline-block;
  margin-top: 20px;
  margin-bottom: 10px;
}

.formatted-description br {
  margin-bottom: 10px;
}
</style>