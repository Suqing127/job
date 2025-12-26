import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authAPI } from '@/api/auth'
import type { User, AuthResponse } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))
  const isAuthenticated = ref<boolean>(!!token.value)

  // 初始化时从localStorage恢复用户数据
  const restoreUserFromStorage = () => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        user.value = JSON.parse(savedUser)
      } catch (error) {
        console.error('解析用户数据失败:', error)
        localStorage.removeItem('user')
      }
    }
  }

  // 登录 - 修复版本
  const login = async (username: string, password: string) => {
    try {
      console.log('发送登录请求...')
      
      const response = await authAPI.login({ username, password })
      console.log('登录响应:', response)
      
      if (response && response.token && response.user) {
        token.value = response.token
        user.value = response.user
        isAuthenticated.value = true
        
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(response.user))
        
        console.log('登录成功', { user: response.user })
        return { success: true, user: response.user }
      } else {
        const errorMsg = response?.message || '登录失败'
        console.error('登录失败:', errorMsg)
        throw new Error(errorMsg)
      }
    } catch (error: any) {
      console.error('登录失败:', error)
      // 如果错误有响应数据，使用它
      const errorMsg = error.response?.data?.message || error.message || '登录失败'
      throw new Error(errorMsg)
    }
  }

  // 注册 - 修复版本
  const register = async (userData: any) => {
    try {
      console.log('发送注册请求...')
      
      const response = await authAPI.register(userData)
      console.log('注册响应:', response)
      
      if (response && response.success) {
        return { 
          success: true, 
          message: response.message || '注册成功',
          user: response.user 
        }
      } else {
        const errorMsg = response?.message || '注册失败'
        console.error('注册失败:', errorMsg)
        throw new Error(errorMsg)
      }
    } catch (error: any) {
      console.error('注册失败:', error)
      const errorMsg = error.response?.data?.message || error.message || '注册失败'
      throw new Error(errorMsg)
    }
  }

  // 获取当前用户信息
  const fetchCurrentUser = async () => {
    if (!token.value) return null
    
    try {
      const userData = await authAPI.getCurrentUser()
      user.value = userData
      localStorage.setItem('user', JSON.stringify(userData))
      return userData
    } catch (error) {
      console.error('获取用户信息失败:', error)
      logout()
      return null
    }
  }

  // 退出登录
  const logout = () => {
    authAPI.logout()
    user.value = null
    token.value = null
    isAuthenticated.value = false
  }

  // 更新用户信息
  const updateUserInfo = async (data: Partial<User>) => {
    if (!user.value) return null
    
    try {
      const response = await authAPI.updateUser(user.value._id, data)
      
      if (response && response.success && response.user) {
        user.value = response.user
        localStorage.setItem('user', JSON.stringify(user.value))
        return response.user
      } else {
        throw new Error(response?.message || '更新失败')
      }
    } catch (error: any) {
      console.error('更新用户信息失败:', error)
      throw error
    }
  }

  // 更新个人资料
  const updateUserProfile = async (profile: Partial<User['profile']>) => {
    if (!user.value) return null
    
    try {
      const response = await authAPI.updateProfile(user.value._id, profile)
      
      if (response && response.success && response.user) {
        user.value = response.user
        localStorage.setItem('user', JSON.stringify(user.value))
        return response.user
      } else {
        throw new Error(response?.message || '更新个人资料失败')
      }
    } catch (error: any) {
      console.error('更新个人资料失败:', error)
      throw error
    }
  }

  // 更新联系方式
  const updateUserContact = async (contact: Partial<User['contact']>) => {
    if (!user.value) return null
    
    try {
      const response = await authAPI.updateContact(user.value._id, contact)
      
      if (response && response.success && response.user) {
        user.value = response.user
        localStorage.setItem('user', JSON.stringify(user.value))
        return response.user
      } else {
        throw new Error(response?.message || '更新联系方式失败')
      }
    } catch (error: any) {
      console.error('更新联系方式失败:', error)
      throw error
    }
  }

  // 初始化
  restoreUserFromStorage()
  
  // 如果有token但没用户数据，尝试获取
  if (token.value && !user.value) {
    fetchCurrentUser().catch(console.error)
  }

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    fetchCurrentUser,
    updateUser: updateUserInfo,
    updateUserProfile,
    updateUserContact
  }
})