// src/api/job.ts - 修改所有方法
import api from './index'
export * from './index'
export interface Job {
  _id: string
  jobId: string
  jobTitle: string
  jobDescription: string
  experience: string
  education: string
  salary: string
  location: string
  workAddress: string
  poster: string
  posterAvatar: string
  companyName: string
  companyLogo: string
  companyInfo: string
  companyIndustry: string
  companySize: string
  entryCompany: string
  bonus: string
  jobType: string
  recruitNum: string
  source: string
  detailUrl: string
  isActive: boolean
  publishDate: string
  viewCount: number
  applyCount: number
  createdAt: string
  updatedAt: string
  __v: number
}

export interface JobListResponse {
  success: boolean
  jobs: Job[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface JobSearchParams {
  page?: number
  limit?: number
  search?: string
  location?: string
  salary?: string
  experience?: string
  education?: string
}

export const jobAPI = {
  // 获取职位列表 - 修改：从response.data获取数据
  async getJobs(params?: JobSearchParams): Promise<JobListResponse> {
    const response = await api.get('/jobs', { params })
    return response.data  // 注意：返回response.data
  },

  // 获取职位详情 - 修改：从response.data获取数据
  async getJob(id: string): Promise<{ success: boolean; job: Job }> {
    const response = await api.get(`/jobs/${id}`)
    return response.data  // 注意：返回response.data
  },

  // 搜索职位 - 修改：从response.data获取数据
  async searchJobs(keyword: string): Promise<{ success: boolean; jobs: Job[]; total: number }> {
    const response = await api.get(`/jobs/search/${keyword}`)
    return response.data  // 注意：返回response.data
  },

  // 增加职位浏览量 - 修改：从response.data获取数据
  async incrementViewCount(jobId: string): Promise<{ success: boolean; message: string }> {
    const response = await api.post(`/jobs/${jobId}/view`)
    return response.data  // 注意：返回response.data
  },

  // 申请职位 - 修改：从response.data获取数据
  async applyJob(jobId: string, data: { coverLetter?: string; resumeUrl?: string }): Promise<any> {
    // 注意：字段名改为 resumeUrl 而不是 resume
    const response = await api.post(`/applications/jobs/${jobId}/apply`, data)
    return response.data  // 注意：返回response.data
  },

  // 获取申请状态 - 修改：从response.data获取数据
  async getApplicationStatus(jobId: string): Promise<{ success: boolean; hasApplied: boolean; application?: any }> {
    const response = await api.get(`/applications/jobs/${jobId}/application-status`)
    return response.data  // 注意：返回response.data
  },

  // 获取用户的申请记录 - 修改：从response.data获取数据
  async getUserApplications(params?: { page?: number; limit?: number; status?: string }): Promise<any> {
    const response = await api.get('/applications/me/applications', { params })
    return response.data  // 注意：返回response.data
  }
}