// src/api/application.ts
import api from './index';

// 申请职位
export const applyJob = async (jobId: string, data: { resumeUrl?: string; coverLetter?: string }) => {
  const response = await api.post(`/applications/jobs/${jobId}/apply`, data);
  return response.data;
};

// 获取我的申请列表（带分页和搜索）
export const getMyApplications = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
  keyword?: string;
}) => {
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
  const response = await api.delete(`/applications/${applicationId}`);
  return response.data;
};

// 获取申请状态
export const getApplicationStatus = async (jobId: string) => {
  const response = await api.get(`/applications/jobs/${jobId}/application-status`);
  return response.data;
};

// 更新申请状态（企业用户）
export const updateApplicationStatus = async (applicationId: string, status: string) => {
  const response = await api.put(`/applications/${applicationId}/status`, { status });
  return response.data;
};

// 获取职位申请者列表（企业用户）
export const getJobApplicants = async (jobId: string, params?: { page?: number; limit?: number }) => {
  const response = await api.get(`/applications/jobs/${jobId}/applicants`, { params });
  return response.data;
};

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

// 申请接口类型定义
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
