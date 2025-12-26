// 确保这行只出现一次
const mongoose = require('mongoose');
const Job = require('../models/Job');

// 解析薪资字符串函数
function parseSalary(salaryString) {
  if (!salaryString || typeof salaryString !== 'string') {
    return {
      min: null,
      max: null,
      isNegotiable: false
    };
  }

  const negotiableKeywords = ['面议', '协商', 'negotiable', '面谈', '议', '议薪'];
  const lowerSalary = salaryString.toLowerCase();
  
  for (const keyword of negotiableKeywords) {
    if (lowerSalary.includes(keyword)) {
      return {
        min: null,
        max: null,
        isNegotiable: true
      };
    }
  }

  const patterns = [
    /(\d+(?:\.\d+)?)\s*[-~至]\s*(\d+(?:\.\d+)?)(?:元|\s*元\/月|\s*月薪)?/,
    /(\d+(?:\.\d+)?)\s*[-~至]\s*(\d+(?:\.\d+)?)\s*(?:[kK]|千)/,
    /(\d+(?:\.\d+)?)\s*[-~至]\s*(\d+(?:\.\d+)?)\s*(?:万|[wW])/
  ];

  let minSalary = null;
  let maxSalary = null;

  for (const pattern of patterns) {
    const match = salaryString.match(pattern);
    if (match) {
      minSalary = parseFloat(match[1]);
      maxSalary = parseFloat(match[2]);
      
      if (salaryString.toLowerCase().includes('k') || salaryString.includes('千')) {
        minSalary *= 1000;
        maxSalary *= 1000;
      }
      
      if (salaryString.includes('万') || salaryString.toLowerCase().includes('w')) {
        minSalary *= 10000;
        maxSalary *= 10000;
      }
      
      break;
    }
  }

  if (!minSalary && !maxSalary) {
    const singleNumMatch = salaryString.match(/(\d+(?:\.\d+)?)\s*(?:[kK千]|万|[wW])?/);
    if (singleNumMatch) {
      minSalary = maxSalary = parseFloat(singleNumMatch[1]);
      
      if (salaryString.toLowerCase().includes('k') || salaryString.includes('千')) {
        minSalary *= 1000;
        maxSalary *= 1000;
      }
      if (salaryString.includes('万') || salaryString.toLowerCase().includes('w')) {
        minSalary *= 10000;
        maxSalary *= 10000;
      }
    }
  }

  return {
    min: minSalary,
    max: maxSalary,
    isNegotiable: false
  };
}
class JobController {
  // 获取职位列表
  // 修改 jobController.js 中的 getJobs 方法

  // 获取职位列表
  // backend/src/controllers/jobController.js - 修改 getJobs 方法

  async getJobs(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        location,
        salary,
        experience,
        education,
        sortBy = 'newest'  // 新增：获取排序参数
      } = req.query;
    
      const pageNum = parseInt(page);
      const limitNum = Math.min(parseInt(limit), 100);
      const skip = (pageNum - 1) * limitNum;
    
      console.log('获取职位列表参数:', { 
        page: pageNum, 
        limit: limitNum, 
        search, 
        location,
        salary,
        experience,
        education,
        sortBy  // 新增：打印排序参数
      });
    
      // 直接使用数据库的 jobs 集合
      const db = mongoose.connection.db;
    
      // 构建查询条件
      const query = {};
    
      // 搜索条件
      if (search && search.trim()) {
        query.$or = [
          { jobTitle: { $regex: search.trim(), $options: 'i' } },
          { companyName: { $regex: search.trim(), $options: 'i' } },
          { location: { $regex: search.trim(), $options: 'i' } }
        ];
      }
    
      if (location && location.trim()) {
        query.location = { $regex: location.trim(), $options: 'i' };
      }
    
      if (salary && salary.trim()) {
        query.salary = { $regex: salary.trim(), $options: 'i' };
      }
    
      if (experience && experience.trim()) {
        query.experience = { $regex: experience.trim(), $options: 'i' };
      }
    
      if (education && education.trim()) {
        query.education = { $regex: education.trim(), $options: 'i' };
      }
    
