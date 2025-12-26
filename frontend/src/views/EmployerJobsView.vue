<template>
  <div class="employer-jobs-view">
    <div class="container">
      <!-- 头部 -->
      <div class="page-header">
        <h1><el-icon><Briefcase /></el-icon> 我的招聘职位</h1>
        <p>管理您发布的招聘信息</p>
      </div>

      <!-- 操作按钮 -->
      <div class="action-bar">
        <el-button type="primary" @click="router.push('/post-job')">
          <el-icon><Plus /></el-icon> 发布新职位
        </el-button>
        <div class="stats">
          <el-tag type="success">全部：{{ jobs.length }}</el-tag>
          <el-tag type="primary">活跃：{{ activeJobsCount }}</el-tag>
          <el-tag type="info">关闭：{{ inactiveJobsCount }}</el-tag>
        </div>
      </div>

      <!-- 职位列表 -->
      <el-card class="jobs-card">
        <!-- 搜索和筛选 -->
        <div class="filter-bar">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索职位标题或公司名称"
            clearable
            style="width: 300px"
            @clear="loadJobs"
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button :icon="Search" @click="handleSearch" />
            </template>
          </el-input>
          
          <el-select
            v-model="filterStatus"
            placeholder="状态筛选"
            clearable
            style="width: 120px"
            @change="loadJobs"
          >
            <el-option label="全部" value="" />
            <el-option label="活跃" value="active" />
            <el-option label="关闭" value="inactive" />
          </el-select>
        </div>

        <!-- 职位表格 -->
        <el-table
          :data="filteredJobs"
          v-loading="loading"
          style="width: 100%"
          row-key="_id"
          stripe
        >
          <el-table-column prop="jobTitle" label="职位名称" min-width="200">
            <template #default="{ row }">
              <div class="job-title-cell">
                <el-tag v-if="row.isActive" type="success" size="small">活跃</el-tag>
                <el-tag v-else type="info" size="small">关闭</el-tag>
                <span class="job-title-text">{{ row.jobTitle }}</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="companyName" label="公司" min-width="150">
            <template #default="{ row }">
              <div class="company-cell">
                <el-avatar
                  v-if="row.companyLogo"
                  :src="row.companyLogo"
                  :size="30"
                  shape="square"
                  style="margin-right: 8px"
                />
                <span>{{ row.companyName }}</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="location" label="地点" width="120" />
          
          <el-table-column prop="salary" label="薪资" width="120" />
          
          <el-table-column prop="publishDate" label="发布时间" width="140">
            <template #default="{ row }">
              {{ formatDate(row.publishDate) }}
            </template>
          </el-table-column>
          
          <el-table-column prop="viewCount" label="浏览" width="80" align="center" />
          
          <el-table-column prop="applyCount" label="申请" width="80" align="center" />
          
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                @click="viewJobDetail(row._id)"
                :icon="View"
              >
                查看
              </el-button>
              
              <el-button
                type="warning"
                size="small"
                @click="editJob(row)"
                :icon="Edit"
              >
                编辑
              </el-button>
              
              <el-button
                type="danger"
                size="small"
                @click="deleteJob(row._id)"
                :icon="Delete"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 空状态 -->
        <el-empty
          v-if="!loading && jobs.length === 0"
          description="您还没有发布任何职位"
          :image-size="200"
        >
          <el-button type="primary" @click="router.push('/post-job')">
            立即发布第一个职位
          </el-button>
        </el-empty>

        <!-- 分页 -->
        <div v-if="jobs.length > 0" class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="totalJobs"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Briefcase,
  Plus,
  Search,
  View,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import api from '@/api/index'

const router = useRouter()
const userStore = useUserStore()

// 数据
const jobs = ref<any[]>([])
const loading = ref(false)
const searchKeyword = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalJobs = ref(0)

