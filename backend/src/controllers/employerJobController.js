// backend/src/controllers/employerJobController.js
const mongoose = require('mongoose');
const Job = require('../models/Job');
const User = require('../models/User');

const employerJobController = {
  // 创建职位
  async createJob(req, res) {
    try {
      const userId = req.user._id;
      const jobData = req.body;
      
      console.log('📝 创建职位 - 详细日志:', {
        userId,
        body: jobData,
        userInfo: {
          username: req.user.username,
          role: req.user.role,
          avatar: req.user.avatar
        }
      });
      
      // 验证用户是否为招聘者
      if (req.user.role !== 'employer') {
        return res.status(403).json({
          success: false,
          message: '只有招聘者才能发布职位'
        });
      }
      
      // 生成唯一的jobId
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
      const jobId = `JOB_${timestamp}_${randomStr}`;
      
      // 创建职位 - 确保userId保存为ObjectId
      const job = new Job({
        ...jobData,
        jobId,
        userId: new mongoose.Types.ObjectId(userId), // 确保是ObjectId类型
        posterAvatar: req.user.avatar || '',
        publishDate: new Date(),
        isActive: true,
        viewCount: 0,
        applyCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await job.save();
      
      console.log('✅ 职位创建成功:', {
        _id: job._id,
        jobId: job.jobId,
        jobTitle: job.jobTitle,
        userId: job.userId
      });
      
      res.status(201).json({
        success: true,
        message: '职位发布成功',
        data: job
      });
      
    } catch (error) {
      console.error('❌ 创建职位失败:', error);
      res.status(500).json({
        success: false,
        message: error.message || '发布职位失败'
      });
    }
  },
  
  // 获取用户发布的职位 - 修复版
  async getMyJobs(req, res) {
    try {
      const userId = req.user._id;
      
      console.log('🔍 获取用户职位 - 详细日志:', {
        userId,
        userIdType: typeof userId,
        isObjectId: mongoose.Types.ObjectId.isValid(userId),
        username: req.user.username,
        role: req.user.role
      });
      
      // 构建查询条件 - 确保使用正确的ObjectId类型
      let queryUserId;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        queryUserId = new mongoose.Types.ObjectId(userId);
      } else {
        queryUserId = new mongoose.Types.ObjectId(userId.toString());
      }
      
      console.log('📊 查询条件:', {
        queryUserId,
        queryUserIdType: typeof queryUserId,
        isObjectId: queryUserId instanceof mongoose.Types.ObjectId
      });
      
      // 执行查询
      const jobs = await Job.find({ userId: queryUserId })
        .sort({ publishDate: -1 });
      
      console.log(`✅ 找到 ${jobs.length} 个职位`);
      
      // 如果有数据，显示第一条的结构
      if (jobs.length > 0) {
        console.log('📋 第一条职位数据:', {
          _id: jobs[0]._id,
          jobId: jobs[0].jobId,
          jobTitle: jobs[0].jobTitle,
          userId: jobs[0].userId,
          userIdType: typeof jobs[0].userId,
          isActive: jobs[0].isActive,
          companyName: jobs[0].companyName
        });
      }
      
      // 处理Logo URL
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      const processedJobs = jobs.map(job => {
        const jobObj = job.toObject ? job.toObject() : job;
        
        if (jobObj.companyLogo && !jobObj.companyLogo.startsWith('http')) {
          jobObj.companyLogo = `${baseUrl}${jobObj.companyLogo}`;
        }
        
        return jobObj;
      });
      
      res.json({
        success: true,
        count: processedJobs.length,
        data: processedJobs
      });
      
    } catch (error) {
      console.error('❌ 获取用户职位失败:', error);
      res.status(500).json({
        success: false,
        message: '获取职位列表失败',
        error: error.message
      });
    }
  },
  
  // 更新职位
  async updateJob(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const userId = req.user._id;
      
      console.log('🔄 更新职位请求:', {
        jobId: id,
        userId,
        updateData: updateData
      });
      
      // 构建查询条件 - 确保使用正确的ObjectId类型
      let queryUserId;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        queryUserId = new mongoose.Types.ObjectId(userId);
      } else {
        queryUserId = new mongoose.Types.ObjectId(userId.toString());
      }
      
      // 查找职位并验证所有者
      const job = await Job.findOne({ 
        _id: id, 
        userId: queryUserId 
      });
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: '职位不存在或无权修改'
        });
      }
      
      // 更新职位
      const updatedJob = await Job.findByIdAndUpdate(
        id,
        { 
          ...updateData, 
          updatedAt: new Date() 
        },
        { new: true }
      );
      
      console.log('✅ 职位更新成功:', {
        jobId: updatedJob.jobId,
        jobTitle: updatedJob.jobTitle
      });
      
      res.json({
        success: true,
        message: '职位更新成功',
        data: updatedJob
      });
      
    } catch (error) {
      console.error('❌ 更新职位失败:', error);
      res.status(500).json({
        success: false,
        message: error.message || '更新职位失败'
      });
    }
  },
  
  // 删除职位
  async deleteJob(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      console.log('🗑️ 删除职位请求:', { 
        jobId: id, 
        userId 
      });
      
      // 构建查询条件 - 确保使用正确的ObjectId类型
      let queryUserId;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        queryUserId = new mongoose.Types.ObjectId(userId);
      } else {
        queryUserId = new mongoose.Types.ObjectId(userId.toString());
      }
      
      // 查找职位并验证所有者
      const job = await Job.findOne({ 
        _id: id, 
        userId: queryUserId 
      });
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: '职位不存在或无权删除'
        });
      }
      
      await Job.findByIdAndDelete(id);
      
      console.log('✅ 职位删除成功:', {
        jobId: job.jobId,
        jobTitle: job.jobTitle
      });
      
      res.json({
        success: true,
        message: '职位删除成功'
      });
      
    } catch (error) {
      console.error('❌ 删除职位失败:', error);
      res.status(500).json({
        success: false,
        message: error.message || '删除职位失败'
      });
    }
  },
  
  // 获取职位详情（验证所有者）
  async getMyJobDetail(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      console.log('🔍 获取职位详情:', { 
        jobId: id, 
        userId 
      });
      
      // 构建查询条件 - 确保使用正确的ObjectId类型
      let queryUserId;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        queryUserId = new mongoose.Types.ObjectId(userId);
      } else {
        queryUserId = new mongoose.Types.ObjectId(userId.toString());
      }
      
      const job = await Job.findOne({ 
        _id: id, 
        userId: queryUserId 
      });
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: '职位不存在'
        });
      }
      
      // 处理Logo URL
      const jobObj = job.toObject ? job.toObject() : job;
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      
      if (jobObj.companyLogo && !jobObj.companyLogo.startsWith('http')) {
        jobObj.companyLogo = `${baseUrl}${jobObj.companyLogo}`;
      }
      
      res.json({
        success: true,
        data: jobObj
      });
      
    } catch (error) {
      console.error('❌ 获取职位详情失败:', error);
      res.status(500).json({
        success: false,
        message: '获取职位详情失败'
      });
    }
  },
  
  // 获取用户发布的职位统计
  async getJobStats(req, res) {
    try {
      const userId = req.user._id;
      
      // 构建查询条件 - 确保使用正确的ObjectId类型
      let queryUserId;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        queryUserId = new mongoose.Types.ObjectId(userId);
      } else {
        queryUserId = new mongoose.Types.ObjectId(userId.toString());
      }
      
      const stats = await Job.aggregate([
        { $match: { userId: queryUserId } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: { 
              $sum: { 
                $cond: [{ $eq: ["$isActive", true] }, 1, 0] 
              } 
            },
            inactive: { 
              $sum: { 
                $cond: [{ $eq: ["$isActive", false] }, 1, 0] 
              } 
            },
            totalViews: { $sum: "$viewCount" },
            totalApplications: { $sum: "$applyCount" }
          }
        }
      ]);
      
      const result = stats[0] || {
        total: 0,
        active: 0,
        inactive: 0,
        totalViews: 0,
        totalApplications: 0
      };
      
      res.json({
        success: true,
        data: result
      });
      
    } catch (error) {
      console.error('❌ 获取职位统计失败:', error);
      res.status(500).json({
        success: false,
        message: '获取统计信息失败'
      });
    }
  }
};

module.exports = employerJobController;