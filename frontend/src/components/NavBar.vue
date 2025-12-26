<template>
  <nav class="navbar">
    <div class="container">
      <div class="navbar-content">
        <!-- Logo -->
        <router-link to="/" class="navbar-brand">
          <span class="logo-text">招聘系统</span>
        </router-link>
        
        <!-- 导航菜单 -->
        <div class="navbar-menu">
          <router-link to="/jobs" class="nav-link">
            职位列表
          </router-link>
          
          <!-- 用户相关 -->
          <div v-if="userStore.isAuthenticated" class="user-menu">
            <el-dropdown>
              <div class="user-info">
                <el-avatar :size="32" :src="userAvatar" class="user-avatar" />
                <span class="username">{{ userStore.user?.username }}</span>
                <el-icon><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="goToProfile">
                    <el-icon><User /></el-icon>
                    个人资料
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">
                    <el-icon><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          
          <!-- 未登录状态 -->
          <div v-else class="auth-buttons">
            <router-link to="/login">
              <el-button type="text">登录</el-button>
            </router-link>
            <router-link to="/register">
              <el-button type="primary">注册</el-button>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, ArrowDown, SwitchButton } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const userAvatar = computed(() => {
  return 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
})

const goToProfile = () => {
  if (userStore.isAuthenticated) {
    router.push('/profile')
  } else {
    router.push('/login')
  }
}

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.navbar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
}

.navbar-brand {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
  text-decoration: none;
}

.logo-text {
  display: flex;
  align-items: center;
  gap: 8px;
}

.navbar-menu {
  display: flex;
  align-items: center;
  gap: 30px;
}

.nav-link {
  color: #303133;
  text-decoration: none;
  padding: 8px 12px;
  border-radius: 4px;
  transition: all 0.3s;
}

.nav-link:hover {
  color: #409eff;
  background: #ecf5ff;
}

.nav-link.router-link-active {
  color: #409eff;
  background: #ecf5ff;
}

.user-menu {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.3s;
}

.user-info:hover {
  background: #f5f7fa;
}

.user-avatar {
  background: #409eff;
}

.username {
  font-weight: 500;
  color: #303133;
}

.auth-buttons {
  display: flex;
  align-items: center;
  gap: 15px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-menu {
    gap: 15px;
  }
  
  .username {
    display: none;
  }
}
</style>