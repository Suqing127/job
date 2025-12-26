export interface User {
  _id: string
  username: string
  email: string
  phone?: string
  role: 'job_seeker' | 'employer' | 'admin'
  isActive: boolean
  profile?: UserProfile
  contact?: UserContact
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  fullName?: string
  gender?: 'male' | 'female' | 'other'
  birthDate?: string
  identity?: 'in_service' | 'job_seeker' | 'student' | 'freelance'
  education?: 'high_school' | 'associate' | 'bachelor' | 'master' | 'phd'
  workYears?: number
  expectedSalary?: string
  expectedCity?: string
  skills?: string[]
  bio?: string
}

export interface UserContact {
  wechat?: string
  qq?: string
}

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
  posterAvatarLocal?: string
  companyName: string
  companyLogo: string
  companyLogoLocal?: string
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
  lastCrawledAt: string
  createdAt: string
  updatedAt: string
  __v: number
}