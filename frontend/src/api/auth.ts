import api from './index'

export interface LoginData {
  username: string
  password: string
}

export interface RegisterData {
  username: string
  email: string
  password: string
  phone: string
  role: string
}

export interface User {
  _id: string
  username: string
  email: string
  phone: string
  role: string
  avatar?: string  // 添加头像字段
  isActive: boolean
  // 添加 resumeUrl 字段
  resumeUrl?: string
  profile?: {
    fullName?: string
    gender?: string
    birthDate?: string
    age?: number
    education?: string
    school?: string
    major?: string
    graduationYear?: number
    currentCompany?: string
    currentPosition?: string
    workYears?: number
    annualSalary?: number
    jobStatus?: string
    expectedSalary?: string
    expectedCity?: string
    expectedPositions?: string[]
    skills?: string[]
    bio?: string
  }
  contact?: {
    wechat?: string
    qq?: string
  }
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  success: boolean
  token: string
  user: User
  message?: string
}

export const authAPI = {
  // 注册
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post('/auth/register', data)
    return response.data  // 返回 response.data，不是整个 response
  },

  // 登录
  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post('/auth/login', data)
    return response.data  // 返回 response.data，不是整个 response
  },

  // 获取当前用户信息
  async getCurrentUser(): Promise<User> {
    const response = await api.get('/auth/me')
    return response.data  // 返回 response.data
  },
  
  // 更新用户信息
  async updateUser(id: string, data: Partial<User>): Promise<{ success: boolean; user: User; message?: string }> {
    const response = await api.put(`/users/${id}`, data)
    return response.data
  },

  // 更新用户个人资料
  async updateProfile(id: string, profile: Partial<User['profile']>): Promise<{ success: boolean; user: User; message?: string }> {
    const response = await api.put(`/users/${id}/profile`, profile)
    return response.data
  },

  // 更新用户联系方式
  async updateContact(id: string, contact: Partial<User['contact']>): Promise<{ success: boolean; user: User; message?: string }> {
    const response = await api.put(`/users/${id}/contact`, contact)
    return response.data
  },

  // 退出登录
  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
}