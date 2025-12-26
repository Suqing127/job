const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const Profile = require('../models/Profile');
const mongoose = require('mongoose');


// 根路由 - 修复 GET /api/applications 404 错误
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Applications API',
    endpoints: {
      '申请职位': 'POST /applications/jobs/:jobId/apply',
      '获取我的申请': 'GET /applications/me',
      '获取申请状态': 'GET /applications/jobs/:jobId/application-status',
      '测试路由': 'GET /applications/test'
    }
  });
});

// 测试路由
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Applications 测试路由正常',
    timestamp: new Date().toISOString()
  });
});

// 申请职位的主要路由 - 简化版本
router.post('/jobs/:jobId/apply', auth, async (req, res) => {
  console.log('\n=== 🚀 开始处理职位申请 ===');
  
  try {
    const { jobId } = req.params;
    const { coverLetter, resumeUrl } = req.body;
    const userId = req.user._id;

    console.log('📱 请求参数:', { jobId, userId, resumeUrl, coverLetter });

    // 1. 验证职位是否存在
    const job = await Job.findById(jobId);
    if (!job) {
      console.log('❌ 职位不存在:', jobId);
      return res.status(404).json({
        success: false,
        message: '职位不存在'
      });
    }
    console.log('✅ 职位存在:', job.jobTitle);

    // 2. 检查是否已经申请过
    const existingApplication = await Application.findOne({
      userId: userId.toString(),
      jobId: jobId
    });

    if (existingApplication) {
      console.log('⚠️ 用户已申请过该职位');
      return res.status(400).json({
        success: false,
        message: '您已经申请过这个职位了'
      });
    }

    // 3. 获取简历URL
    let finalResumeUrl = resumeUrl;
    console.log('📄 前端提供的简历URL:', finalResumeUrl);

    // 如果没有提供简历URL，尝试从用户信息获取
    if (!finalResumeUrl || finalResumeUrl.trim() === '') {
      console.log('🔍 尝试从用户信息获取简历...');
      const user = await User.findById(userId);
      if (user && user.resumeUrl && user.resumeUrl.trim() !== '') {
        finalResumeUrl = user.resumeUrl;
        console.log('✅ 从User获取简历:', finalResumeUrl);
      }
    }

    // 4. 验证简历URL
    if (!finalResumeUrl || finalResumeUrl.trim() === '') {
      console.log('❌ 简历URL为空');
      return res.status(400).json({
        success: false,
        message: '请先上传简历后再申请职位'
      });
    }

    // 5. 创建申请数据（确保字段类型正确）
    const applicationData = {
      jobId: jobId,  // 保持为字符串
      userId: userId.toString(),  // 转换为字符串
      resumeUrl: finalResumeUrl,
      coverLetter: coverLetter || '我对这个职位非常感兴趣，希望有机会加入贵公司。',
      status: 'pending',
      appliedAt: new Date()
    };

    console.log('📋 准备保存的申请数据:', applicationData);

    // 6. 使用静态方法创建申请
    const application = await Application.createApplication(applicationData);
    console.log('✅ 申请保存成功，ID:', application._id);

    // 7. 更新职位的申请人数
    await Job.findByIdAndUpdate(jobId, {
      $inc: { applyCount: 1 }
    });
    console.log('✅ 职位申请计数更新');

    // 8. 返回成功响应
    res.status(201).json({
      success: true,
      message: '申请成功！',
      data: {
        applicationId: application._id,
        jobId: job._id,
        jobTitle: job.jobTitle,
        companyName: job.companyName,
        appliedAt: application.appliedAt,
        resumeUrl: application.resumeUrl,
        status: application.status
      }
    });

  } catch (error) {
    console.error('\n❌ 申请职位发生错误:');
    console.error('错误名称:', error.name);
    console.error('错误消息:', error.message);
    console.error('错误代码:', error.code);
    
    // 处理不同类型的错误
    if (error.name === 'ValidationError') {
      console.error('📝 验证错误详情:', error.errors);
      return res.status(400).json({
        success: false,
        message: '数据验证失败: ' + error.message
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: '您已经申请过这个职位了'
      });
    }

    // 其他错误
    console.error('🔧 错误堆栈:', error.stack);
    res.status(500).json({
      success: false,
      message: '申请失败，请稍后重试',
      error: process.env.NODE_ENV === 'development' ? {
        name: error.name,
        message: error.message
      } : undefined
    });
  }
});

