<template>
  <div class="my-applications-view">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1>我的申请</h1>
        <p>查看和管理您提交的所有职位申请</p>
      </div>

      <!-- 调试模式开关（仅开发环境显示） -->
      <div v-if="showDebug" class="debug-controls">
        <el-switch
          v-model="debugMode"
          active-text="调试模式"
          inactive-text="正常模式"
          @change="toggleDebugMode"
        />
        <el-button v-if="debugMode" size="small" @click="testApi" style="margin-left: 20px;">
          <el-icon><Connection /></el-icon>
          测试API
        </el-button>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>

      <!-- 主要内容 -->
      <div v-else class="main-content">
        <!-- 统计卡片 -->
        <div class="stats-cards">
          <el-card class="stat-card stat-card-total" shadow="hover">
            <div class="stat-content">
              <el-icon class="stat-icon"><Document /></el-icon>
              <div class="stat-info">
                <div class="stat-value">{{ stats.total || 0 }}</div>
                <div class="stat-label">总申请数</div>
              </div>
            </div>
          </el-card>

          <el-card class="stat-card stat-card-pending" shadow="hover">
            <div class="stat-content">
              <el-icon class="stat-icon"><Clock /></el-icon>
              <div class="stat-info">
                <div class="stat-value">{{ stats.pending || 0 }}</div>
                <div class="stat-label">待处理</div>
              </div>
            </div>
          </el-card>

          <el-card class="stat-card stat-card-reviewing" shadow="hover">
            <div class="stat-content">
              <el-icon class="stat-icon"><Search /></el-icon>
              <div class="stat-info">
                <div class="stat-value">{{ stats.reviewing || 0 }}</div>
                <div class="stat-label">审核中</div>
              </div>
            </div>
          </el-card>

          <el-card class="stat-card stat-card-accepted" shadow="hover">
            <div class="stat-content">
              <el-icon class="stat-icon"><CircleCheck /></el-icon>
              <div class="stat-info">
                <div class="stat-value">{{ stats.accepted || 0 }}</div>
                <div class="stat-label">已通过</div>
              </div>
            </div>
          </el-card>

          <el-card class="stat-card stat-card-rejected" shadow="hover">
            <div class="stat-content">
              <el-icon class="stat-icon"><CircleClose /></el-icon>
              <div class="stat-info">
                <div class="stat-value">{{ stats.rejected || 0 }}</div>
                <div class="stat-label">已拒绝</div>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 搜索和筛选区域 -->
        <el-card class="filter-card" shadow="never">
          <div class="filter-content">
            <div class="filter-left">
              <el-select
                v-model="filterStatus"
                placeholder="申请状态"
                clearable
                style="width: 150px; margin-right: 15px;"
                @change="handleFilterChange"
              >
                <el-option label="所有状态" value="" />
                <el-option label="待处理" value="pending" />
                <el-option label="审核中" value="reviewing" />
                <el-option label="已通过" value="accepted" />
                <el-option label="已拒绝" value="rejected" />
              </el-select>

              <el-input
                v-model="searchKeyword"
                placeholder="搜索职位或公司"
                clearable
                style="width: 250px; margin-right: 15px;"
                @keyup.enter="handleSearch"
                @clear="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>

              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>

              <el-button @click="resetFilters">
                <el-icon><Refresh /></el-icon>
                重置
              </el-button>
            </div>

            <div class="filter-right">
              <el-button v-if="debugMode" type="warning" @click="simulateTestData" style="margin-right: 10px;">
                <el-icon><DataLine /></el-icon>
                模拟数据
              </el-button>
              <el-button type="success" @click="refreshData">
                <el-icon><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </div>
        </el-card>

        <!-- 调试信息（仅在调试模式下显示） -->
        <div v-if="debugMode && apiResponse" class="debug-info">
          <el-alert
            title="调试信息"
            type="info"
            :closable="false"
            show-icon
          >
            <div class="debug-content">
              <p><strong>API响应结构：</strong></p>
              <pre>{{ apiResponseStructure }}</pre>
              <p><strong>解析到的申请数量：</strong> {{ applications.length }}</p>
              <p><strong>分页信息：</strong></p>
              <pre>{{ JSON.stringify(pagination, null, 2) }}</pre>
              <el-button size="small" @click="copyDebugInfo" style="margin-top: 10px;">
                <el-icon><CopyDocument /></el-icon>
                复制调试信息
              </el-button>
            </div>
          </el-alert>
        </div>

        <!-- 申请列表 -->
        <el-card v-if="applications.length > 0" class="applications-card" shadow="never">
          <template #header>
            <div class="card-header">
              <h3>申请记录</h3>
              <span class="total-count">共 {{ pagination.totalItems }} 条记录</span>
            </div>
          </template>

          <div class="applications-list">
            <div 
              v-for="application in applications" 
              :key="application._id" 
              class="application-item"
              :class="getStatusClass(application.status)"
            >
              <div class="application-content">
                <!-- 公司logo和基本信息 -->
                <div class="company-info">
                  <div class="company-logo" @click="viewJobDetail(application.jobId)">
                    <img 
                      v-if="application.companyLogo" 
                      :src="getFullUrl(application.companyLogo)" 
                      :alt="application.companyName"
                    />
                    <el-icon v-else class="logo-placeholder"><OfficeBuilding /></el-icon>
                  </div>
                  <div class="company-details">
                    <h4 class="job-title" @click="viewJobDetail(application.jobId)">
                      {{ application.jobTitle || '未知职位' }}
                    </h4>
                    <div class="company-meta">
                      <span class="company-name">{{ application.companyName || '未知公司' }}</span>
                      <el-divider direction="vertical" />
                      <span class="job-salary">{{ application.salary || '面议' }}</span>
                      <el-divider direction="vertical" />
                      <span class="job-location">{{ application.location || '未知地点' }}</span>
                    </div>
                    <div class="application-meta">
                      <span class="applied-date">
                        <el-icon><Calendar /></el-icon>
                        申请时间：{{ formatDate(application.appliedAt) }}
                      </span>
                      <el-divider direction="vertical" />
                      <span class="cover-letter" :title="application.coverLetter">
                        <el-icon><Document /></el-icon>
                        求职信：{{ application.coverLetter?.substring(0, 50) || '无' }}{{ application.coverLetter?.length > 50 ? '...' : '' }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 申请状态和操作 -->
                <div class="application-actions">
                  <div class="status-section">
                    <el-tag 
                      :type="getStatusTagType(application.status)"
                      size="large"
                      class="status-tag"
                    >
                      <el-icon :size="16" style="margin-right: 5px;">
                        <component :is="getStatusIcon(application.status)" />
                      </el-icon>
                      {{ getStatusLabel(application.status) }}
                    </el-tag>
                    
                    <div v-if="application.reviewedAt" class="reviewed-date">
                      <el-icon><Clock /></el-icon>
                      处理时间：{{ formatDate(application.reviewedAt) }}
                    </div>
                  </div>

                  <div class="action-buttons">
                    <el-button 
                      type="primary" 
                      size="small" 
                      plain
                      @click="viewJobDetail(application.jobId)"
                      :disabled="!application.jobId"
                    >
                      <el-icon><View /></el-icon>
                      查看职位
                    </el-button>

                    <el-button 
                      v-if="application.status === 'pending'"
                      type="danger" 
                      size="small" 
                      plain
                      @click="confirmCancel(application._id, application.jobTitle)"
                      :loading="cancellingId === application._id"
                    >
                      <el-icon><Delete /></el-icon>
                      取消申请
                    </el-button>

                    <el-button 
                      type="info" 
                      size="small" 
                      plain
                      @click="viewResume(application.resumeUrl)"
                      :disabled="!application.resumeUrl"
                    >
                      <el-icon><Document /></el-icon>
                      查看简历
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="pagination.currentPage"
              v-model:page-size="pagination.itemsPerPage"
              :page-sizes="[10, 20, 30, 50]"
              :total="pagination.totalItems"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>

        <!-- 空状态 -->
        <div v-else-if="!loading" class="empty-state">
          <el-card class="empty-card" shadow="never">
            <div class="empty-content">
              <el-icon class="empty-icon"><DocumentDelete /></el-icon>
              <h3>暂无申请记录</h3>
              <p>您还没有申请任何职位，去浏览热门职位吧！</p>
              <div class="empty-actions">
                <el-button type="primary" @click="goToJobs">
                  <el-icon><Search /></el-icon>
                  浏览职位
                </el-button>
                <el-button v-if="debugMode" @click="simulateTestData" plain style="margin-left: 10px;">
                  <el-icon><DataLine /></el-icon>
                  添加模拟数据
                </el-button>
              </div>
            </div>
          </el-card>

          <!-- 如果启用了调试模式，显示API返回的原始数据 -->
          <div v-if="debugMode && apiResponse" class="raw-response">
            <el-collapse>
              <el-collapse-item title="查看原始API响应数据">
                <div class="raw-data">
                  <h4>API响应结构：</h4>
                  <p><strong>响应字段：</strong> {{ Object.keys(apiResponse).join(', ') }}</p>
                  <p v-if="apiResponse.applications"><strong>applications字段类型：</strong> {{ Array.isArray(apiResponse.applications) ? '数组' : typeof apiResponse.applications }} (长度: {{ Array.isArray(apiResponse.applications) ? apiResponse.applications.length : 'N/A' }})</p>
                  <p v-if="apiResponse.data"><strong>data字段类型：</strong> {{ Array.isArray(apiResponse.data) ? '数组' : typeof apiResponse.data }} (长度: {{ Array.isArray(apiResponse.data) ? apiResponse.data.length : 'N/A' }})</p>
                  <p><strong>状态：</strong> {{ apiResponse.success ? '成功' : '失败' }}</p>
                  <p><strong>消息：</strong> {{ apiResponse.message || '无消息' }}</p>
                  <h4>完整响应：</h4>
                  <pre>{{ JSON.stringify(apiResponse, null, 2) }}</pre>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Clock,
  Search,
  CircleCheck,
  CircleClose,
  Calendar,
  View,
  Delete,
  Refresh,
  DocumentDelete,
  OfficeBuilding,
  Connection,
  DataLine,
  CopyDocument
} from '@element-plus/icons-vue'
import {
  getMyApplications,
  cancelApplication,
  getApplicationStats,
  applicationStatusMap
} from '@/api/index'

