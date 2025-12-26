// backend/fixResumeField.js
const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' }); // 明确指定 .env 路径

// 修正路径：从当前目录（backend）引用 src/models/User
const User = require('./src/models/User');

async function fixResumeField() {
    try {
        console.log('🔍 当前工作目录:', process.cwd());
        console.log('🔍 环境变量文件:', require('path').resolve('.env'));
        console.log('🔍 User模块路径:', require('path').resolve('./src/models/User.js'));
        
        // 连接到数据库
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/job-portal';
        console.log('🔗 连接数据库:', mongoURI);
        
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        
        console.log('✅ 数据库连接成功');
        
        // 检查数据库版本
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📊 数据库集合列表:');
        collections.forEach(collection => {
            console.log(`  - ${collection.name}`);
        });
        
        // 统计用户总数
        const totalUsers = await User.countDocuments({});
        console.log(`👤 总用户数: ${totalUsers}`);
        
        // 统计需要更新的用户
        const usersWithoutResumeUrl = await User.countDocuments({ 
            resumeUrl: { $exists: false } 
        });
        
        console.log(`📊 需要添加 resumeUrl 字段的用户数: ${usersWithoutResumeUrl}`);
        
        if (usersWithoutResumeUrl > 0) {
            // 添加 resumeUrl 字段到所有用户
            const result = await User.updateMany(
                { resumeUrl: { $exists: false } },
                { $set: { resumeUrl: '' } },
                { runValidators: false }
            );
            
            console.log(`✅ 已为 ${result.modifiedCount} 个用户添加 resumeUrl 字段`);
        } else {
            console.log('✅ 所有用户都已包含 resumeUrl 字段');
        }
        
        // 验证更新结果
        const sampleUser = await User.findOne({}).select('username email avatar resumeUrl').lean();
        console.log('🔍 更新后用户示例:');
        console.log(JSON.stringify(sampleUser, null, 2));
        
        await mongoose.disconnect();
        console.log('✅ 数据库断开连接');
        process.exit(0);
        
    } catch (error) {
        console.error('❌ 修复失败:');
        console.error('错误类型:', error.constructor.name);
        console.error('错误消息:', error.message);
        console.error('堆栈:', error.stack);
        
        if (error.code === 'MODULE_NOT_FOUND') {
            console.error('\n⚠️  模块未找到，请检查：');
            console.error('1. 确保在 backend 目录下运行脚本');
            console.error('2. 确保 User.js 模型文件存在');
            console.error('3. 确保 User.js 导出了正确的模型');
        }
        
        process.exit(1);
    }
}

// 处理未捕获的异常
process.on('unhandledRejection', (err) => {
    console.error('❌ 未处理的拒绝:', err);
    process.exit(1);
});

process.on('uncaughtException', (err) => {
    console.error('❌ 未捕获的异常:', err);
    process.exit(1);
});

// 主函数调用
fixResumeField();