// 获取用户的所有申请 - 修复版，确保正确populate职位信息
router.get('/me', auth, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    console.log('📋 获取用户申请列表，用户ID:', userId);
    
    // 使用populate来获取完整的职位信息
    const applications = await Application.find({ userId: userId })
      .populate({
        path: 'jobId',
        select: 'jobTitle companyName companyLogo salary location jobDescription workAddress',
        model: 'Job'
      })
      .sort({ appliedAt: -1 })
      .lean();

    console.log(`✅ 找到 ${applications.length} 条申请记录`);

    // 格式化数据，确保职位信息正确传递
    const formattedApplications = applications.map(app => {
      const jobInfo = app.jobId || {};
      return {
        _id: app._id,
        jobId: jobInfo._id || app.jobId,
        userId: app.userId,
        resumeUrl: app.resumeUrl,
        coverLetter: app.coverLetter,
        status: app.status,
        appliedAt: app.appliedAt,
        reviewedAt: app.reviewedAt,
        // 职位信息
        jobTitle: jobInfo.jobTitle || '未知职位',
        companyName: jobInfo.companyName || '未知公司',
        companyLogo: jobInfo.companyLogo || '',
        salary: jobInfo.salary || '面议',
        location: jobInfo.location || '未知地点',
        jobDescription: jobInfo.jobDescription || '',
        workAddress: jobInfo.workAddress || ''
      };
    });

    // 获取总数
    const total = await Application.countDocuments({ userId: userId });

    res.json({
      success: true,
      applications: formattedApplications,
      count: formattedApplications.length,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: total,
        itemsPerPage: total
      }
    });
  } catch (error) {
    console.error('❌ 获取申请记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取申请记录失败'
    });
  }
});

// 获取用户的申请统计信息
router.get('/me/stats', auth, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    console.log('📊 获取用户申请统计，用户ID:', userId);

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
      if (stat._id) {
        statsObj[stat._id] = stat.count;
        statsObj.total += stat.count;
      }
    });

    console.log('✅ 申请统计:', statsObj);

    res.json({
      success: true,
      stats: statsObj
    });
  } catch (error) {
    console.error('❌ 获取申请统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取申请统计失败'
    });
  }
});

// 获取申请详情 - 修复版
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id.toString();
    
    console.log('🔍 获取申请详情，申请ID:', id, '用户ID:', userId);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的申请ID'
      });
    }

    const application = await Application.findOne({
      _id: id,
      userId: userId
    })
      .populate({
        path: 'jobId',
        select: 'jobTitle companyName companyLogo salary location jobDescription workAddress',
        model: 'Job'
      })
      .populate('userId', 'username email phone');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: '申请记录不存在'
      });
    }

    // 格式化响应数据
    const formattedApplication = {
      _id: application._id,
      jobId: application.jobId?._id || application.jobId,
      userId: application.userId,
      resumeUrl: application.resumeUrl,
      coverLetter: application.coverLetter,
      status: application.status,
      appliedAt: application.appliedAt,
      reviewedAt: application.reviewedAt,
      jobTitle: application.jobId?.jobTitle || '',
      companyName: application.jobId?.companyName || '',
      companyLogo: application.jobId?.companyLogo || '',
      salary: application.jobId?.salary || '',
      location: application.jobId?.location || '',
      jobDescription: application.jobId?.jobDescription || '',
      workAddress: application.jobId?.workAddress || ''
    };

    res.json({
      success: true,
      application: formattedApplication
    });
  } catch (error) {
    console.error('获取申请详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取申请详情失败'
    });
  }
});

// 获取用户对特定职位的申请状态
router.get('/jobs/:jobId/application-status', auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id.toString();

    console.log('🔍 获取申请状态，职位ID:', jobId, '用户ID:', userId);

    const application = await Application.findOne({
      userId: userId,
      jobId: jobId
    })
      .populate({
        path: 'jobId',
        select: 'jobTitle companyName',
        model: 'Job'
      });

    res.json({
      success: true,
      data: {
        hasApplied: !!application,
        application: application,
        jobId: jobId
      }
    });
  } catch (error) {
    console.error('获取申请状态失败:', error);
    res.status(500).json({
      success: false,
      message: '获取申请状态失败'
    });
  }
});

// 更新申请状态
router.patch('/:id', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    const userId = req.user._id.toString();

    console.log('🔄 更新申请状态，申请ID:', id, '用户ID:', userId, '状态:', status);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的申请ID'
      });
    }

    // 验证状态值
    if (status && !['pending', 'reviewing', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的状态值'
      });
    }

    const application = await Application.findOne({
      _id: id,
      userId: userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: '申请记录不存在'
      });
    }

    // 检查申请状态是否可以更新
    if (application.status !== 'pending' && status === 'pending') {
      return res.status(400).json({
        success: false,
        message: '只有待处理的申请可以更新为待处理状态'
      });
    }

    // 更新状态
    if (status) {
      application.status = status;
      if (status !== 'pending') {
        application.reviewedAt = new Date();
      }
    }
    
    await application.save();

    res.json({
      success: true,
      message: '申请状态更新成功',
      data: application
    });
  } catch (error) {
    console.error('更新申请状态失败:', error);
    res.status(500).json({
      success: false,
      message: '更新申请状态失败'
    });
  }
});

// 删除申请（用户取消申请）- 增强版
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id.toString();

    console.log('❌ 取消申请，申请ID:', id, '用户ID:', userId);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的申请ID'
      });
    }

    const application = await Application.findOne({
      _id: id,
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
    await Job.findByIdAndUpdate(
      application.jobId,
      { $inc: { applyCount: -1 } }
    );

    // 删除申请
    await Application.deleteOne({ _id: id });

    console.log('✅ 申请取消成功');

    res.json({
      success: true,
      message: '申请已取消'
    });
  } catch (error) {
    console.error('取消申请失败:', error);
    res.status(500).json({
      success: false,
      message: '取消申请失败'
    });
  }
});