const router = useRouter()

// 数据状态
const loading = ref(true)
const cancellingId = ref<string | null>(null)
const debugMode = ref(false)
const apiResponse = ref<any>(null)

// 调试模式控制
const showDebug = import.meta.env.MODE === 'development'

// 筛选条件
const filterStatus = ref('')
const searchKeyword = ref('')

// 统计信息
const stats = reactive({
  total: 0,
  pending: 0,
  reviewing: 0,
  accepted: 0,
  rejected: 0
})

// 申请列表
const applications = ref<any[]>([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  itemsPerPage: 10
})

// 计算API响应结构信息
const apiResponseStructure = computed(() => {
  if (!apiResponse.value) return '无API响应数据'
  
  const structure = {}
  Object.keys(apiResponse.value).forEach(key => {
    const value = apiResponse.value[key]
    structure[key] = {
      type: typeof value,
      isArray: Array.isArray(value),
      length: Array.isArray(value) ? value.length : 'N/A',
      sampleValue: Array.isArray(value) && value.length > 0 ? '数组元素示例' : (typeof value === 'object' ? '对象' : value)
    }
  })
  return JSON.stringify(structure, null, 2)
})

// 初始化数据
onMounted(async () => {
  try {
    await Promise.all([loadStats(), loadApplications()])
  } catch (error) {
    console.error('初始化数据失败:', error)
    ElMessage.error('初始化数据失败，请刷新页面重试')
  } finally {
    loading.value = false
  }
})

