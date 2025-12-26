// backend/server.js - 修正版本（在现有文件基础上修改）
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ===================== 1. 中间件配置 =====================
// CORS 配置（放在最前面）
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:8080'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
}));

// 处理预检请求
app.options('*', cors());

// 解析请求体
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务 - 修复路径
app.use('/uploads', express.static('uploads'));
app.use('/api/uploads', express.static('uploads')); // 添加这条

console.log('✅ 中间件配置完成');

// ===================== 2. 数据库连接 =====================
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobs', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB 连接成功');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB 连接错误:', err);
});

// ===================== 3. 路由加载 =====================
// 加载路由
console.log('\n=== 开始加载路由 ===');

// 1. Jobs 路由
try {
  app.use('/api/jobs', require('./src/routes/jobs'));
  console.log('1. 加载 jobs 路由...');
  console.log('✅ jobs 路由加载成功');
} catch (error) {
  console.error('❌ jobs 路由加载失败:', error.message);
}

// 2. Auth 路由
try {
  app.use('/api/auth', require('./src/routes/auth'));
  console.log('2. 加载 auth 路由...');
  console.log('✅ auth 路由加载成功');
} catch (error) {
  console.error('❌ auth 路由加载失败:', error.message);
}

// 3. Applications 路由 - 修复：添加jobs子路由
try {
  app.use('/api/applications', require('./src/routes/applications'));
  console.log('3. 加载 applications 路由...');
  console.log('✅ applications 路由加载成功');
} catch (error) {
  console.error('❌ applications 路由加载失败:', error.message);
}

// 4. Upload 路由 - 修复：确保正确的路径
try {
  app.use('/api/upload', require('./src/routes/upload'));
  console.log('4. 加载 upload 路由...');
  console.log('✅ upload 路由加载成功');
} catch (error) {
  console.error('❌ upload 路由加载失败:', error.message);
}

// 5. User 路由
try {
  app.use('/api/users', require('./src/routes/user'));
  console.log('5. 加载 user 路由...');
  console.log('✅ user 路由加载成功');
} catch (error) {
  console.error('❌ 加载 users 路由失败:', error.message);
}

// 6. Profile 路由
try {
  app.use('/api/profiles', require('./src/routes/profile'));
  console.log('6. 加载 profile 路由...');
  console.log('✅ profile 路由加载成功');
} catch (error) {
  console.error('❌ profile 路由加载失败:', error.message);
}

console.log('=== 路由加载完成 ===\n');

// ===================== 4. 测试路由 =====================
app.get('/test', (req, res) => {
    res.json({ message: '服务器正常工作' });
});

app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'API 正常工作',
        timestamp: new Date().toISOString(),
        routes: [
            '/api/jobs',
            '/api/auth',
            '/api/applications',
            '/api/upload',
            '/api/users',
            '/api/profiles'
        ]
    });
});

// 测试profiles集合
app.get('/api/test-profiles', async (req, res) => {
  try {
    const Profile = require('./src/models/Profile');
    const profiles = await Profile.find({}).limit(5);
    
    res.json({
      success: true,
      count: profiles.length,
      data: profiles
    });
  } catch (error) {
    console.error('测试失败:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 在路由加载部分之后添加测试路由
app.get('/api/applications/debug', async (req, res) => {
  try {
    const Application = require('./src/models/Application');
    const count = await Application.countDocuments({});
    
    res.json({
      success: true,
      message: 'Applications 调试信息',
      collectionExists: true,
      totalApplications: count,
      modelSchema: Application.schema.paths
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error
    });
  }
});

// 在错误处理之前添加一个简单的创建测试
app.post('/api/applications/quick-test', async (req, res) => {
  try {
    const Application = require('./src/models/Application');
    
    const testDoc = {
      jobId: 'test_job_123',
      userId: 'test_user_456',
      resumeUrl: 'http://localhost:3000/test.pdf',
      coverLetter: '快速测试',
      status: 'pending'
    };
    
    const result = await Application.create(testDoc);
    
    res.json({
      success: true,
      message: '快速测试成功',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error
    });
  }
});

// ===================== 5. 错误处理 =====================
// 404 处理
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `路由不存在: ${req.method} ${req.originalUrl}`
    });
});

// 全局错误处理
app.use((err, req, res, next) => {
    console.error('服务器错误:', err.stack);
    res.status(500).json({ 
        success: false, 
        message: '服务器内部错误',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// ===================== 6. 启动服务器 =====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
    console.log(`📊 Jobs API: http://localhost:${PORT}/api/jobs`);
    console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth`);
    console.log(`📝 Applications API: http://localhost:${PORT}/api/applications`);
    console.log(`📤 Upload API: http://localhost:${PORT}/api/upload`);
    console.log(`👤 Profile API: http://localhost:${PORT}/api/profiles`);
    console.log(`🧪 测试地址: http://localhost:${PORT}/api/test`);
});