// 获取职位申请者列表（企业用户）
router.get('/jobs/:jobId/applicants', auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id.toString();
    const { page = 1, limit = 10 } = req.query;

    console.log('👥 获取职位申请者列表，职位ID:', jobId, '用户ID:', userId);

    // 检查用户是否有权限（企业用户查看自己的职位）
    const job = await Job.findOne({ 
      _id: jobId, 
      userId: userId 
    });

    if (!job) {
      return res.status(403).json({
        success: false,
        message: '没有权限查看该职位的申请'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // 查询该职位的所有申请
    const applications = await Application.find({ jobId: jobId })
      .populate('userId', 'username email phone avatar')
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Application.countDocuments({ jobId: jobId });

    // 获取申请者的个人资料信息
    const applicationsWithProfile = await Promise.all(
      applications.map(async (app) => {
        const profile = await Profile.findOne({ userId: app.userId._id });
        return {
          ...app,
          profile: profile || null
        };
      })
    );

    res.json({
      success: true,
      applications: applicationsWithProfile,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum
      },
      jobInfo: {
        jobTitle: job.jobTitle,
        companyName: job.companyName
      }
    });
  } catch (error) {
    console.error('获取职位申请错误:', error);
    res.status(500).json({
      success: false,
      message: '获取职位申请错误'
    });
  }
});

// 更新申请状态（企业用户）
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user._id.toString();

    console.log('🏢 企业更新申请状态，申请ID:', id, '状态:', status);

    // 验证状态值
    if (!['reviewing', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的状态值'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的申请ID'
      });
    }

    // 查找申请
    const application = await Application.findById(id)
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

    res.json({
      success: true,
      message: '申请状态更新成功',
      application
    });
  } catch (error) {
    console.error('更新申请状态错误:', error);
    res.status(500).json({
      success: false,
      message: '更新申请状态错误'
    });
  }
});

// 添加一个直接测试创建的路由
router.post('/test-create', auth, async (req, res) => {
  try {
    console.log('🧪 测试创建申请');
    
    const testData = {
      jobId: req.body.jobId || '694930401a9945d43993d13c',
      userId: req.user._id.toString(),
      resumeUrl: req.body.resumeUrl || 'http://localhost:3000/uploads/resumes/test.pdf',
      coverLetter: '测试申请',
      status: 'pending'
    };
    
    console.log('测试数据:', testData);
    
    const application = await Application.createApplication(testData);
    
    console.log('✅ 测试创建成功:', application._id);
    
    res.json({
      success: true,
      message: '测试创建成功',
      data: application
    });
    
  } catch (error) {
    console.error('❌ 测试创建失败:', error);
    res.status(500).json({
      success: false,
      message: error.message,
      error: process.env.NODE_ENV === 'development' ? {
        name: error.name,
        message: error.message
      } : undefined
    });
  }
});

// 调试路由：检查数据问题
router.get('/debug/check', auth, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    
    console.log('🔍 调试：检查申请数据问题');
    console.log('用户ID:', userId);
    
    // 1. 查找用户的申请
    const applications = await Application.find({ userId: userId }).lean();
    console.log('📋 找到申请记录:', applications.length);
    
    // 2. 检查每个申请的jobId
    const applicationsWithJobInfo = [];
    
    for (const app of applications) {
      console.log(`\n申请ID: ${app._id}`);
      console.log('jobId:', app.jobId);
      console.log('jobId类型:', typeof app.jobId);
      
      // 尝试获取职位信息
      let jobInfo = null;
      if (app.jobId) {
        try {
          jobInfo = await Job.findById(app.jobId).lean();
          console.log('职位信息:', jobInfo ? '找到' : '未找到');
          if (jobInfo) {
            console.log('职位标题:', jobInfo.jobTitle);
            console.log('公司名称:', jobInfo.companyName);
          }
        } catch (jobError) {
          console.error('获取职位信息错误:', jobError.message);
        }
      }
      
      applicationsWithJobInfo.push({
        application: app,
        job: jobInfo,
        hasJobId: !!app.jobId,
        isJobIdValid: mongoose.Types.ObjectId.isValid(app.jobId),
        jobInfoFound: !!jobInfo
      });
    }
    
    // 3. 检查数据库连接
    const dbStats = {
      applicationsCount: await Application.countDocuments({}),
      jobsCount: await Job.countDocuments({}),
      usersCount: await User.countDocuments({})
    };
    
    res.json({
      success: true,
      debug: {
        userId,
        applicationsCount: applications.length,
        applications: applicationsWithJobInfo,
        databaseStats: dbStats,
        sampleApplication: applications.length > 0 ? applications[0] : null
      }
    });
    
  } catch (error) {
    console.error('调试检查失败:', error);
    res.status(500).json({
      success: false,
      message: '调试检查失败',
      error: error.message
    });
  }
});

module.exports = router;