// 加载统计信息
const loadStats = async () => {
  try {
    const response = await getApplicationStats()
    if (response.success) {
      Object.assign(stats, response.stats)
    } else {
      console.warn('获取统计信息API返回失败:', response.message)
    }
  } catch (error: any) {
    console.error('加载统计信息失败:', error)
    // 不显示错误消息，避免干扰用户
  }
}

// 加载申请列表 - 增强版，支持多种数据结构
const loadApplications = async () => {
  try {
    loading.value = true
    
    const params = {
      page: pagination.currentPage,
      limit: pagination.itemsPerPage,
      status: filterStatus.value,
      keyword: searchKeyword.value.trim()
    }

    console.log('📥 请求我的申请列表，参数:', params)
    const response = await getMyApplications(params)
    
    // 保存原始API响应用于调试
    apiResponse.value = response
    console.log('📄 API返回数据:', response)

    if (response.success) {
      // 尝试从不同字段解析申请数据
      let apps = []
      
      // 1. 首先尝试 applications 字段
      if (response.applications && Array.isArray(response.applications)) {
        apps = response.applications
        console.log('✅ 从 applications 字段获取到数据，数量:', apps.length)
      }
      // 2. 尝试 data 字段
      else if (response.data && Array.isArray(response.data)) {
        apps = response.data
        console.log('✅ 从 data 字段获取到数据，数量:', apps.length)
      }
      // 3. 尝试直接使用响应（如果响应本身就是数组）
      else if (Array.isArray(response)) {
        apps = response
        console.log('✅ 响应本身就是数组，数量:', apps.length)
      }
      // 4. 如果都不行，尝试其他可能的字段
      else {
        // 检查响应中是否有类似数组的字段
        const possibleArrayFields = Object.keys(response).filter(key => 
          Array.isArray(response[key]) && 
          !['pagination', 'meta'].includes(key)
        )
        
        if (possibleArrayFields.length > 0) {
          apps = response[possibleArrayFields[0]]
          console.log(`✅ 从 ${possibleArrayFields[0]} 字段获取到数据，数量:`, apps.length)
        } else {
          console.warn('⚠️ 无法找到申请数据数组，响应结构:', Object.keys(response))
        }
      }

      // 确保数据格式正确
      applications.value = apps.map((app: any) => {
        // 如果是嵌套结构，提取所需字段
        let applicationData = app
        
        // 如果包含jobId字段且是对象，提取职位信息
        if (app.jobId && typeof app.jobId === 'object') {
          applicationData = {
            ...app,
            jobTitle: app.jobId.jobTitle || app.jobTitle || '',
            companyName: app.jobId.companyName || app.companyName || '',
            companyLogo: app.jobId.companyLogo || app.companyLogo || '',
            salary: app.jobId.salary || app.salary || '',
            location: app.jobId.location || app.location || '',
            // 确保jobId是字符串
            jobId: app.jobId._id || app.jobId
          }
        }

        return {
          _id: applicationData._id || '',
          jobId: applicationData.jobId || '',
          userId: applicationData.userId || '',
          resumeUrl: applicationData.resumeUrl || '',
          coverLetter: applicationData.coverLetter || '',
          status: applicationData.status || 'pending',
          appliedAt: applicationData.appliedAt || new Date().toISOString(),
          reviewedAt: applicationData.reviewedAt,
          jobTitle: applicationData.jobTitle || '',
          companyName: applicationData.companyName || '',
          companyLogo: applicationData.companyLogo || '',
          salary: applicationData.salary || '',
          location: applicationData.location || ''
        }
      })

      console.log('📋 处理后的申请列表:', applications.value)

      // 更新分页信息
      if (response.pagination) {
        Object.assign(pagination, response.pagination)
      } else if (response.meta) {
        // 尝试从meta字段获取分页信息
        pagination.currentPage = response.meta.currentPage || response.meta.page || 1
        pagination.totalPages = response.meta.totalPages || response.meta.pages || 1
        pagination.totalItems = response.meta.totalItems || response.meta.total || 0
        pagination.itemsPerPage = response.meta.itemsPerPage || response.meta.limit || 10
      }

    } else {
      console.warn('API返回失败:', response.message)
      // 如果是空数据，显示空状态而不是错误
      if (response.message?.includes('没有申请记录') || response.message?.includes('暂无数据')) {
        applications.value = []
      } else {
        ElMessage.warning(response.message || '加载申请列表失败')
      }
    }
  } catch (error: any) {
    console.error('加载申请列表失败:', error)
    
    // 根据错误类型显示不同消息
    if (error.response?.status === 404) {
      ElMessage.warning('申请API接口不存在，请联系管理员')
    } else if (error.response?.status === 401) {
      ElMessage.warning('登录已过期，请重新登录')
      router.push('/login')
    } else {
      ElMessage.error(error.message || '加载申请列表失败')
    }
    
    applications.value = []
  } finally {
    loading.value = false
  }
}

