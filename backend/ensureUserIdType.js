// backend/ensureUserIdType.js
const mongoose = require('mongoose');
require('dotenv').config();

async function ensureUserIdType() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobs');
    console.log('数据库连接成功');
    
    const db = mongoose.connection.db;
    
    // 找到所有有userId字段的职位
    const jobs = await db.collection('jobs').find({ userId: { $exists: true } }).toArray();
    console.log(`找到 ${jobs.length} 个有userId的职位`);
    
    let updatedCount = 0;
    
    for (const job of jobs) {
      // 如果userId是字符串，转换为ObjectId
      if (typeof job.userId === 'string' && mongoose.Types.ObjectId.isValid(job.userId)) {
        await db.collection('jobs').updateOne(
          { _id: job._id },
          { $set: { userId: new mongoose.Types.ObjectId(job.userId) } }
        );
        updatedCount++;
        console.log(`更新职位 ${job.jobTitle} 的userId为ObjectId`);
      } else if (job.userId && !(job.userId instanceof mongoose.Types.ObjectId)) {
        console.log(`职位 ${job.jobTitle} 的userId类型异常:`, typeof job.userId, job.userId);
      }
    }
    
    console.log(`✅ 成功更新了 ${updatedCount} 个职位的userId类型`);
    
    // 验证
    const sampleJobs = await db.collection('jobs').find({}).limit(3).toArray();
    sampleJobs.forEach(job => {
      console.log(`职位 ${job.jobTitle}: userId类型:`, 
        job.userId ? (job.userId instanceof mongoose.Types.ObjectId ? 'ObjectId' : typeof job.userId) : 'undefined',
        '值:', job.userId
      );
    });
    
    process.exit(0);
  } catch (error) {
    console.error('修复失败:', error);
    process.exit(1);
  }
}

ensureUserIdType();