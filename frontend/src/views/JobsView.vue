<template>
  <div class="jobs-view">
    <div class="container">
      <!-- 搜索区域 -->
      <div class="search-section">
        <div class="search-header">
          <h1>职位搜索</h1>
          <p>找到适合您的工作机会</p>
        </div>
        
        <div class="search-box">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索职位、公司或地点"
            size="large"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
            <template #append>
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
            </template>
          </el-input>
        </div>
        
        <!-- 筛选条件 -->
        <div class="filters-section">
          <div class="filter-group">
            <span class="filter-label">工作地点：</span>
            <el-select
              v-model="filters.location"
              placeholder="选择地点"
              clearable
              @change="handleFilterChange"
            >
              <el-option label="北京" value="北京" />
              <el-option label="上海" value="上海" />
              <el-option label="深圳" value="深圳" />
              <el-option label="广州" value="广州" />
              <el-option label="杭州" value="杭州" />
              <el-option label="成都" value="成都" />
            </el-select>
          </div>
          
          <div class="filter-group">
            <span class="filter-label">薪资范围：</span>
            <el-select
              v-model="filters.salary"
              placeholder="选择薪资"
              clearable
              @change="handleFilterChange"
            >
              <el-option label="3000-5000元" value="3000-5000元" />
              <el-option label="5000-8000元" value="5000-8000元" />
              <el-option label="8000-12000元" value="8000-12000元" />
              <el-option label="12000-20000元" value="12000-20000元" />
              <el-option label="20000元以上" value="20000元以上" />
            </el-select>
          </div>
          
          <div class="filter-group">
            <span class="filter-label">工作经验：</span>
            <el-select
              v-model="filters.experience"
              placeholder="选择经验"
              clearable
              @change="handleFilterChange"
            >
              <el-option label="应届生" value="应届生" />
              <el-option label="1-3年" value="1-3年" />
              <el-option label="3-5年" value="3-5年" />
              <el-option label="5年以上" value="5年以上" />
            </el-select>
          </div>
        </div>
      </div>
      
      <!-- 职位列表区域 -->
      <div class="jobs-section">
        <div class="section-header">
          <div class="stats">
            <span class="total-count">共找到 {{ total }} 个职位</span>
            <span class="current-page">第 {{ pagination.current }} 页</span>
            <span v-if="sortBy !== 'newest'" class="sort-info">
              <el-icon><Sort /></el-icon>
              当前按 {{ getSortText() }} 排序
            </span>
          </div>
          
          <div class="sort-options">
            <el-select v-model="sortBy" placeholder="排序方式" @change="handleSortChange" class="sort-select">
              <el-option label="最新发布" value="newest" />
              <el-option label="薪资最高" value="salary_high" />
              <el-option label="浏览量最多" value="views" />
              <el-option label="申请量最多" value="applications" />
            </el-select>
          </div>
        </div>
        
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <el-skeleton :rows="5" animated />
        </div>
        
        <!-- 空状态 -->
        <div v-else-if="jobs.length === 0" class="empty-state">
          <el-empty description="暂无相关职位">
            <el-button type="primary" @click="resetFilters">重置筛选条件</el-button>
          </el-empty>
        </div>
        
        <!-- 职位列表 -->
        <div v-else class="jobs-list">
          <div v-for="job in jobs" :key="job._id" class="job-item">
            <div class="job-item-content">
              <!-- 公司Logo和基本信息 -->
              <div class="job-basic-info">
                <div class="company-logo">
                  <img 
                    :src="getCompanyLogo(job.companyLogo)" 
                    :alt="job.companyName"
                    @error="handleImageError"
                  />
                </div>
                <div class="job-details">
                  <h3 class="job-title">{{ job.jobTitle }}</h3>
                  <p class="company-name">{{ job.companyName }}</p>
                  <div class="company-tags">
                    <span class="tag" v-if="job.companyIndustry">{{ job.companyIndustry }}</span>
                    <span class="tag" v-if="job.companySize">{{ job.companySize }}</span>
                    <!-- 根据排序方式显示标签 -->
                    <span class="tag salary-tag" v-if="sortBy === 'salary_high'">
                      <el-icon><Money /></el-icon>
                      {{ job.salary }}
                    </span>
                    <span class="tag view-tag" v-if="sortBy === 'views'">
                      <el-icon><View /></el-icon>
                      {{ job.viewCount || 0 }} 浏览
                    </span>
                    <span class="tag application-tag" v-if="sortBy === 'applications'">
                      <el-icon><DocumentAdd /></el-icon>
                      {{ job.applyCount || 0 }} 申请
                    </span>
                  </div>
                </div>
              </div>
              
              <!-- 薪资和地点 -->
              <div class="job-salary-location">
                <div class="salary">
                  <span class="amount">{{ job.salary }}</span>
                  <span class="type">{{ job.jobType }}</span>
                </div>
                <div class="location">
                  <el-icon><Location /></el-icon>
                  <span>{{ job.location }}</span>
                </div>
              </div>
              
              <!-- 职位要求 -->
              <div class="job-requirements">
                <div class="requirement">
                  <el-icon><Briefcase /></el-icon>
                  <span>{{ job.experience }}</span>
                </div>
                <div class="requirement">
                  <el-icon><School /></el-icon>
                  <span>{{ job.education }}</span>
                </div>
                <div class="requirement" v-if="job.recruitNum !== '若干'">
                  <el-icon><User /></el-icon>
                  <span>招聘 {{ job.recruitNum }} 人</span>
                </div>
                <div class="requirement stats-display" v-if="sortBy !== 'newest'">
                  <el-icon>
                    <Sort v-if="sortBy === 'salary_high'" />
                    <View v-if="sortBy === 'views'" />
                    <DocumentAdd v-if="sortBy === 'applications'" />
                  </el-icon>
                  <span>
                    {{ 
                      sortBy === 'salary_high' ? '薪资：' + job.salary :
                      sortBy === 'views' ? '浏览：' + (job.viewCount || 0) :
                      sortBy === 'applications' ? '申请：' + (job.applyCount || 0) : ''
                    }}
                  </span>
                </div>
              </div>
              
              <!-- 职位描述 -->
              <div class="job-description">
                <p>{{ truncateDescription(job.jobDescription) }}</p>
              </div>
              
              <!-- 职位标签 -->
              <div class="job-tags" v-if="job.bonus">
                <el-tag type="warning" size="small">{{ job.bonus }}</el-tag>
              </div>
              
              <!-- 职位信息 -->
              <div class="job-meta">
                <div class="meta-info">
                  <span class="poster" v-if="job.poster">
                    <el-icon><Avatar /></el-icon>
                    {{ job.poster }}
                  </span>
                  <span class="publish-date">
                    <el-icon><Clock /></el-icon>
                    发布于 {{ formatDate(job.publishDate) }}
                  </span>
                  <span class="views">
                    <el-icon><View /></el-icon>
                    浏览 {{ job.viewCount || 0 }}
                  </span>
                  <span class="applications">
                    <el-icon><DocumentAdd /></el-icon>
                    申请 {{ job.applyCount || 0 }}
                  </span>
                </div>
                <span class="source" v-if="job.source">{{ job.source }}</span>
              </div>
            </div>
            
            <!-- 操作按钮 -->
            <div class="job-actions">
              <el-button type="primary" @click="viewJobDetail(job._id)">
                查看详情
              </el-button>
              <el-button 
                type="success" 
                @click="applyJob(job)"
                v-if="userStore.user?.role === 'job_seeker'"
                :loading="applyingJobId === job._id"
                :disabled="isJobApplied(job._id)"
              >
                {{ getApplyButtonText(job._id) }}
              </el-button>
            </div>
          </div>
        </div>
        
        <!-- 分页 -->
        <div class="pagination-section" v-if="total > 0">
          <el-pagination
            v-model:current-page="pagination.current"
            v-model:page-size="pagination.size"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Search, Location, Briefcase, School, 
  User, Avatar, Clock, View, DocumentAdd,
  Sort, Money
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/user'
import { jobAPI } from '@/api/job'
import type { Job } from '@/api/job'
import api from '@/api/index'