// 刷新数据
const refreshData = async () => {
  await Promise.all([loadStats(), loadApplications()])
  ElMessage.success('数据已刷新')
}

// 测试API连接
const testApi = async () => {
  try {
    console.log('🧪 测试API连接...')
    const response = await getApplicationStats()
    console.log('📡 API测试结果:', response)
    ElMessage.success('API连接正常')
  } catch (error) {
    console.error('API测试失败:', error)
    ElMessage.error('API连接失败，请检查网络或服务器')
  }
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadApplications()
}

// 处理筛选变化
const handleFilterChange = () => {
  pagination.currentPage = 1
  loadApplications()
}

// 重置筛选条件
const resetFilters = () => {
  filterStatus.value = ''
  searchKeyword.value = ''
  pagination.currentPage = 1
  loadApplications()
}

// 分页大小变化
const handleSizeChange = (newSize: number) => {
  pagination.itemsPerPage = newSize
  pagination.currentPage = 1
  loadApplications()
}

// 当前页变化
const handleCurrentChange = (newPage: number) => {
  pagination.currentPage = newPage
  loadApplications()
}

// 获取完整URL
const getFullUrl = (url: string) => {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return `http://localhost:3000${url.startsWith('/') ? url : '/' + url}`
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '未知时间'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return dateString
  }
}

