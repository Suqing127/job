require('dotenv').config();
const mongoose = require('mongoose');

async function checkDatabase() {
  try {
    console.log('🔍 检查数据库连接...');
    
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jobs';
    console.log('连接字符串:', uri);
    
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ 数据库连接成功');
    
    // 获取数据库信息
    const db = mongoose.connection.db;
    const dbName = db.databaseName;
    console.log(`📊 数据库名称: ${dbName}`);
    
    // 列出所有集合
    const collections = await db.listCollections().toArray();
    console.log('\n📂 数据库中的集合:');
    collections.forEach(collection => {
      console.log(`  - ${collection.name}`);
    });
    
    // 检查 jobs 集合
    if (collections.some(c => c.name === 'jobs')) {
      const jobCount = await db.collection('jobs').countDocuments();
      console.log(`\n💼 jobs 集合文档数量: ${jobCount}`);
      
      if (jobCount > 0) {
        // 获取样本数据
        const sample = await db.collection('jobs').findOne({});
        console.log('\n📄 样本文档结构:');
        console.log(JSON.stringify(sample, null, 2));
        
        // 显示前5个职位的标题
        const jobs = await db.collection('jobs')
          .find({})
          .limit(5)
          .project({ jobTitle: 1, companyName: 1, salary: 1, _id: 0 })
          .toArray();
        
        console.log('\n📋 前5个职位:');
        jobs.forEach((job, index) => {
          console.log(`${index + 1}. ${job.jobTitle || '无标题'} - ${job.companyName || '未知'} (${job.salary || '未设置'})`);
        });
      }
    }
    
    // 检查 users 集合
    if (collections.some(c => c.name === 'users')) {
      const userCount = await db.collection('users').countDocuments();
      console.log(`\n👥 users 集合文档数量: ${userCount}`);
    }
    
    await mongoose.disconnect();
    console.log('\n✅ 数据库检查完成');
    
  } catch (error) {
    console.error('❌ 数据库检查失败:', error.message);
    process.exit(1);
  }
}

checkDatabase();