      // 动态构建排序规则
      let sortOption = {};
      switch (sortBy) {
        case 'newest':
          sortOption = { publishDate: -1, createdAt: -1 };
          break;
        case 'salary_high':
          // 按薪资降序排序（需要处理薪资字符串转换为数字）
          // 注意：这里假设薪资格式为"5000-8000元/月"，我们提取最大值进行排序
          sortOption = { salaryMax: -1, publishDate: -1 };
          break;
        case 'views':
          sortOption = { viewCount: -1, publishDate: -1 };
          break;
        case 'applications':
          sortOption = { applyCount: -1, publishDate: -1 };
          break;
        default:
          sortOption = { publishDate: -1, createdAt: -1 };
      }
    
      console.log('排序方式:', sortBy, '排序规则:', sortOption);
    
      // 如果是薪资排序，需要特殊处理
      let jobs;
      let total;
    
      if (sortBy === 'salary_high') {
        // 对于薪资排序，需要先提取薪资数字然后排序
        // 使用聚合管道处理薪资字符串
        const aggregationPipeline = [
          { $match: query },
          {
            $addFields: {
              // 提取薪资字符串中的数字部分
              salaryNum: {
                $cond: {
                  if: { $regexMatch: { input: "$salary", regex: /(\d+)/ } },
                  then: {
                    $toDouble: {
                      $arrayElemAt: [
                        {
                          $regexFindAll: { 
                            input: "$salary", 
                            regex: /(\d+(?:\.\d+)?)\s*[-~至]\s*(\d+(?:\.\d+)?)/ 
                          }
                        },
                        0
                      ]
                    }
                  },
                  else: 0
                }
              }
            }
          },
          { $sort: { salaryNum: -1, publishDate: -1 } },
          { $skip: skip },
          { $limit: limitNum },
          {
            $project: {
              salaryNum: 0  // 不在结果中显示临时字段
            }
          }
        ];
      
        const aggregationResult = await db.collection('jobs').aggregate(aggregationPipeline).toArray();
        jobs = aggregationResult;
      
        // 获取总数
        total = await db.collection('jobs').countDocuments(query);
      } else {
        // 其他排序方式直接使用find
        [jobs, total] = await Promise.all([
          db.collection('jobs')
            .find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(limitNum)
            .toArray(),
          db.collection('jobs').countDocuments(query)
        ]);
      }
    
      console.log(`查询到 ${jobs.length} 个职位，总数: ${total}, 排序方式: ${sortBy}`);
    
      // 如果有数据，显示第一个的数据结构
      if (jobs.length > 0) {
        console.log('第一个职位数据字段:', Object.keys(jobs[0]));
        // 如果是按浏览量或申请量排序，显示相关值
        if (sortBy === 'views' || sortBy === 'applications') {
          console.log(`第一个职位${sortBy === 'views' ? '浏览量' : '申请量'}:`, 
            jobs[0][sortBy === 'views' ? 'viewCount' : 'applyCount']);
        }
      }
    
      const totalPages = Math.ceil(total / limitNum);
    