// 状态相关函数
const getStatusLabel = (status: string) => {
  return applicationStatusMap[status]?.label || status || '未知状态'
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    reviewing: 'primary',
    accepted: 'success',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusIcon = (status: string) => {
  return applicationStatusMap[status]?.icon || 'QuestionFilled'
}

const getStatusClass = (status: string) => {
  return `status-${status}`
}

// 查看职位详情
const viewJobDetail = (jobId: string) => {
  if (!jobId) {
    ElMessage.warning('职位ID无效')
    return
  }
  router.push(`/jobs/${jobId}`)
}

// 查看简历
const viewResume = (resumeUrl: string) => {
  if (!resumeUrl) {
    ElMessage.warning('简历URL无效')
    return
  }
  const fullUrl = getFullUrl(resumeUrl)
  window.open(fullUrl, '_blank')
}

// 确认取消申请
const confirmCancel = (applicationId: string, jobTitle: string) => {
  if (!applicationId) {
    ElMessage.warning('申请ID无效')
    return
  }
  
  ElMessageBox.confirm(
    `确定要取消对"${jobTitle || '该职位'}"的申请吗？`,
    '取消申请',
    {
      confirmButtonText: '确定取消',
      cancelButtonText: '再想想',
      type: 'warning',
      confirmButtonClass: 'el-button--danger'
    }
  ).then(async () => {
    await cancelApplicationHandler(applicationId)
  }).catch(() => {
    // 用户取消操作
  })
}

// 取消申请处理
const cancelApplicationHandler = async (applicationId: string) => {
  try {
    cancellingId.value = applicationId
    const response = await cancelApplication(applicationId)
    
    if (response.success) {
      ElMessage.success('申请已取消')
      // 重新加载数据
      await Promise.all([loadStats(), loadApplications()])
    } else {
      ElMessage.error(response.message || '取消申请失败')
    }
  } catch (error: any) {
    console.error('取消申请失败:', error)
    ElMessage.error(error.message || '取消申请失败')
  } finally {
    cancellingId.value = null
  }
}

// 跳转到职位列表
const goToJobs = () => {
  router.push('/jobs')
}

// 模拟测试数据（调试用）
const simulateTestData = () => {
  const testApplications = [
    {
      _id: 'test_1',
      jobId: 'job_1',
      jobTitle: '前端开发工程师',
      companyName: '腾讯科技',
      companyLogo: '/uploads/logos/tencent.png',
      salary: '25-40k·16薪',
      location: '深圳',
      resumeUrl: '/uploads/resumes/sample.pdf',
      coverLetter: '我对贵公司的前端开发岗位非常感兴趣，有多年的Vue.js和React开发经验。',
      status: 'pending',
      appliedAt: '2024-01-15T10:30:00Z',
      reviewedAt: null
    },
    {
      _id: 'test_2',
      jobId: 'job_2',
      jobTitle: '后端开发工程师',
      companyName: '阿里巴巴',
      companyLogo: '/uploads/logos/alibaba.png',
      salary: '30-50k·15薪',
      location: '杭州',
      resumeUrl: '/uploads/resumes/sample.pdf',
      coverLetter: '拥有5年Java和Spring Boot开发经验，熟悉微服务架构。',
      status: 'reviewing',
      appliedAt: '2024-01-10T14:20:00Z',
      reviewedAt: '2024-01-12T09:15:00Z'
    },
    {
      _id: 'test_3',
      jobId: 'job_3',
      jobTitle: 'UI设计师',
      companyName: '字节跳动',
      companyLogo: '/uploads/logos/bytedance.png',
      salary: '20-35k·14薪',
      location: '北京',
      resumeUrl: '/uploads/resumes/sample.pdf',
      coverLetter: '擅长移动端UI设计和用户体验优化，有多个成功项目经验。',
      status: 'accepted',
      appliedAt: '2024-01-05T09:00:00Z',
      reviewedAt: '2024-01-08T16:30:00Z'
    }
  ]

  applications.value = testApplications
  pagination.totalItems = testApplications.length
  stats.total = testApplications.length
  stats.pending = testApplications.filter(app => app.status === 'pending').length
  stats.reviewing = testApplications.filter(app => app.status === 'reviewing').length
  stats.accepted = testApplications.filter(app => app.status === 'accepted').length
  
  ElMessage.success('已加载模拟数据')
}

// 切换调试模式
const toggleDebugMode = (value: boolean) => {
  debugMode.value = value
  if (value) {
    console.log('🔧 调试模式已启用')
  }
}

// 复制调试信息
const copyDebugInfo = () => {
  const info = {
    时间: new Date().toISOString(),
    页面: 'MyApplicationsView',
    调试模式: debugMode.value,
    API响应: apiResponse.value,
    申请数量: applications.value.length,
    分页信息: pagination,
    统计信息: stats
  }
  
  navigator.clipboard.writeText(JSON.stringify(info, null, 2))
    .then(() => ElMessage.success('调试信息已复制到剪贴板'))
    .catch(() => ElMessage.error('复制失败'))
}
</script>

<style scoped>
.my-applications-view {
  min-height: calc(100vh - 80px);
  padding: 30px 0;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.page-header h1 {
  font-size: 32px;
  color: #303133;
  margin-bottom: 10px;
  font-weight: 600;
}

.page-header p {
  color: #606266;
  font-size: 16px;
  margin: 0;
}

.debug-controls {
  margin-bottom: 20px;
  padding: 15px;
  background: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #b3e0ff;
}

.loading-container {
  padding: 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  border-radius: 12px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
}

.stat-card .stat-content {
  display: flex;
  align-items: center;
  padding: 15px;
}

.stat-card .stat-icon {
  font-size: 36px;
  margin-right: 15px;
  border-radius: 50%;
  padding: 10px;
  color: white;
}

.stat-card .stat-info {
  flex: 1;
}

.stat-card .stat-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 5px;
}

.stat-card .stat-label {
  font-size: 14px;
  color: #606266;
}

.stat-card-total .stat-icon {
  background: linear-gradient(135deg, #409eff 0%, #337ecc 100%);
}

.stat-card-total .stat-value {
  color: #409eff;
}

.stat-card-pending .stat-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #cf9236 100%);
}

.stat-card-pending .stat-value {
  color: #e6a23c;
}

.stat-card-reviewing .stat-icon {
  background: linear-gradient(135deg, #409eff 0%, #337ecc 100%);
}

.stat-card-reviewing .stat-value {
  color: #409eff;
}

.stat-card-accepted .stat-icon {
  background: linear-gradient(135deg, #67c23a 0%, #529b2c 100%);
}

.stat-card-accepted .stat-value {
  color: #67c23a;
}

.stat-card-rejected .stat-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #d95454 100%);
}

.stat-card-rejected .stat-value {
  color: #f56c6c;
}

.filter-card {
  margin-bottom: 30px;
  border-radius: 12px;
}

.filter-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.debug-info {
  margin-bottom: 20px;
}

.debug-info pre {
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
  overflow: auto;
  max-height: 200px;
}

.applications-card {
  border-radius: 12px;
  margin-bottom: 30px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #303133;
  font-weight: 600;
}

.card-header .total-count {
  color: #606266;
  font-size: 14px;
}

.applications-list .application-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  margin-bottom: 15px;
  padding: 20px;
  transition: all 0.3s ease;
}

.applications-list .application-item:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.1);
  transform: translateY(-2px);
}

