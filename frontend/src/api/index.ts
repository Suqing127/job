// src/api/index.ts - 修正上传API
import axios from 'axios';
import { useUserStore } from '@/store/user';

// 创建 axios 实例
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 优化版
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 如果是 FormData，不设置 Content-Type，让浏览器自动设置
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    console.log('🚀 请求发送:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      params: config.params,
      hasFormData: config.data instanceof FormData
    });
    return config;
  },
  (error) => {
    console.error('❌ 请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器 - 优化错误处理
api.interceptors.response.use(
  (response) => {
    console.log('✅ 请求成功:', {
      status: response.status,
      url: response.config.url,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error 详情:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      message: error.message,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      requestData: error.config?.data,
      responseData: error.response?.data,
      fullError: error
    });
    
    if (error.response?.status === 401) {
      console.log('🔐 Token过期，清理本地存储');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    // 返回完整的错误对象，便于组件处理
    return Promise.reject({
      ...error,
      response: error.response,
      message: error.response?.data?.message || error.message,
      errors: error.response?.data?.errors || error.response?.data
    });
  }
);

// ==================== 导出默认实例 ====================
export default api;

// ==================== 上传相关API函数 ====================

// 上传头像 - 修复版本
// src/api/index.ts - 修复头像上传响应处理
// 上传头像 - 修复版本
export const uploadAvatar = async (formData: FormData) => {
  console.log('📤 开始上传头像...');
  
  const response = await axios.post('http://localhost:3000/api/upload/avatar', formData, {
    headers: { 
      'Content-Type': 'multipart/form-data',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    timeout: 30000
  });
  
  console.log('✅ 头像上传响应:', response.data);
  
  // 确保响应格式正确
  if (response.data.success) {
    // 更新本地用户信息
    const userStore = useUserStore();
    if (userStore.user) {
      // 获取头像URL
      const data = response.data.data || response.data;
      const avatarUrl = data.avatarUrl || data.avatar || data.url || data.user?.avatar;
      
      if (avatarUrl) {
        userStore.user.avatar = avatarUrl;
        localStorage.setItem('user', JSON.stringify(userStore.user));
      }
    }
  }
  
  return response;
};

// 上传Logo - 修复版本
export const uploadLogo = async (formData: FormData) => {
  console.log('📤 开始上传Logo...');
  
  const response = await axios.post('http://localhost:3000/api/upload/logo', formData, {
    headers: { 
      'Content-Type': 'multipart/form-data',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    timeout: 30000
  });
  
  console.log('✅ Logo上传响应:', response.data);
  return response;
};

// 上传简历
// 在你的 api/index.ts 中添加或修正简历上传
export const uploadResume = async (formData: FormData) => {
  console.log('📤 开始上传简历...');
  
  const response = await axios.post('http://localhost:3000/api/upload/resume', formData, {
    headers: { 
      'Content-Type': 'multipart/form-data',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    timeout: 30000
  });
  
  console.log('✅ 简历上传响应:', response.data);
  return response;
};

// 获取简历信息
export const getResumeInfo = () => {
  return api.get('/profiles/me/resume');
};

// 删除简历
export const deleteResume = () => {
  return api.delete('/profiles/me/resume');
};

// ==================== 个人资料相关 ====================

// 获取用户资料
export const getProfile = () => {
  return api.get('/profiles/me');
};

// 更新个人资料
export const updateProfile = (data: any) => {
  return api.put('/profiles/me', data);
};

// ==================== 职位管理相关 ====================

// 发布职位
export const postJob = async (data: any) => {
  console.log('📤 发布职位数据:', {
    jobTitle: data.jobTitle,
    companyName: data.companyName,
    companyLogo: data.companyLogo,
    hasLogo: !!data.companyLogo,
    dataKeys: Object.keys(data)
  });
  
  const response = await api.post('/jobs', data);
  return response.data;
};

// 获取我的已发布职位
export const getMyJobs = async (params?: any) => {
  console.log('📥 获取我的职位，参数:', params);
  const response = await api.get('/jobs/my/jobs', { params });
  return response.data;
};

// 获取单个职位详情（招聘者权限）
export const getMyJobDetail = async (id: string) => {
  const response = await api.get(`/jobs/my/jobs/${id}`);
  return response.data;
};

// 更新职位
export const updateJob = async (id: string, data: any) => {
  console.log('📝 更新职位:', { id, data });
  const response = await api.put(`/jobs/${id}`, data);
  return response.data;
};

// 删除职位
export const deleteJob = async (id: string) => {
  const response = await api.delete(`/jobs/${id}`);
  return response.data;
};

// 获取职位详情（公开）
export const getJob = (id: string) => {
  return api.get(`/jobs/${id}`);
};

// 搜索职位
export const searchJobs = (keyword: string) => {
  return api.get(`/jobs/search/${keyword}`);
};

// ==================== 申请职位相关 ====================

// 申请职位
export const applyJob = async (jobId: string, data: any) => {
  console.log('📤 申请职位:', { jobId, data });
  const response = await api.post(`/applications/jobs/${jobId}/apply`, data);
  return response.data;
};

// 获取我的申请列表
export const getMyApplications = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
  keyword?: string;
}) => {
  console.log('📥 获取我的申请，参数:', params);
  const response = await api.get('/applications/me', { params });
  return response.data;
};

// 获取我的申请统计
export const getApplicationStats = async () => {
  const response = await api.get('/applications/me/stats');
  return response.data;
};

// 获取申请详情
export const getApplicationDetail = async (applicationId: string) => {
  const response = await api.get(`/applications/${applicationId}`);
  return response.data;
};

// 取消申请
export const cancelApplication = async (applicationId: string) => {
  console.log('❌ 取消申请:', applicationId);
  const response = await api.delete(`/applications/${applicationId}`);
  return response.data;
};

// 获取申请状态 - 修正路径
export const getApplicationStatus = (jobId: string) => {
  return api.get(`/applications/jobs/${jobId}/application-status`);
};

// 获取职位申请者列表（企业用户）
export const getJobApplicants = async (jobId: string, params?: { page?: number; limit?: number }) => {
  const response = await api.get(`/applications/jobs/${jobId}/applicants`, { params });
  return response.data;
};

// 更新申请状态（企业用户）
export const updateApplicationStatus = async (applicationId: string, status: string) => {
  const response = await api.put(`/applications/${applicationId}/status`, { status });
  return response.data;
};

// ==================== 其他通用API ====================

// 获取所有职位（分页）
export const getJobs = (params?: any) => {
  return api.get('/jobs', { params });
};

// 获取职位统计
export const getJobStats = () => {
  return api.get('/jobs/my/stats');
};

// ==================== 类型定义导出 ====================

export interface Job {
  _id: string;
  jobId: string;
  jobTitle: string;
  jobDescription: string;
  experience: string;
  education: string;
  salary: string;
  location: string;
  workAddress: string;
  poster: string;
  posterAvatar: string;
  companyName: string;
  companyLogo: string;
  companyInfo: string;
  companyIndustry: string;
  companySize: string;
  entryCompany: string;
  bonus: string;
  jobType: string;
  recruitNum: string;
  source: string;
  detailUrl: string;
  isActive: boolean;
  publishDate: string;
  viewCount: number;
  applyCount: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface JobListResponse {
  success: boolean;
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  total?: number;
  count?: number;
}

// 申请相关类型定义
export interface Application {
  _id: string;
  jobId: string;
  userId: string;
  resumeUrl: string;
  coverLetter: string;
  status: 'pending' | 'reviewing' | 'accepted' | 'rejected';
  appliedAt: string;
  reviewedAt?: string;
  jobTitle?: string;
  companyName?: string;
  companyLogo?: string;
  salary?: string;
  location?: string;
}

export interface ApplicationsResponse {
  success: boolean;
  applications: Application[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface ApplicationStats {
  total: number;
  pending: number;
  reviewing: number;
  accepted: number;
  rejected: number;
}

// 申请状态映射
export const applicationStatusMap: Record<string, { label: string; color: string; icon: string }> = {
  pending: {
    label: '待处理',
    color: 'warning',
    icon: 'Clock'
  },
  reviewing: {
    label: '审核中',
    color: 'primary',
    icon: 'Search'
  },
  accepted: {
    label: '已通过',
    color: 'success',
    icon: 'CircleCheck'
  },
  rejected: {
    label: '已拒绝',
    color: 'danger',
    icon: 'CircleClose'
  }
};

// 申请状态选项
export const applicationStatusOptions = [
  { label: '所有状态', value: '' },
  { label: '待处理', value: 'pending' },
  { label: '审核中', value: 'reviewing' },
  { label: '已通过', value: 'accepted' },
  { label: '已拒绝', value: 'rejected' }
];
