const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    // 使用 jobs 数据库
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jobs';
    
    console.log('正在连接MongoDB...');
    console.log('目标数据库: jobs');
    console.log('连接字符串:', uri);
    
    const conn = await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log(`✅ MongoDB连接成功!`);
    console.log(`📊 数据库: ${conn.connection.db.databaseName}`);
    console.log(`🛰️  主机: ${conn.connection.host}:${conn.connection.port}`);
    
    // 检查数据库中的实际数据
    await checkDatabaseData();
    
    return conn;
  } catch (error) {
    console.error('❌ MongoDB连接失败:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('💡 提示: MongoDB服务可能没有启动');
      console.error('   请运行: mongod');
    }
    
    process.exit(1);
  }
};

// 检查数据库中的实际数据
const checkDatabaseData = async () => {
  try {
    // 动态导入模型
    const Job = mongoose.model('Job') || require('../models/Job');
    const User = mongoose.model('User') || require('../models/User');
    
    // 检查集合是否存在
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    console.log('\n📂 数据库中的集合:');
    collectionNames.forEach(name => {
      console.log(`  - ${name}`);
    });
    
    // 检查 jobs 集合
    if (collectionNames.includes('jobs')) {
      const jobCount = await mongoose.connection.db.collection('jobs').countDocuments();
      console.log(`\n💼 jobs 集合中的职位数量: ${jobCount}`);
      
      if (jobCount > 0) {
        // 查看前几个职位
        const sampleJobs = await mongoose.connection.db.collection('jobs')
          .find({})
          .limit(3)
          .project({
            jobTitle: 1,
            companyName: 1,
            salary: 1,
            location: 1,
            _id: 0
          })
          .toArray();
        
        console.log('\n📋 数据库中的职位示例:');
        sampleJobs.forEach((job, index) => {
          console.log(`  ${index + 1}. ${job.jobTitle || '无标题'}`);
          console.log(`     公司: ${job.companyName || '未知'}`);
          console.log(`     薪资: ${job.salary || '未设置'}`);
          console.log(`     地点: ${job.location || '未设置'}`);
          console.log('');
        });
      }
    } else {
      console.log('⚠️  数据库中不存在 jobs 集合');
    }
    
    // 检查 users 集合
    if (collectionNames.includes('users')) {
      const userCount = await mongoose.connection.db.collection('users').countDocuments();
      console.log(`👥 users 集合中的用户数量: ${userCount}`);
    }
    
  } catch (error) {
    console.error('检查数据库数据失败:', error.message);
  }
};

// 监听连接事件
mongoose.connection.on('connected', () => {
  console.log('📡 MongoDB已连接');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB连接错误:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB已断开连接');
});

// 监听进程退出事件
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('👋 MongoDB连接已关闭');
  process.exit(0);
});

module.exports = connectDB;