      return res.json({
        success: true,
        jobs,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        sortBy  // 返回当前排序方式给前端
      });
    
    } catch (error) {
      console.error('获取职位列表错误:', error);
      return res.status(500).json({
        success: false,
        message: '获取职位列表失败',
        error: error.message
      });
    }
  }
  
  // 获取单个职位
  async getJobById(req, res) {
    try {
      const { id } = req.params;
      
      console.log('获取职位详情 ID:', id);
      
      const db = mongoose.connection.db;
      
      // 尝试作为 ObjectId 查询
      let job;
      if (mongoose.Types.ObjectId.isValid(id)) {
        job = await db.collection('jobs').findOne({ 
          _id: new mongoose.Types.ObjectId(id)
        });
      }
      
      // 如果不是 ObjectId，作为 jobId 查询
      if (!job) {
        job = await db.collection('jobs').findOne({ jobId: id });
      }
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: '职位不存在'
        });
      }
      
      // 增加浏览量
      await db.collection('jobs').updateOne(
        { _id: job._id },
        { $inc: { viewCount: 1 } }
      );
      
      return res.json({
        success: true,
        job
      });
      
    } catch (error) {
      console.error('获取职位详情错误:', error);
      return res.status(500).json({
        success: false,
        message: '获取职位详情失败'
      });
    }
  }
  
  // 搜索职位
  async searchJobs(req, res) {
    try {
      const { keyword } = req.params;
      
      if (!keyword || keyword.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: '搜索关键字至少2个字符'
        });
      }
      
      const db = mongoose.connection.db;
      
      const jobs = await db.collection('jobs').find({
        $or: [
          { jobTitle: { $regex: keyword.trim(), $options: 'i' } },
          { companyName: { $regex: keyword.trim(), $options: 'i' } },
          { location: { $regex: keyword.trim(), $options: 'i' } },
          { jobDescription: { $regex: keyword.trim(), $options: 'i' } }
        ]
      })
      .sort({ publishDate: -1 })
      .limit(50)
      .toArray();
      
      return res.json({
        success: true,
        jobs,
        total: jobs.length
      });
      
    } catch (error) {
      console.error('搜索职位错误:', error);
      return res.status(500).json({
        success: false,
        message: '搜索职位失败'
      });
    }
  }
  
  // 增加职位浏览量
  async incrementViewCount(req, res) {
    try {
      const { id } = req.params;
      
      const db = mongoose.connection.db;
      
      const result = await db.collection('jobs').updateOne(
        { _id: new mongoose.Types.ObjectId(id) },
        { $inc: { viewCount: 1 } }
      );
      
      if (result.modifiedCount === 0) {
        return res.status(404).json({
          success: false,
          message: '职位不存在'
        });
      }
      
      return res.json({
        success: true,
        message: '浏览量更新成功'
      });
      
    } catch (error) {
      console.error('更新浏览量错误:', error);
      return res.status(500).json({
        success: false,
        message: '更新浏览量失败'
      });
    }
  }
  
  // 创建职位
  async createJob(req, res) {
    try {
      const userId = req.user._id;
      const jobData = req.body;
      
      console.log('📝 创建职位请求 - 详细日志:', {
        userId,
        body: JSON.stringify(req.body, null, 2),
        companyLogoField: jobData.companyLogo,
        hasCompanyLogo: !!jobData.companyLogo,
        allBodyFields: Object.keys(jobData),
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
      const jobId = `LOCAL_${timestamp}_${randomStr}`;
      
      // 确保有必填字段
      const requiredFields = ['jobTitle', 'jobDescription', 'salary', 'location', 'companyName'];
      for (const field of requiredFields) {
        if (!jobData[field] || jobData[field].trim() === '') {
          return res.status(400).json({
            success: false,
            message: `请填写${field}`
          });
        }
      }
      
      // 打印Logo相关调试信息
      console.log('📁 Logo调试信息:', {
        receivedCompanyLogo: jobData.companyLogo,
        receivedLogoUrl: jobData.logoUrl,
        posterAvatar: jobData.posterAvatar,
        allFields: Object.keys(jobData).filter(key => key.toLowerCase().includes('logo') || key.toLowerCase().includes('avatar'))
      });
      const parsedSalary = parseSalary(jobData.salary);
      // 创建职位
      const job = new Job({
        jobId,
        jobTitle: jobData.jobTitle,
        jobDescription: jobData.jobDescription,
        experience: jobData.experience || '1-3年',
        education: jobData.education || '大专',
        salary: jobData.salary,
        location: jobData.location,
        workAddress: jobData.workAddress || jobData.location,
        poster: jobData.poster || `${req.user.username}·HR`,
        posterAvatar: jobData.posterAvatar || req.user.avatar || '',
        companyName: jobData.companyName,
        // 修复Logo字段处理：接受多个可能的字段名
        companyLogo: jobData.companyLogo || jobData.logoUrl || jobData.logo || '',
        companyInfo: jobData.companyInfo || '',
        companyIndustry: jobData.companyIndustry || '互联网',
        companySize: jobData.companySize || '100-499人',
        bonus: jobData.bonus || '',
        jobType: jobData.jobType || '全职',
        salaryMin: parsedSalary.min,
        salaryMax: parsedSalary.max,
        salaryNegotiable: parsedSalary.isNegotiable || false,
        recruitNum: jobData.recruitNum || '若干',
         userId: new mongoose.Types.ObjectId(userId),
        isActive: true,
        publishDate: new Date(),
        viewCount: 0,
        applyCount: 0,
        source: '本站发布'
      });
      

      console.log('📊 保存的职位数据:', {
        jobId: job.jobId,
        jobTitle: job.jobTitle,
        companyName: job.companyName,
        companyLogo: job.companyLogo,
        hasCompanyLogo: !!job.companyLogo
      });
      
      await job.save();
      
      console.log('✅ 职位创建成功:', {
        jobId: job.jobId,
        jobTitle: job.jobTitle,
        company: job.companyName,
        logoStatus: job.companyLogo ? '有Logo' : '无Logo',
        logoUrl: job.companyLogo
      });
      
      return res.status(201).json({
        success: true,
        message: '职位发布成功',
        data: job
      });
      
    } catch (error) {
      console.error('❌ 创建职位失败:', error);
      
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          message: '数据验证失败: ' + error.message
        });
      }
      
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: '职位ID已存在'
        });
      }
      
      return res.status(500).json({
        success: false,
        message: error.message || '发布职位失败'
      });
    }
  }
  
  // 获取当前用户发布的职位
