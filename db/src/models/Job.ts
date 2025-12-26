// db/src/models/Job.ts
import { Schema, model, Document, Types } from 'mongoose';

export interface IJob extends Document {
  // 爬虫数据字段
  jobId: string; // 智联招聘原始ID
  jobTitle: string;
  jobDescription: string;
  experience: string;
  education: string;
  salary: string;
  location: string;
  workAddress: string;
  poster: string;
  posterAvatar: string;
  posterAvatarLocal?: string;
  companyName: string;
  companyLogo: string;
  companyLogoLocal?: string;
  companyInfo: string;
  companyIndustry: string;
  companySize: string;
  entryCompany: string;
  bonus: string;
  jobType: '全职' | '兼职' | '实习';
  recruitNum: string;
  source: string;
  detailUrl: string;
  pageNum: number;
  salaryMin: Number,
  salaryMax: Number,
  salaryNegotiable: boolean,
  // 系统管理字段
  isActive: boolean;
  publishDate: Date;
  expiryDate?: Date;
  viewCount: number;
  applyCount: number;
  
  // 关联字段
  crawledBy?: Types.ObjectId; // 爬虫任务ID
  lastCrawledAt: Date;
  
  // 索引字段
  searchText?: string;
}

const JobSchema = new Schema<IJob>({
  // 爬虫数据字段
  jobId: {
    type: String,
    unique: true,
    index: true
  },
  jobTitle: {
    type: String,
    required: true,
    index: true
  },
  jobDescription: String,
  experience: String,
  education: String,
  salary: String,
  location: {
    type: String,
    index: true
  },
  workAddress: String,
  poster: String,
  posterAvatar: String,
  posterAvatarLocal: String,
  companyName: {
    type: String,
    index: true
  },
  companyLogo: String,
  companyLogoLocal: String,
  companyInfo: String,
  companyIndustry: String,
  companySize: String,
  entryCompany: String,
  bonus: String,
  jobType: {
    type: String,
    enum: ['全职', '兼职', '实习'],
    default: '全职'
  },
  recruitNum: String,
  source: {
    type: String,
    default: '智联招聘'
  },
  detailUrl: {
    type: String,
    required: true
  },
  pageNum: Number,
  
  salaryMin: {
    type: Number,
    default: 0
  },
  salaryMax: {
    type: Number,
    default: 0
  },
  salaryNegotiable: {
    type: Boolean,
    default: false
  },
  // 系统管理字段
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  publishDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: Date,
  viewCount: {
    type: Number,
    default: 0
  },
  applyCount: {
    type: Number,
    default: 0
  },
  
  // 关联字段
  crawledBy: {
    type: Schema.Types.ObjectId,
    ref: 'CrawlTask'
  },
  lastCrawledAt: {
    type: Date,
    default: Date.now
  },
  
  // 索引字段
  searchText: String
}, {
  timestamps: true,
  collection: 'jobs'
});

// 创建文本索引
JobSchema.index({
  jobTitle: 'text',
  jobDescription: 'text',
  companyName: 'text',
  companyIndustry: 'text',
  location: 'text'
});

// 复合索引
JobSchema.index({ location: 1, jobType: 1, salary: 1 });
JobSchema.index({ companyName: 1, isActive: 1 });
JobSchema.index({ publishDate: -1 });

// 自动提取jobId
JobSchema.pre('save', function(next) {
  if (this.detailUrl && !this.jobId) {
    const match = this.detailUrl.match(/jobdetail\/([^\/]+)/);
    if (match) {
      this.jobId = match[1];
    }
  }
  next();
});

export const Job = model<IJob>('Job', JobSchema);