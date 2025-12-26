// src/models/Application.js - 修复版本
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  jobId: {
    type: String,  // 改为 String 类型避免 ObjectId 验证问题
    required: [true, '职位ID不能为空'],
    index: true
  },
  userId: {
    type: String,  // 改为 String 类型避免 ObjectId 验证问题
    required: [true, '用户ID不能为空'],
    index: true
  },
  resumeUrl: {
    type: String,
    required: [true, '简历不能为空']
  },
  coverLetter: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'accepted', 'rejected'],
    default: 'pending'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: {
    type: Date
  }
}, {
  timestamps: true,
  strict: false, // 允许任何字段
  // 启用虚拟字段
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.__v;
      delete ret.id;
      // 添加虚拟字段
      ret.jobId = doc.jobId;
      ret.userId = doc.userId;
      return ret;
    }
  },
  toObject: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

// 创建复合索引，确保一个用户只能申请同一个职位一次
applicationSchema.index({ jobId: 1, userId: 1 }, { unique: true, name: 'unique_application' });

// 创建其他索引提高查询性能
applicationSchema.index({ userId: 1 }, { name: 'user_index' });
applicationSchema.index({ status: 1 }, { name: 'status_index' });
applicationSchema.index({ jobId: 1, status: 1 }, { name: 'job_status_index' });

// 添加虚拟字段获取完整的申请信息
applicationSchema.virtual('job', {
  ref: 'Job',
  localField: 'jobId',
  foreignField: '_id',
  justOne: true,
  options: { lean: true }
});

applicationSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
  options: { lean: true }
});

// 简化保存中间件
applicationSchema.pre('save', function(next) {
  console.log('🔍 保存Application验证开始...');
  
  // 确保必填字段存在
  if (!this.jobId || this.jobId.trim() === '') {
    console.error('❌ 验证失败: jobId 缺失');
    return next(new Error('职位ID不能为空'));
  }
  
  if (!this.userId || this.userId.trim() === '') {
    console.error('❌ 验证失败: userId 缺失');
    return next(new Error('用户ID不能为空'));
  }
  
  if (!this.resumeUrl || this.resumeUrl.trim() === '') {
    console.error('❌ 验证失败: resumeUrl 缺失或为空');
    return next(new Error('简历不能为空'));
  }
  
  // 确保状态值有效
  if (!['pending', 'reviewing', 'accepted', 'rejected'].includes(this.status)) {
    this.status = 'pending';
  }
  
  // 设置申请时间
  if (!this.appliedAt) {
    this.appliedAt = new Date();
  }
  
  console.log('✅ Application验证通过');
  next();
});

// 添加一个静态方法创建申请
applicationSchema.statics.createApplication = async function(applicationData) {
  try {
    console.log('📝 使用静态方法创建申请:', applicationData);
    
    // 验证必填字段
    if (!applicationData.jobId || !applicationData.userId || !applicationData.resumeUrl) {
      throw new Error('缺少必填字段: jobId, userId 或 resumeUrl');
    }
    
    const application = new this(applicationData);
    return await application.save();
  } catch (error) {
    console.error('创建申请失败:', error);
    throw error;
  }
};

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;