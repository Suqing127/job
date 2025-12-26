import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import HomeView from '@/views/HomeView.vue'
import JobsView from '@/views/JobsView.vue'
import JobDetailView from '@/views/JobDetailView.vue'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import ProfileView from '@/views/ProfileView.vue'
import ResumeUpload from '@/views/ResumeUpload.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import PostJobView from '@/views/PostJobView.vue'
import EmployerJobsView from '@/views/EmployerJobsView.vue'
import EditJobView from '@/views/EditJobView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '首页 - 招聘系统' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录 - 招聘系统' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { title: '注册 - 招聘系统' }
  },
  {
    path: '/jobs',
    name: 'Jobs',
    component: () => import('@/views/JobsView.vue'),
    meta: { title: '职位列表 - 招聘系统' }
  },
  {
    path: '/jobs/:id',
    name: 'JobDetail',
    component: () => import('@/views/JobDetailView.vue'),
    meta: { title: '职位详情 - 招聘系统' }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { title: '个人资料 - 招聘系统' }
  },
  {
    path: '/post-job',
    name: 'post-job',
    component: PostJobView,
    meta: { 
      requiresAuth: true,
      requiresEmployer: true // 只有招聘者可以访问
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在 - 招聘系统' }
  },
  {
    path: '/jobs/my',
    name: 'MyJobs',
    component: EmployerJobsView,
    meta: { requiresAuth: true, requiresEmployer: true }
  },
  {
    path: '/edit-job/:id',
    name: 'EditJob',
    component: EditJobView,
    meta: { requiresAuth: true, role: 'employer' }
  },
  {
    path: '/my-applications',
    name: 'MyApplications',
    component: () => import('@/views/MyApplicationsView.vue'),
    meta: { 
      title: '我的申请 - 招聘系统',
      requiresAuth: true 
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 添加招聘者权限检查
import { ElMessage } from 'element-plus'
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.title) {
    document.title = to.meta.title as string
  }

  // 登录拦截
  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    next('/login')
    return
  }

  // 招聘者权限拦截
  if (to.meta.requiresEmployer && userStore.user?.role !== 'employer') {
    ElMessage.warning('只有招聘者才能访问此页面')
    next('/profile')
    return
  }

  // 求职者才能访问我的申请
  if (to.name === 'MyApplications' && userStore.user?.role !== 'job_seeker') {
    ElMessage.warning('只有求职者才能查看申请记录')
    next('/profile')
    return
  }

  next()
})

// 简化的路由守卫（备份）
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title as string
  }
  
  next()
})

export default router