// jobController.js - getMyJobs 方法修改
async getMyJobs(req, res) {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 20, status } = req.query;
    
    const pageNum = parseInt(page);
    const limitNum = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * limitNum;
    
    console.log('获取用户职位列表:', {
      userId,
      page: pageNum,
      limit: limitNum,
      status
    });
    
    // 调试：查看用户ID类型
    console.log('用户ID类型:', typeof userId, '值:', userId);
    console.log('用户ID字符串:', userId.toString());
    console.log('用户ID是ObjectId?', mongoose.Types.ObjectId.isValid(userId));
    
    const db = mongoose.connection.db;
    
    // 构建查询条件 - 修正：使用ObjectId类型进行查询
    let query = {};
    
    if (mongoose.Types.ObjectId.isValid(userId)) {
      // 使用ObjectId进行查询
      query = { userId: new mongoose.Types.ObjectId(userId) };
    } else {
      // 如果是字符串，也尝试转换为ObjectId
      query = { userId: new mongoose.Types.ObjectId(userId.toString()) };
    }
    
    // 状态筛选
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }
    
    // 调试查询条件
    console.log('查询条件:', JSON.stringify(query));
    console.log('查询条件类型:', {
      userIdInQuery: query.userId,
      userIdType: typeof query.userId,
      isObjectId: query.userId instanceof mongoose.Types.ObjectId
    });
    
    // 执行查询
    const [jobs, total] = await Promise.all([
      db.collection('jobs')
        .find(query)
        .sort({ publishDate: -1 })
        .skip(skip)
        .limit(limitNum)
        .toArray(),
      db.collection('jobs').countDocuments(query)
    ]);
    
    console.log(`用户 ${userId} 有 ${jobs.length} 个职位，总数: ${total}`);
    
    // 处理Logo URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    jobs.forEach(job => {
      if (job.companyLogo && !job.companyLogo.startsWith('http')) {
        job.companyLogo = `${baseUrl}${job.companyLogo}`;
      }
    });
    
    const totalPages = Math.ceil(total / limitNum);
    
    return res.json({
      success: true,
      jobs,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages
    });
    
  } catch (error) {
    console.error('获取用户职位列表错误:', error);
    return res.status(500).json({
      success: false,
      message: '获取职位列表失败',
      error: error.message
    });
  }
}
  
  // 更新职位
  async updateJob(req, res) {
    try {
      const { id } = req.params;
      const jobData = req.body;
      const userId = req.user._id;
      
      console.log('更新职位请求:', {
        jobId: id,
        userId,
        updateData: jobData
      });
      
      const db = mongoose.connection.db;
      
      // 查找职位
      let job;
      if (mongoose.Types.ObjectId.isValid(id)) {
        job = await db.collection('jobs').findOne({ 
          _id: new mongoose.Types.ObjectId(id),
          userId: new mongoose.Types.ObjectId(userId)
        });
      } else {
        job = await db.collection('jobs').findOne({ 
          jobId: id,
          userId: new mongoose.Types.ObjectId(userId)
        });
      }
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: '职位不存在或无权修改'
        });
      }
      
      // 构建更新数据
      const updateData = {
        ...jobData,
        updatedAt: new Date()
      };
      
      // 处理薪资范围
      if (jobData.salary) {
        const salaryMatch = jobData.salary.match(/(\d+(?:\.\d+)?)\s*[-~至]\s*(\d+(?:\.\d+)?)/);
        if (salaryMatch) {
          updateData.salaryMin = parseFloat(salaryMatch[1]);
          updateData.salaryMax = parseFloat(salaryMatch[2]);
        }
      }
      
      // 执行更新
      const result = await db.collection('jobs').updateOne(
        { _id: job._id },
        { $set: updateData }
      );
      
      if (result.modifiedCount === 0) {
        return res.status(400).json({
          success: false,
          message: '更新失败'
        });
      }
      
      // 获取更新后的数据
      const updatedJob = await db.collection('jobs').findOne({ _id: job._id });
      
      // 处理Logo URL
      if (updatedJob.companyLogo && !updatedJob.companyLogo.startsWith('http')) {
        const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
        updatedJob.companyLogo = `${baseUrl}${updatedJob.companyLogo}`;
      }
      
      console.log('✅ 职位更新成功:', {
        jobId: updatedJob.jobId,
        jobTitle: updatedJob.jobTitle,
        updatedFields: Object.keys(jobData)
      });
      
      return res.json({
        success: true,
        message: '职位更新成功',
        data: updatedJob
      });
      
    } catch (error) {
      console.error('❌ 更新职位失败:', error);
      return res.status(500).json({
        success: false,
        message: '更新职位失败',
        error: error.message
      });
    }
  }
  
  // 删除职位
  async deleteJob(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      console.log('删除职位请求:', { jobId: id, userId });
      
      const db = mongoose.connection.db;
      
      // 查找职位
      let job;
      if (mongoose.Types.ObjectId.isValid(id)) {
        job = await db.collection('jobs').findOne({ 
          _id: new mongoose.Types.ObjectId(id),
          userId: new mongoose.Types.ObjectId(userId)
        });
      } else {
        job = await db.collection('jobs').findOne({ 
          jobId: id,
          userId: new mongoose.Types.ObjectId(userId)
        });
      }
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: '职位不存在或无权删除'
        });
      }
      
      // 执行删除
      const result = await db.collection('jobs').deleteOne({ _id: job._id });
      
      if (result.deletedCount === 0) {
        return res.status(400).json({
          success: false,
          message: '删除失败'
        });
      }
      
      console.log('🗑️ 职位删除成功:', {
        jobId: job.jobId,
        jobTitle: job.jobTitle
      });
      
      return res.json({
        success: true,
        message: '职位删除成功'
      });
      
    } catch (error) {
      console.error('❌ 删除职位失败:', error);
      return res.status(500).json({
        success: false,
        message: '删除职位失败',
        error: error.message
      });
    }
  }
  
  // 更新职位状态
  async updateJobStatus(req, res) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      const userId = req.user._id;
      
      console.log('更新职位状态:', { jobId: id, userId, isActive });
      
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: '状态参数错误'
        });
      }
      
      const db = mongoose.connection.db;
      
      // 查找职位
      let job;
      if (mongoose.Types.ObjectId.isValid(id)) {
        job = await db.collection('jobs').findOne({ 
          _id: new mongoose.Types.ObjectId(id),
          userId: new mongoose.Types.ObjectId(userId)
        });
      } else {
        job = await db.collection('jobs').findOne({ 
          jobId: id,
          userId: new mongoose.Types.ObjectId(userId)
        });
      }
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: '职位不存在或无权修改'
        });
      }
      
      // 更新状态
      const result = await db.collection('jobs').updateOne(
        { _id: job._id },
        { 
          $set: { 
            isActive,
            updatedAt: new Date()
          } 
        }
      );
      
      if (result.modifiedCount === 0) {
        return res.status(400).json({
          success: false,
          message: '状态更新失败'
        });
      }
      
      return res.json({
        success: true,
        message: `职位已${isActive ? '激活' : '关闭'}`
      });
      
    } catch (error) {
      console.error('❌ 更新职位状态失败:', error);
      return res.status(500).json({
        success: false,
        message: '更新状态失败',
        error: error.message
      });
    }
  }
}

module.exports = new JobController();