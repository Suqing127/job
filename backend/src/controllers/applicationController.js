// src/controllers/applicationController.js
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

class ApplicationController {
  // 申请职位
  async applyJob(req, res) {
    try {
      const { jobId } = req.params;
      const { coverLetter, resumeUrl } = req.body;
      const userId = req.user._id;
    
      console.log('申请职位:', { jobId, userId });
      console.log('请求体数据:', { coverLetter, resumeUrl });

      // 检查职位是否存在
      const job = await Job.findById(jobId);
      if (!job) {
        console.log('职位不存在:', jobId);
        return res.status(404).json({
          success: false,
          message: '职位不存在'
        });
      }

      // 检查用户是否已经申请过该职位
      const existingApplication = await Application.findOne({
        jobId: jobId,
        userId: userId
      });

      if (existingApplication) {
        console.log('用户已申请过该职位:', { jobId, userId });
        return res.status(400).json({
          success: false,
          message: '您已经申请过该职位'
        });
      }

      // 检查简历是否提供
      let finalResumeUrl = resumeUrl;
      console.log('前端提供的简历URL:', resumeUrl);

      if (!finalResumeUrl || finalResumeUrl.trim() === '') {
        console.log('前端未提供简历URL，尝试从用户信息获取...');
        // 尝试从用户信息中获取简历
        const user = await User.findById(userId);
        console.log('用户信息简历字段:', user?.resumeUrl);
        
        if (user && user.resumeUrl && user.resumeUrl.trim() !== '') {
          finalResumeUrl = user.resumeUrl;
          console.log('从用户信息获取到简历URL:', finalResumeUrl);
        } else {
          console.log('用户信息中没有简历URL');
        }
      }

      console.log('最终使用的简历URL:', finalResumeUrl);

      // 验证简历URL
      if (!finalResumeUrl || finalResumeUrl.trim() === '') {
        return res.status(400).json({
          success: false,
          message: '请先上传简历'
        });
      }

      // 创建申请
      const application = new Application({
        jobId: jobId,
        userId: userId,
        resumeUrl: finalResumeUrl,
        coverLetter: coverLetter || '',
        status: 'pending',
        appliedAt: new Date()
      });

      console.log('正在保存申请:', application);

      await application.save();

      // 增加职位的申请计数
      await Job.findByIdAndUpdate(jobId, {
        $inc: { applyCount: 1 }
      });

      console.log('申请保存成功');

      // 获取完整的申请信息
      const applicationWithDetails = await Application.findById(application._id)
        .populate('jobId', 'jobTitle companyName companyLogo salary location')
        .populate('userId', 'username email phone');

      return res.status(201).json({
        success: true,
        message: '申请成功',
        application: applicationWithDetails
      });

    } catch (error) {
      console.error('申请职位错误详情:', error);
      
      // 处理唯一索引错误
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: '您已经申请过该职位'
        });
      }

      // 处理验证错误
      if (error.name === 'ValidationError') {
        const errors = {};
        for (const field in error.errors) {
          errors[field] = error.errors[field].message;
        }
        console.log('验证错误:', errors);
        
        return res.status(400).json({
          success: false,
          message: '数据验证失败',
          errors: errors
        });
      }

      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // 获取用户的所有申请（包含分页和筛选）
  async getUserApplications(req, res) {
    try {
      const userId = req.user._id;
      const { status, page = 1, limit = 10, keyword } = req.query;

      const query = { userId: userId };
      
      // 按状态筛选
      if (status && ['pending', 'reviewing', 'accepted', 'rejected'].includes(status)) {
        query.status = status;
      }

      // 分页
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      // 构建查询管道
      const pipeline = [
        { $match: { userId: userId } },
        {
          $lookup: {
            from: 'jobs',
            localField: 'jobId',
            foreignField: '_id',
            as: 'jobInfo'
          }
        },
        { $unwind: '$jobInfo' }
      ];

      // 添加关键字搜索
      if (keyword && keyword.trim() !== '') {
        pipeline.push({
          $match: {
            $or: [
              { 'jobInfo.jobTitle': { $regex: keyword, $options: 'i' } },
              { 'jobInfo.companyName': { $regex: keyword, $options: 'i' } },
              { coverLetter: { $regex: keyword, $options: 'i' } }
            ]
          }
        });
      }

      // 添加状态筛选
      if (status && ['pending', 'reviewing', 'accepted', 'rejected'].includes(status)) {
        pipeline.push({ $match: { status: status } });
      }

      // 添加排序和分页
      pipeline.push(
        { $sort: { appliedAt: -1 } },
        { $skip: skip },
        { $limit: limitNum },
        {
          $project: {
            _id: 1,
            jobId: 1,
            userId: 1,
            resumeUrl: 1,
            coverLetter: 1,
            status: 1,
            appliedAt: 1,
            reviewedAt: 1,
            jobTitle: '$jobInfo.jobTitle',
            companyName: '$jobInfo.companyName',
            companyLogo: '$jobInfo.companyLogo',
            salary: '$jobInfo.salary',
            location: '$jobInfo.location',
            'jobInfo._id': 1
          }
        }
      );

      // 执行查询
      const applications = await Application.aggregate(pipeline);

      // 获取总数
      const countPipeline = [
        { $match: { userId: userId } },
        {
          $lookup: {
            from: 'jobs',
            localField: 'jobId',
            foreignField: '_id',
            as: 'jobInfo'
          }
        },
        { $unwind: '$jobInfo' }
      ];

      // 添加关键字搜索到总数查询
      if (keyword && keyword.trim() !== '') {
        countPipeline.push({
          $match: {
            $or: [
              { 'jobInfo.jobTitle': { $regex: keyword, $options: 'i' } },
              { 'jobInfo.companyName': { $regex: keyword, $options: 'i' } },
              { coverLetter: { $regex: keyword, $options: 'i' } }
            ]
          }
        });
      }

      // 添加状态筛选到总数查询
      if (status && ['pending', 'reviewing', 'accepted', 'rejected'].includes(status)) {
        countPipeline.push({ $match: { status: status } });
      }

      countPipeline.push({ $count: 'total' });

      const totalResult = await Application.aggregate(countPipeline);
      const total = totalResult.length > 0 ? totalResult[0].total : 0;

      return res.json({
        success: true,
        applications,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalItems: total,
          itemsPerPage: limitNum
        }
      });

    } catch (error) {
      console.error('获取申请列表错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }

  // 获取用户申请的统计信息
  async getApplicationStats(req, res) {
    try {
      const userId = req.user._id;

      const stats = await Application.aggregate([
        { $match: { userId: userId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      // 转换为更易用的格式
      const statsObj = {
        total: 0,
        pending: 0,
        reviewing: 0,
        accepted: 0,
        rejected: 0
      };

      stats.forEach(stat => {
        statsObj[stat._id] = stat.count;
        statsObj.total += stat.count;
      });

      return res.json({
        success: true,
        stats: statsObj
      });

    } catch (error) {
      console.error('获取申请统计错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }

  // 获取申请详情
  async getApplicationDetail(req, res) {
    try {
      const { applicationId } = req.params;
      const userId = req.user._id;

      const application = await Application.findOne({
        _id: applicationId,
        userId: userId
      })
        .populate('jobId', 'jobTitle companyName companyLogo salary location jobDescription workAddress')
        .populate('userId', 'username email phone');

      if (!application) {
        return res.status(404).json({
          success: false,
          message: '申请记录不存在或无权访问'
        });
      }

      return res.json({
        success: true,
        application
      });

    } catch (error) {
      console.error('获取申请详情错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }

  // 取消申请
  async cancelApplication(req, res) {
    try {
      const { applicationId } = req.params;
      const userId = req.user._id;

      console.log('取消申请请求:', { applicationId, userId });

      // 查找申请记录
      const application = await Application.findOne({
        _id: applicationId,
        userId: userId
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: '申请记录不存在'
        });
      }

      // 检查申请状态是否可以取消
      if (application.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: '只有待处理的申请可以取消'
        });
      }

      // 减少职位的申请计数
      await Job.findByIdAndUpdate(application.jobId, {
        $inc: { applyCount: -1 }
      });

      // 删除申请记录
      await application.deleteOne();

      return res.json({
        success: true,
        message: '申请已成功取消'
      });

    } catch (error) {
      console.error('取消申请错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }

  // 获取职位申请者列表（企业用户）
  async getJobApplications(req, res) {
    try {
      const { jobId } = req.params;
      const userId = req.user._id;

      // 检查用户是否有权限（企业用户查看自己的职位）
      const job = await Job.findOne({ _id: jobId, userId: userId });
      if (!job) {
        return res.status(403).json({
          success: false,
          message: '没有权限查看该职位的申请'
        });
      }

      const { page = 1, limit = 10 } = req.query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      // 查询该职位的所有申请
      const applications = await Application.find({ jobId: jobId })
        .populate('userId', 'username email phone')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limitNum);

      const total = await Application.countDocuments({ jobId: jobId });

      return res.json({
        success: true,
        applications,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalItems: total,
          itemsPerPage: limitNum
        }
      });

    } catch (error) {
      console.error('获取职位申请错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }

  // 更新申请状态（企业用户）
  async updateApplicationStatus(req, res) {
    try {
      const { applicationId } = req.params;
      const { status } = req.body;
      const userId = req.user._id;

      // 验证状态值
      if (!['reviewing', 'accepted', 'rejected'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: '无效的状态值'
        });
      }

      // 查找申请
      const application = await Application.findById(applicationId)
        .populate('jobId');

      if (!application) {
        return res.status(404).json({
          success: false,
          message: '申请记录不存在'
        });
      }

      // 检查用户是否有权限（必须是职位发布者）
      if (application.jobId.userId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: '没有权限修改该申请状态'
        });
      }

      // 更新申请状态
      application.status = status;
      application.reviewedAt = new Date();
      await application.save();

      return res.json({
        success: true,
        message: '申请状态更新成功',
        application
      });

    } catch (error) {
      console.error('更新申请状态错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
}

module.exports = new ApplicationController();