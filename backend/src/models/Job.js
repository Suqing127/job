const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  // 用户关联字段 - 新增
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // 根据你提供的数据库示例，保持与数据库一致的字段
  jobId: String,
  jobTitle: String,
  jobDescription: String,
  experience: String,
  education: String,
  salary: String,
  location: String,
  workAddress: String,
  poster: String,
  posterAvatar: String,
  posterAvatarLocal: String,
  companyName: String,
  companyLogo: String,
  companyLogoLocal: String,
  companyInfo: String,
  companyIndustry: String,
  companySize: String,
  entryCompany: String,
  bonus: String,
  jobType: String,
  recruitNum: String,
  source: String,
  detailUrl: String,
  pageNum: Number,
  // 添加以下字段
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
  isActive: {
    type: Boolean,
    default: true
  },
  publishDate: Date,
  viewCount: {
    type: Number,
    default: 0
  },
  applyCount: {
    type: Number,
    default: 0
  },
  salaryMin: {
    type: Number
  },
  salaryMax: {
    type: Number
  },
  lastCrawledAt: Date,
  __v: Number
}, {
  timestamps: true,
  collection: 'jobs'
});

// 添加薪资处理中间件
jobSchema.pre('save', function(next) {
  // 从salary字符串中提取薪资范围
  if (this.salary && !this.salaryMin && !this.salaryMax) {
    const salaryMatch = this.salary.match(/(\d+(?:\.\d+)?)\s*[-~至]\s*(\d+(?:\.\d+)?)/);
    if (salaryMatch) {
      this.salaryMin = parseFloat(salaryMatch[1]);
      this.salaryMax = parseFloat(salaryMatch[2]);
    } else {
      const singleMatch = this.salary.match(/(\d+(?:\.\d+)?)/);
      if (singleMatch) {
        const salary = parseFloat(singleMatch[1]);
        this.salaryMin = salary;
        this.salaryMax = salary;
      }
    }
  }
  next();
});

// 创建索引
jobSchema.index({ userId: 1 }); // 新增用户ID索引
jobSchema.index({ jobTitle: 'text', companyName: 'text' });
jobSchema.index({ location: 1, salary: 1 });
jobSchema.index({ salaryMax: -1 });
jobSchema.index({ viewCount: -1 });
jobSchema.index({ applyCount: -1 });
jobSchema.index({ publishDate: -1 });

const Job = mongoose.model('Job', jobSchema);
module.exports = Job;