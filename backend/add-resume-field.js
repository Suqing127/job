// backend/add-resume-field.js
const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

async function addResumeField() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/job-portal');
        console.log('✅ 数据库连接成功');
        
        // 直接使用 MongoDB 驱动，不依赖模型
        const db = mongoose.connection.db;
        
        // 添加 resumeUrl 字段
        const result = await db.collection('users').updateMany(
            { resumeUrl: { $exists: false } },
            { $set: { resumeUrl: "" } }
        );
        
        console.log(`✅ 已为 ${result.modifiedCount} 个用户添加 resumeUrl 字段`);
        
        // 验证
        const sample = await db.collection('users').findOne({});
        console.log('🔍 用户示例:');
        console.log({
            username: sample?.username,
            resumeUrl: sample?.resumeUrl || '空'
        });
        
        await mongoose.disconnect();
        console.log('✅ 完成');
    } catch (error) {
        console.error('❌ 失败:', error);
    }
}

addResumeField();