.status-pending {
  border-left: 4px solid #e6a23c !important;
}

.status-reviewing {
  border-left: 4px solid #409eff !important;
}

.status-accepted {
  border-left: 4px solid #67c23a !important;
}

.status-rejected {
  border-left: 4px solid #f56c6c !important;
}

.application-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.company-info {
  display: flex;
  gap: 15px;
  flex: 1;
}

.company-logo {
  flex-shrink: 0;
  width: 70px;
  height: 70px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.company-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.logo-placeholder {
  font-size: 36px;
  color: #c0c4cc;
}

.company-details {
  flex: 1;
}

.job-title {
  font-size: 18px;
  color: #303133;
  margin: 0 0 8px 0;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.3s;
}

.job-title:hover {
  color: #409eff;
}

.company-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 14px;
}

.company-name {
  color: #409eff;
  font-weight: 500;
}

.job-salary {
  color: #f56c6c;
  font-weight: 600;
}

.job-location {
  color: #606266;
}

.application-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  color: #909399;
}

.applied-date,
.cover-letter {
  display: flex;
  align-items: center;
  gap: 4px;
}

.application-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 15px;
}

.status-section {
  text-align: right;
}

.status-tag {
  font-weight: 600;
  padding: 8px 16px;
  border-radius: 20px;
  margin-bottom: 8px;
}