const router = useRouter()
const userStore = useUserStore()

const jobs = ref<Job[]>([])
const loading = ref(false)
const total = ref(0)
const searchKeyword = ref('')
const sortBy = ref('newest')
const applyingJobId = ref<string | null>(null)

const filters = reactive({
  location: '',
  salary: '',
  experience: ''
})

const pagination = reactive({
  current: 1,
  size: 10
})

// 存储每个职位的申请状态
const jobApplicationStatus = ref<Record<string, boolean>>({})

// 监听用户状态变化，清除申请状态
watch(() => userStore.isAuthenticated, (isAuthenticated) => {
  if (!isAuthenticated) {
    jobApplicationStatus.value = {}
  }
})

// 监听用户变化，重新检查申请状态
watch(() => userStore.user?._id, (newUserId, oldUserId) => {
  if (newUserId && newUserId !== oldUserId) {
    // 用户切换了账号，清除之前的申请状态
    jobApplicationStatus.value = {}
    // 如果有职位数据，重新检查申请状态
    if (jobs.value.length > 0) {
      checkJobApplicationStatus()
    }
  }
})

onMounted(() => {
  fetchJobs()
})

const fetchJobs = async () => {
  try {
    loading.value = true
    
    const params = {
      page: pagination.current,
      limit: pagination.size,
      search: searchKeyword.value,
      sortBy: sortBy.value,  // 添加排序参数
      ...filters
    }
    
    console.log('获取职位列表参数:', params)
    
    const response = await jobAPI.getJobs(params)
    
    if (response.success) {
      jobs.value = response.jobs
      total.value = response.total
      
      // 记录查询日志
      console.log(`获取到 ${response.jobs.length} 个职位，排序方式: ${response.sortBy || 'newest'}`)
      
      // 根据排序方式显示调试信息
      if (response.sortBy === 'salary_high' && jobs.value.length > 0) {
        console.log('薪资排序调试 - 前3个职位的薪资信息:')
        jobs.value.slice(0, 3).forEach((job, index) => {
          console.log(`${index + 1}. ${job.jobTitle} - 薪资: ${job.salary}`)
        })
      } else if (response.sortBy === 'views' && jobs.value.length > 0) {
        console.log('浏览量排序调试 - 前3个职位的浏览量信息:')
        jobs.value.slice(0, 3).forEach((job, index) => {
          console.log(`${index + 1}. ${job.jobTitle} - 浏览量: ${job.viewCount}`)
        })
      } else if (response.sortBy === 'applications' && jobs.value.length > 0) {
        console.log('申请量排序调试 - 前3个职位的申请量信息:')
        jobs.value.slice(0, 3).forEach((job, index) => {
          console.log(`${index + 1}. ${job.jobTitle} - 申请量: ${job.applyCount}`)
        })
      }
      
      // 获取完成后检查每个职位的申请状态
      if (userStore.isAuthenticated && userStore.user?.role === 'job_seeker') {
        await checkJobApplicationStatus()
      }
    }
  } catch (error: any) {
    console.error('获取职位列表失败:', error)
    ElMessage.error(error.message || '获取职位列表失败')
  } finally {
    loading.value = false
  }
}