// 计算属性
const filteredJobs = computed(() => {
  let result = jobs.value
  
  // 状态筛选
  if (filterStatus.value === 'active') {
    result = result.filter(job => job.isActive)
  } else if (filterStatus.value === 'inactive') {
    result = result.filter(job => !job.isActive)
  }
  
  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(job =>
      job.jobTitle.toLowerCase().includes(keyword) ||
      job.companyName.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

const activeJobsCount = computed(() => 
  jobs.value.filter(job => job.isActive).length
)

const inactiveJobsCount = computed(() => 
  jobs.value.filter(job => !job.isActive).length
)

// 生命周期
onMounted(() => {
  console.log('🚀 EmployerJobsView 组件已挂载')
  
  // 检查用户是否登录
  if (!userStore.token) {
    console.error('用户未登录，跳转到登录页面')
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  // 检查用户权限
  if (!userStore.user || userStore.user.role !== 'employer') {
    console.warn('用户不是招聘者，跳转到个人中心')
    ElMessage.warning('只有招聘者才能访问此页面')
    router.push('/profile')
    return
  }
  
  console.log('✅ 用户验证通过，开始加载职位')
  loadJobs()
})

// 方法
const loadJobs = async () => {
  try {
    loading.value = true;
    
    console.log('🔍 正在加载招聘方职位...');
    
    // 检查token是否存在
    if (!userStore.token) {
      console.error('❌ 用户token不存在');
      ElMessage.error('请先登录');
      router.push('/login');
      return;
    }
    
    // 正式请求职位数据
    console.log('📡 开始请求职位数据...');
    
    const response = await api.get('/jobs/my/jobs', {
      params: {
        page: currentPage.value,
        limit: pageSize.value,
        status: filterStatus.value || ''
      },
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      },
      timeout: 10000
    });
    
    console.log('📊 API响应状态码:', response.status);
    console.log('📊 API响应数据:', response.data);
    
    // 处理响应数据
    if (response.data === undefined || response.data === null) {
      console.error('❌ API返回undefined或null');
      ElMessage.error('服务器返回数据异常');
      return;
    }
    
    if (response.data.success === false) {
      console.error('❌ API返回失败:', response.data.message);
      ElMessage.error(response.data.message || '加载失败');
      
      // 如果是认证失败，跳转到登录
      if (response.data.message?.includes('登录') || response.status === 401) {
        userStore.logout();
        router.push('/login');
      }
      return;
    }
    
    // 成功获取数据
    if (response.data.success === true) {
      // 根据后端返回的字段名获取数据
      const jobsData = response.data.jobs || response.data.data || [];
      const total = response.data.total || jobsData.length;
      
      console.log(`✅ 成功加载到 ${jobsData.length} 个职位，总数: ${total}`);
      
      // 处理Logo URL
      const baseUrl = 'http://localhost:3000'; // 直接使用固定baseUrl
      
      const processedJobs = jobsData.map((job: any) => {
        // 复制对象，避免修改原始数据
        const processedJob = { ...job };
        
        // 处理公司Logo
        if (processedJob.companyLogo) {
          // 如果已经是完整URL，直接使用
          if (processedJob.companyLogo.startsWith('http://') || 
              processedJob.companyLogo.startsWith('https://') ||
              processedJob.companyLogo.startsWith('//')) {
            // 已经是完整URL，不做处理
          } 
          // 如果是相对路径，添加baseUrl
          else if (processedJob.companyLogo.startsWith('/')) {
            processedJob.companyLogo = `${baseUrl}${processedJob.companyLogo}`;
          } else {
            processedJob.companyLogo = `${baseUrl}/${processedJob.companyLogo}`;
          }
        }
        
        return processedJob;
      });
      
      jobs.value = processedJobs;
      totalJobs.value = total;
      
      if (jobsData.length === 0) {
        console.log('ℹ️ 您还没有发布任何职位');
      } else {
        ElMessage.success(`成功加载 ${jobsData.length} 个职位`);
      }
    } else if (Array.isArray(response.data)) {
      // 如果直接返回数组格式
      console.log(`✅ 成功加载到 ${response.data.length} 个职位（数组格式）`);
      jobs.value = response.data;
      totalJobs.value = response.data.length;
      ElMessage.success(`成功加载 ${response.data.length} 个职位`);
    } else {
      console.warn('⚠️ 无法识别的响应格式:', response.data);
      ElMessage.warning('服务器返回格式异常');
    }
    
  } catch (error: any) {
    console.error('❌ 加载职位失败:', error);
    
    // 详细的错误处理
    if (error.response) {
      // 服务器返回了错误响应
      console.error('服务器错误详情:', {
        status: error.response.status,
        data: error.response.data
      });
      
      if (error.response.status === 401) {
        ElMessage.error('登录已过期，请重新登录');
        userStore.logout();
        router.push('/login');
      } else if (error.response.status === 403) {
        ElMessage.error('您没有权限访问此页面');
        router.push('/profile');
      } else if (error.response.status === 404) {
        ElMessage.error('API接口不存在，请联系管理员');
      } else if (error.response.status >= 500) {
        ElMessage.error('服务器内部错误，请稍后再试');
      } else {
        const message = error.response.data?.message || error.message;
        ElMessage.error(`请求失败: ${message}`);
      }
    } else if (error.request) {
      // 请求已发送但没有收到响应
      console.error('网络请求失败，无响应:', error.request);
      ElMessage.error('服务器无响应，请检查网络连接或服务器状态');
    } else if (error.message && error.message.includes('timeout')) {
      // 请求超时
      console.error('请求超时:', error.message);
      ElMessage.error('请求超时，请检查网络连接');
    } else if (error.message && error.message.includes('Network Error')) {
      // 网络错误
      console.error('网络错误:', error.message);
      ElMessage.error('网络错误，请检查网络连接');
    } else {
      // 其他错误
      console.error('其他错误:', error.message);
      ElMessage.error(error.message || '加载失败');
    }
  } finally {
    loading.value = false;
    console.log('🏁 加载完成');
  }
};

const handleSearch = () => {
  // 搜索逻辑已由计算属性处理
  console.log('🔍 搜索关键词:', searchKeyword.value);
}

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  loadJobs();
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  loadJobs();
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
  } catch (error) {
    console.error('日期格式化错误:', error)
    return dateString
  }
}

const viewJobDetail = (jobId: string) => {
  console.log('👀 查看职位详情:', jobId)
  router.push(`/jobs/${jobId}`)
}

const editJob = async (job: any) => {
  try {
    console.log('✏️ 编辑职位:', job._id, job.jobTitle)
    // 跳转到编辑页面
    router.push(`/edit-job/${job._id}`)
  } catch (error: any) {
    console.error('❌ 编辑职位失败:', error)
    ElMessage.error(error.message || '编辑失败')
  }
}

const deleteJob = async (jobId: string) => {
  try {
    console.log('🗑️ 删除职位:', jobId)
    
    await ElMessageBox.confirm(
      '确定要删除这个职位吗？此操作不可撤销。',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await api.delete(`/jobs/${jobId}`, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    })
    
    if (response.data.success) {
      console.log('✅ 职位删除成功')
      ElMessage.success('职位删除成功')
      loadJobs() // 重新加载列表
    } else {
      throw new Error(response.data.message || '删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('❌ 删除职位失败:', error)
      ElMessage.error(error.message || '删除失败')
    }
  }
}
</script>

<style scoped>
.employer-jobs-view {
  min-height: 100vh;
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 36px;
  color: #303133;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.page-header p {
  color: #606266;
  font-size: 16px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stats {
  display: flex;
  gap: 10px;
}

.jobs-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: none;
}

.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.job-title-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.job-title-text {
  font-weight: 500;
}

.company-cell {
  display: flex;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .employer-jobs-view {
    padding: 20px 0;
  }
  
  .page-header h1 {
    font-size: 28px;
  }
  
  .action-bar {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
  
  .stats {
    justify-content: center;
  }
  
  .filter-bar {
    flex-direction: column;
  }
  
  .filter-bar .el-input {
    width: 100% !important;
  }
}
</style>