.reviewed-date {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}

.action-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.empty-state {
  margin-top: 20px;
}

.empty-card {
  border-radius: 12px;
  text-align: center;
  padding: 50px 20px;
}

.empty-content .empty-icon {
  font-size: 80px;
  color: #c0c4cc;
  margin-bottom: 20px;
}

.empty-content h3 {
  color: #303133;
  margin-bottom: 10px;
  font-size: 22px;
}

.empty-content p {
  color: #606266;
  margin-bottom: 30px;
  font-size: 16px;
}

.empty-content .el-button {
  padding: 12px 32px;
  font-size: 16px;
}

.empty-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.raw-response {
  margin-top: 20px;
}

.raw-response pre {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 6px;
  font-size: 12px;
  overflow: auto;
  max-height: 400px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-applications-view {
    padding: 15px 0;
  }

  .container {
    padding: 0 15px;
  }

  .page-header {
    padding: 15px;
    margin-bottom: 20px;
  }

  .page-header h1 {
    font-size: 24px;
  }

  .page-header p {
    font-size: 14px;
  }

  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .stat-card .stat-content {
    padding: 12px;
  }

  .stat-card .stat-icon {
    font-size: 28px;
    margin-right: 12px;
    padding: 8px;
  }

  .stat-card .stat-value {
    font-size: 22px;
  }

  .stat-card .stat-label {
    font-size: 12px;
  }

  .filter-card {
    margin-bottom: 20px;
  }

  .filter-content {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-left {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 5px;
  }

  .application-item {
    padding: 15px !important;
  }

  .application-content {
    flex-direction: column;
    gap: 15px;
  }

  .application-actions {
    align-items: stretch;
  }

  .action-buttons {
    justify-content: flex-start;
  }
}
</style>