const params = {
  page: pagination.current,
  limit: pagination.size,
  search: searchKeyword.value,
  sortBy: sortBy.value,  // 这里传递排序参数
  ...filters
}

// 获取排序方式的中文显示
const getSortText = () => {
  const sortMap: Record<string, string> = {
    'newest': '最新发布',
    'salary_high': '薪资最高',
    'views': '浏览量最多',
    'applications': '申请量最多'
  }
  return sortMap[sortBy.value] || '默认排序'
}

// 检查职位申请状态
const checkJobApplicationStatus = async () => {
  try {
    const jobIds = jobs.value.map(job => job._id)
    
    // 批量检查申请状态
    for (const jobId of jobIds) {
      try {
        const response = await jobAPI.getApplicationStatus(jobId)
        if (response.success) {
          jobApplicationStatus.value[jobId] = response.hasApplied
        }
      } catch (error) {
        console.error(`检查职位 ${jobId} 申请状态失败:`, error)
        jobApplicationStatus.value[jobId] = false
      }
    }
  } catch (error) {
    console.error('批量检查申请状态失败:', error)
  }
}

// 检查单个职位申请状态
const checkSingleJobApplicationStatus = async (jobId: string) => {
  try {
    const response = await jobAPI.getApplicationStatus(jobId)
    if (response.success) {
      jobApplicationStatus.value[jobId] = response.hasApplied
    }
  } catch (error) {
    console.error(`检查职位 ${jobId} 申请状态失败:`, error)
    jobApplicationStatus.value[jobId] = false
  }
}

