// src/models/Job.ts
export interface Job {
  // 职位信息
  jobTitle: string;
  jobDescription: string;
  experience: string;
  education: string;
  salary: string;
  location: string;
  workAddress: string;
  poster: string;
  posterAvatar: string;        // 原始URL
  posterAvatarLocal?: string;  // 本地路径
  
  // 公司信息
  companyName: string;
  companyLogo: string;         // 原始URL
  companyLogoLocal?: string;   // 本地路径
  companyInfo: string;
  companyIndustry: string;
  companySize: string;
  entryCompany: string;
  
  // 其他信息
  bonus: string;
  jobType: string;
  recruitNum: string;
  
  // 辅助信息
  source: string;
  detailUrl: string;
  publishDate?: string;
  pageNum?: number;           // 来自第几页
}