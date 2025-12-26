// backend/fixJobUserIds.js
const mongoose = require('mongoose');
require('dotenv').config();

async function fixJobUserIds() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobs', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('数据库连接成功');
    
    const Job = require('./src/models/Job');
    const User = require('./src/models/User');
    
    // 找到所有没有userId的职位
    const jobs = await Job.find({ userId: { $exists: false } });
    console.log(`找到 ${jobs.length} 个没有userId的职位`);
    
    // 找到用户
    const users = await User.find({ role: 'employer' });
    console.log(`找到 ${users.length} 个招聘方用户`);
    
    // 为每个职位分配userId
    let updatedCount = 0;
    for (const job of jobs) {
      // 尝试根据公司名称找到对应的用户
      const user = users.find(u => u.username === job.companyName || u.email.includes('zhaopin'));
      
      if (user) {
        job.userId = user._id;
        await job.save();
        updatedCount++;
        console.log(`更新职位 ${job.jobTitle} 的userId: ${user._id}`);
      }
    }
    
    console.log(`成功更新了 ${updatedCount} 个职位的userId字段`);
    
    process.exit(0);
  } catch (error) {
    console.error('修复失败:', error);
    process.exit(1);
  }
}

fixJobUserIds();