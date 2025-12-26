<template>
  <div class="home-view">
    <!-- 英雄区域 -->
    <section class="hero-section">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">找到理想工作，开启职业新篇章</h1>
          <p class="hero-subtitle">连接优秀人才与优质企业的专业招聘平台</p>
          <div class="hero-actions">
            <router-link v-if="!userStore.isAuthenticated" to="/register">
              <el-button type="primary" size="large">立即注册</el-button>
            </router-link>
            <router-link to="/jobs">
              <el-button type="success" size="large" plain>浏览职位</el-button>
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- 功能特色 -->
    <section class="features-section">
      <div class="container">
        <h2 class="section-title">平台特色</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon><Search /></el-icon>
            </div>
            <h3>海量职位</h3>
            <p>覆盖各行各业，每日更新最新招聘信息</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon><User /></el-icon>
            </div>
            <h3>精准匹配</h3>
            <p>智能推荐适合你的职位，提高求职效率</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon><Lock /></el-icon>
            </div>
            <h3>安全可靠</h3>
            <p>企业实名认证，保障求职者信息安全</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门职位 -->
    <section class="hot-jobs-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">热门职位推荐</h2>
          <router-link to="/jobs" class="view-all">
            查看全部 <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
        
        <div v-if="loading" class="loading">
          <el-skeleton :rows="3" animated />
        </div>
        
        <div v-else-if="hotJobs.length === 0" class="empty">
          <el-empty description="暂无职位数据" />
        </div>
        
        <div v-else class="jobs-grid">
          <div v-for="job in hotJobs" :key="job._id" class="job-card">
            <div class="job-header">
              <h3 class="job-title">{{ job.jobTitle }}</h3>
              <span class="job-salary">{{ job.salary }}</span>
            </div>
            <p class="job-company">{{ job.companyName }}</p>
            <div class="job-meta">
              <span class="location">
                <el-icon><Location /></el-icon>
                {{ job.location }}
              </span>
              <span class="experience">
                <el-icon><Briefcase /></el-icon>
                {{ job.experience }}
              </span>
            </div>
            <p class="job-desc">{{ truncateDescription(job.jobDescription) }}</p>
            <div class="job-actions">
              <router-link :to="`/jobs/${job._id}`">
                <el-button type="primary" size="small">查看详情</el-button>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 行动号召 -->
    <section class="cta-section">
      <div class="container">
        <div class="cta-content">
          <h2>立即开始你的求职之旅</h2>
          <p>加入我们，发现更多职业机会</p>
          <div class="cta-actions">
            <router-link v-if="!userStore.isAuthenticated" to="/register">
              <el-button type="primary" size="large">免费注册</el-button>
            </router-link>
            <router-link to="/jobs">
              <el-button type="success" size="large" plain>探索职位</el-button>
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { 
  Search, User, Lock, Location, 
  Briefcase, ArrowRight 
} from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import { jobAPI } from '@/api/job'
import type { Job } from '@/api/job'

const userStore = useUserStore()
const hotJobs = ref<Job[]>([])
const loading = ref(false)

onMounted(() => {
  fetchHotJobs()
})

const fetchHotJobs = async () => {
  try {
    loading.value = true
    const response = await jobAPI.getJobs({ limit: 6 })
    
    if (response.success) {
      hotJobs.value = response.jobs
    }
  } catch (error) {
    console.error('获取热门职位失败:', error)
  } finally {
    loading.value = false
  }
}

const truncateDescription = (description: string) => {
  if (!description) return ''
  return description.length > 80 ? description.substring(0, 80) + '...' : description
}
</script>

<style scoped>
.home-view {
  min-height: 100vh;
}

/* 英雄区域 */
.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 120px 0 80px;
  text-align: center;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 20px;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 20px;
  margin-bottom: 40px;
  opacity: 0.9;
}

.hero-actions {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

/* 功能特色 */
.features-section {
  padding: 80px 0;
  background: white;
}

.section-title {
  text-align: center;
  font-size: 36px;
  margin-bottom: 50px;
  color: #303133;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
  max-width: 1000px;
  margin: 0 auto;
}

.feature-card {
  text-align: center;
  padding: 40px 30px;
  background: #f9fafc;
  border-radius: 12px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  width: 70px;
  height: 70px;
  background: #409eff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 25px;
}

.feature-icon .el-icon {
  font-size: 32px;
  color: white;
}

.feature-card h3 {
  font-size: 22px;
  margin-bottom: 15px;
  color: #303133;
}

.feature-card p {
  color: #606266;
  line-height: 1.6;
}

/* 热门职位 */
.hot-jobs-section {
  padding: 80px 0;
  background: #f5f7fa;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
}

.view-all {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #409eff;
  font-weight: 500;
}

.jobs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 30px;
}

.job-card {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s, box-shadow 0.3s;
}

.job-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.job-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.job-salary {
  color: #ff6b6b;
  font-weight: bold;
  font-size: 16px;
}

.job-company {
  color: #409eff;
  margin-bottom: 15px;
  font-weight: 500;
}

.job-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
  color: #606266;
  font-size: 14px;
}

.job-meta span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.job-desc {
  color: #606266;
  line-height: 1.6;
  margin-bottom: 20px;
  min-height: 48px;
}

.job-actions {
  text-align: right;
}

.loading, .empty {
  padding: 50px 0;
}

/* 行动号召 */
.cta-section {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  padding: 80px 0;
  text-align: center;
}

.cta-content h2 {
  font-size: 36px;
  margin-bottom: 15px;
}

.cta-content p {
  font-size: 18px;
  margin-bottom: 30px;
  opacity: 0.9;
}

.cta-actions {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero-title {
    font-size: 36px;
  }
  
  .hero-subtitle {
    font-size: 18px;
  }
  
  .section-title {
    font-size: 28px;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .jobs-grid {
    grid-template-columns: 1fr;
  }
  
  .job-card {
    padding: 20px;
  }
}
</style>