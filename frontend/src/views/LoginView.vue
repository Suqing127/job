<template>
  <div class="login-view">
    <div class="container">
      <div class="login-container">
        <div class="login-card">
          <div class="login-header">
            <h2>登录账号</h2>
            <p>欢迎回来，请输入您的账号信息</p>
          </div>
          
          <el-form 
            :model="form" 
            :rules="rules" 
            ref="loginFormRef"
            class="login-form"
          >
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="请输入用户名或邮箱"
                :prefix-icon="User"
                size="large"
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请输入密码"
                :prefix-icon="Lock"
                size="large"
                @keyup.enter="handleLogin"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                @click="handleLogin"
                :loading="loading"
                style="width: 100%"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="login-footer">
            <p>
              还没有账号？
              <router-link to="/register">立即注册</router-link>
            </p>
            <router-link to="/" class="back-home">
              <el-icon><HomeFilled /></el-icon>
              返回首页
            </router-link>
          </div>
          
          <div v-if="error" class="error-message">
            <el-alert
              :title="error"
              type="error"
              show-icon
              :closable="true"
              @close="error = ''"
            />
          </div>
        </div>
        
        <div class="login-info">
          <div class="info-content">
            <h3>为什么选择我们？</h3>
            <ul>
              <li>海量优质职位资源</li>
              <li>智能匹配推荐系统</li>
              <li>企业实名认证保障</li>
              <li>专业的职业指导</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock, HomeFilled } from '@element-plus/icons-vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref<FormInstance>()
const loading = ref(false)
const error = ref('')

const form = reactive({
  username: '',
  password: ''
})

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名或邮箱', trigger: 'blur' },
    { min: 3, message: '用户名至少3个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6个字符', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    // 验证表单
    await loginFormRef.value.validate()
    
    loading.value = true
    error.value = ''
    
    console.log('开始登录...')
    
    // 调用登录
    const result = await userStore.login(form.username, form.password)
    
    if (result.success) {
      ElMessage.success('登录成功')
      router.push('/jobs')
    }
  } catch (err: any) {
    console.error('登录失败:', err)
    error.value = err.message || '登录失败，请检查用户名和密码'
    ElMessage.error(error.value)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 40px 20px;
}

.login-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  max-width: 1000px;
  width: 100%;
}

.login-card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h2 {
  font-size: 32px;
  color: #303133;
  margin-bottom: 10px;
}

.login-header p {
  color: #606266;
  font-size: 16px;
}

.login-form {
  margin-bottom: 30px;
}

.login-form .el-form-item {
  margin-bottom: 25px;
}

.login-footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.login-footer p {
  margin-bottom: 15px;
  color: #606266;
}

.login-footer a {
  color: #409eff;
  font-weight: 500;
}

.back-home {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #909399;
  font-size: 14px;
}

.back-home:hover {
  color: #409eff;
}

.error-message {
  margin-top: 20px;
}

.login-info {
  display: flex;
  align-items: center;
  justify-content: center;
}

.info-content {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 40px;
  backdrop-filter: blur(10px);
}

.info-content h3 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 25px;
  text-align: center;
}

.info-content ul {
  list-style: none;
  padding: 0;
}

.info-content li {
  padding: 12px 0;
  color: #606266;
  font-size: 16px;
  display: flex;
  align-items: center;
}

.info-content li:before {
  content: '✓';
  color: #67c23a;
  font-weight: bold;
  margin-right: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .login-card {
    padding: 30px 20px;
  }
  
  .login-info {
    display: none;
  }
}
</style>