// backend/fixExistingUsers.js
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Profile = require('./src/models/Profile');

async function fixExistingUsers() {
    try {
        await mongoose.connect('mongodb://localhost:27017/jobs');
        console.log('开始修复现有用户...');
        
        const users = await User.find({});
        console.log(`找到 ${users.length} 个用户`);
        
        let createdCount = 0;
        
        for (const user of users) {
            const existingProfile = await Profile.findOne({ userId: user._id });
            
            if (!existingProfile) {
                const profile = new Profile({
                    userId: user._id,
                    fullName: user.username,
                    email: user.email,
                    phone: user.phone || '',
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
                    gender: 'male',
                    birthDate: new Date('1990-01-01'),
                    age: new Date().getFullYear() - 1990,
                    education: 'bachelor',
                    school: '',
                    major: '',
                    graduationYear: new Date().getFullYear(),
                    currentCompany: '',
                    currentPosition: '',
                    workYears: 0,
                    annualSalary: 0,
                    jobStatus: 'actively_looking',
                    expectedSalary: '面议',
                    expectedCity: '北京',
                    expectedPositions: [],
                    skills: [],
                    bio: '这个人很懒，什么都没有留下...'
                });
                
                await profile.save();
                createdCount++;
                console.log(`✅ 为用户 ${user.username} 创建个人资料`);
            }
        }
        
        console.log(`\n完成！共创建了 ${createdCount} 个个人资料`);
        process.exit(0);
    } catch (error) {
        console.error('修复失败:', error);
        process.exit(1);
    }
}

fixExistingUsers();