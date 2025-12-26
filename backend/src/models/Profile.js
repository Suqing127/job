// backend/src/models/Profile.js
const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  fullName: String,
  email: String,
  phone: String,
  gender: String,
  birthDate: mongoose.Schema.Types.Mixed,
  age: Number,
  education: String,
  school: String,
  major: String,
  graduationYear: Number,
  currentCompany: String,
  currentPosition: String,
  workYears: Number,
  annualSalary: Number,
  jobStatus: String,
  expectedSalary: String,
  expectedCity: String,
  expectedPositions: [String],
  skills: [String],
  bio: String,
  workExperience: Array,
  projects: Array,
  educationHistory: Array,
  
  // 添加简历相关字段
  resumeUrl: String,
  resumeFileName: String,
  resumeFileSize: Number,
  resumeFileType: String,
  resumeUpdatedAt: Date,
  
  // 头像字段（存储完整URL）
  avatar: String,
  
}, {
  timestamps: true,
  strict: false // 允许保存任何字段
});

// 创建必要的索引
profileSchema.index({ userId: 1 });
profileSchema.index({ updatedAt: -1 });

// 添加虚拟字段用于获取完整头像URL
profileSchema.virtual('avatarUrl').get(function() {
  if (!this.avatar) return null;
  
  // 如果已经是完整URL，直接返回
  if (this.avatar.startsWith('http://') || this.avatar.startsWith('https://')) {
    return this.avatar;
  }
  
  // 如果是相对路径，拼接完整URL
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  
  // 确保路径以 / 开头
  let path = this.avatar;
  if (!path.startsWith('/')) {
    path = `/${path}`;
  }
  
  // 如果已经是/uploads开头，直接拼接
  if (path.startsWith('/uploads/')) {
    return baseUrl + path;
  }
  
  // 否则添加/uploads前缀
  return baseUrl + '/uploads' + path;
});

// 添加虚拟字段用于获取完整简历URL
profileSchema.virtual('fullResumeUrl').get(function() {
  if (!this.resumeUrl) return null;
  
  // 如果已经是完整URL，直接返回
  if (this.resumeUrl.startsWith('http://') || this.resumeUrl.startsWith('https://')) {
    return this.resumeUrl;
  }
  
  // 如果是相对路径，拼接完整URL
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  
  // 确保路径以 / 开头
  let path = this.resumeUrl;
  if (!path.startsWith('/')) {
    path = `/${path}`;
  }
  
  // 如果已经是/uploads开头，直接拼接
  if (path.startsWith('/uploads/')) {
    return baseUrl + path;
  }
  
  // 否则添加/uploads前缀
  return baseUrl + '/uploads' + path;
});

// 启用虚拟字段
profileSchema.set('toJSON', { virtuals: true });
profileSchema.set('toObject', { virtuals: true });

const Profile = mongoose.model('Profile', profileSchema);

module.exports = Profile;