const isJobApplied = (jobId: string) => {
  return jobApplicationStatus.value[jobId] || false
}

const getApplyButtonText = (jobId: string) => {
  return isJobApplied(jobId) ? '已申请' : '立即申请'
}

const handleSearch = () => {
  pagination.current = 1
  fetchJobs()
}

const handleFilterChange = () => {
  pagination.current = 1
  fetchJobs()
}

const handleSortChange = () => {
  pagination.current = 1
  fetchJobs()
}

const handlePageChange = (page: number) => {
  pagination.current = page
  fetchJobs()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.current = 1
  fetchJobs()
}

const resetFilters = () => {
  searchKeyword.value = ''
  filters.location = ''
  filters.salary = ''
  filters.experience = ''
  sortBy.value = 'newest'
  pagination.current = 1
  fetchJobs()
}

const viewJobDetail = (id: string) => {
  router.push(`/jobs/${id}`)
}

const applyJob = async (job: Job) => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录后再申请职位')
    router.push('/login')
    return
  }

  if (userStore.user?.role !== 'job_seeker') {
    ElMessage.warning('只有求职者可以申请职位')
    return
  }

  if (isJobApplied(job._id)) {
    ElMessage.info('您已经申请过这个职位了')
    return
  }

  try {
    applyingJobId.value = job._id
    
    const result = await ElMessageBox.confirm(
      `确定要申请 "${job.jobTitle}" 这个职位吗？`,
      '申请确认',
      {
        confirmButtonText: '确定申请',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (result) {
      console.log('开始申请职位，用户ID:', userStore.user?._id)
      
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
      
      console.log('发送申请请求:', { 
        jobId: job._id, 
        resumeUrl,
        coverLetter: '我对这个职位非常感兴趣，希望有机会加入贵公司。'
      })
      
      const response = await jobAPI.applyJob(job._id, {
        coverLetter: '我对这个职位非常感兴趣，希望有机会加入贵公司。',
        resumeUrl: resumeUrl
      })
      
      console.log('申请响应:', response)
      
      if (response.success) {
        // 更新申请状态
        jobApplicationStatus.value[job._id] = true
        
        // 更新UI显示
        job.applyCount = (job.applyCount || 0) + 1
        
        ElMessage.success('职位申请成功！')
        
        // 如果当前是按申请量排序，需要刷新列表以重新排序
        if (sortBy.value === 'applications') {
          fetchJobs()
        }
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
    applyingJobId.value = null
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

const truncateDescription = (description: string) => {
  if (!description) return '暂无职位描述'
  const cleanDesc = description.replace(/技能要求:|任职要求:/g, '').trim()
  return cleanDesc.length > 100 ? cleanDesc.substring(0, 100) + '...' : cleanDesc
}

const formatDate = (dateString: string) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.jobs-view {
  min-height: 100vh;
  padding: 40px 0;
  background: #f5f7fa;
}

/* 搜索区域 */
.search-section {
  background: white;
  border-radius: 12px;
  padding: 40px;
  margin-bottom: 30px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.search-header {
  text-align: center;
  margin-bottom: 30px;
}

.search-header h1 {
  font-size: 32px;
  color: #303133;
  margin-bottom: 10px;
}

.search-header p {
  color: #606266;
  font-size: 16px;
}

.search-box {
  max-width: 800px;
  margin: 0 auto 30px;
}

.filters-section {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  align-items: center;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label {
  color: #606266;
  font-weight: 500;
}

/* 职位列表区域 */
.jobs-section {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
}

.stats {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.total-count {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.current-page {
  color: #606266;
  font-size: 14px;
}

.sort-info {
  background-color: #e6f7ff;
  color: #1890ff;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid #91d5ff;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.sort-select {
  min-width: 150px;
}

/* 职位列表 */
.jobs-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.job-item {
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s;
}

.job-item:hover {
  border-color: #409eff;
  box-shadow: 0 4px 20px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

.job-item-content {
  padding: 25px;
}

.job-basic-info {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  align-items: flex-start;
}

.company-logo {
  width: 70px;
  height: 70px;
  flex-shrink: 0;
}

.company-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 5px;
  background: white;
}

.job-details {
  flex: 1;
}

.job-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.company-name {
  color: #409eff;
  font-weight: 500;
  margin: 0 0 12px 0;
}

.company-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tag {
  padding: 4px 12px;
  background: #f0f2f5;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.salary-tag {
  background-color: #f0f9ff;
  color: #1890ff;
  border: 1px solid #91d5ff;
}

.view-tag {
  background-color: #fff7e6;
  color: #fa8c16;
  border: 1px solid #ffd591;
}

.application-tag {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.job-salary-location {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px 0;
  border-top: 1px solid #f0f2f5;
  border-bottom: 1px solid #f0f2f5;
}

.salary {
  display: flex;
  align-items: center;
  gap: 10px;
}

.salary .amount {
  font-size: 24px;
  font-weight: bold;
  color: #ff6b6b;
}

.salary .type {
  padding: 4px 8px;
  background: #e8f4ff;
  color: #409eff;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.location {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #606266;
}

.job-requirements {
  display: flex;
  gap: 30px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.requirement {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #606266;
  font-size: 14px;
}

.stats-display {
  padding: 6px 12px;
  background: #f6f6f6;
  border-radius: 6px;
  font-weight: 500;
}

.job-description {
  color: #555;
  line-height: 1.6;
  margin-bottom: 15px;
  min-height: 24px;
}

.job-tags {
  margin-bottom: 15px;
}

.job-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-top: 1px solid #f0f2f5;
}

.meta-info {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.meta-info span {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 13px;
}

.source {
  padding: 4px 12px;
  background: #f0f9ff;
  color: #409eff;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.job-actions {
  padding: 20px 25px;
  background: #f9fafc;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

/* 加载状态 */
.loading-state {
  padding: 40px 0;
}

/* 空状态 */
.empty-state {
  padding: 60px 0;
  text-align: center;
}

/* 分页 */
.pagination-section {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-section {
    padding: 25px 20px;
  }
  
  .jobs-section {
    padding: 20px 15px;
  }
  
  .section-header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
  
  .job-basic-info {
    flex-direction: column;
  }
  
  .company-logo {
    width: 60px;
    height: 60px;
  }
  
  .job-salary-location {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .job-requirements {
    gap: 15px;
  }
  
  .meta-info {
    gap: 10px;
  }
  
  .job-actions {
    flex-direction: column;
  }
  
  .job-actions .el-button {
    width: 100%;
  }
  
  .stats {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .sort-info {
    align-self: flex-start;
  }
}
</style>