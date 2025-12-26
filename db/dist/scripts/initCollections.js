"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
dotenv_1.default.config();

async function initCollections() {
    try {
        console.log('🚀 开始初始化招聘系统数据库...\n');
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobs';
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('✅ 已连接到数据库: jobs\n');
        const db = mongoose_1.default.connection.db;

        console.log('📁 创建 users 集合...');
        try {
            await db.createCollection('users', {
                validator: {
                    $jsonSchema: {
                        bsonType: "object",
                        required: ["username", "email", "password"],
                        properties: {
                            username: {
                                bsonType: "string",
                                minLength: 3,
                                maxLength: 50,
                                description: "用户名，3-50个字符"
                            },
                            email: {
                                bsonType: "string",
                                pattern: "^\\S+@\\S+\\.\\S+$",
                                description: "有效的邮箱地址"
                            },
                            password: {
                                bsonType: "string",
                                minLength: 6,
                                description: "密码，至少6位"
                            },
                            phone: {
                                bsonType: "string",
                                pattern: "^1[3-9]\\d{9}$",
                                description: "手机号，11位数字"
                            },
                            role: {
                                enum: ["job_seeker", "employer", "admin"],
                                description: "用户角色"
                            },
                            isActive: {
                                bsonType: "bool",
                                description: "账户是否激活"
                            }
                        }
                    }
                }
            });
            const usersCollection = db.collection('users');
            await usersCollection.createIndex({ username: 1 }, { unique: true, name: "username_unique" });
            await usersCollection.createIndex({ email: 1 }, { unique: true, name: "email_unique" });
            await usersCollection.createIndex({ role: 1 }, { name: "role_index" });
            await usersCollection.createIndex({ "profile.expectedCity": 1 }, { name: "expectedCity_index" });
            console.log('   ✅ users 集合创建完成');
        }
        catch (error) {
            console.log('   ⚠️  users 集合已存在');
        }

        console.log('\n📁 创建 applications 集合...');
        try {
            await db.createCollection('applications', {
                validator: {
                    $jsonSchema: {
                        bsonType: "object",
                        required: ["user", "job", "status"],
                        properties: {
                            user: { bsonType: "objectId", description: "用户ID" },
                            job: { bsonType: "objectId", description: "职位ID" },
                            status: {
                                enum: ["pending", "reviewing", "accepted", "rejected", "archived"],
                                description: "申请状态"
                            },
                            appliedAt: { bsonType: "date", description: "申请时间" }
                        }
                    }
                }
            });
            const appsCollection = db.collection('applications');
            await appsCollection.createIndex({ user: 1, job: 1 }, { unique: true, name: "user_job_unique" });
            await appsCollection.createIndex({ status: 1 }, { name: "status_index" });
            await appsCollection.createIndex({ appliedAt: -1 }, { name: "appliedAt_desc" });
            await appsCollection.createIndex({ user: 1, appliedAt: -1 }, { name: "user_applications" });
            console.log('   ✅ applications 集合创建完成');
        }
        catch (error) {
            console.log('   ⚠️  applications 集合已存在');
        }

        console.log('\n📁 创建 profiles 集合...');
        try {
            await db.createCollection('profiles', {
                validator: {
                    $jsonSchema: {
                        bsonType: "object",
                        required: ["userId", "fullName", "email"],
                        properties: {
                            userId: {
                                bsonType: "objectId",
                                description: "关联的用户ID"
                            },
                            // 基本信息
                            fullName: {
                                bsonType: "string",
                                minLength: 2,
                                maxLength: 50,
                                description: "真实姓名"
                            },
                            email: {
                                bsonType: "string",
                                pattern: "^\\S+@\\S+\\.\\S+$",
                                description: "邮箱地址"
                            },
                            phone: {
                                bsonType: "string",
                                pattern: "^1[3-9]\\d{9}$",
                                description: "手机号"
                            },
                            avatar: {
                                bsonType: "string",
                                description: "头像URL"
                            },
                            gender: {
                                enum: ["male", "female", "other", "prefer_not_to_say"],
                                description: "性别"
                            },
                            birthDate: {
                                bsonType: "date",
                                description: "出生日期"
                            },
                            age: {
                                bsonType: "int",
                                minimum: 18,
                                maximum: 70,
                                description: "年龄"
                            },
                            // 教育信息
                            education: {
                                enum: ["high_school", "associate", "bachelor", "master", "phd"],
                                description: "最高学历"
                            },
                            school: {
                                bsonType: "string",
                                description: "毕业院校"
                            },
                            major: {
                                bsonType: "string",
                                description: "专业"
                            },
                            graduationYear: {
                                bsonType: "int",
                                minimum: 1970,
                                maximum: new Date().getFullYear(),
                                description: "毕业年份"
                            },
                            // 工作信息
                            currentCompany: {
                                bsonType: "string",
                                description: "当前公司"
                            },
                            currentPosition: {
                                bsonType: "string",
                                description: "当前职位"
                            },
                            workYears: {
                                bsonType: "int",
                                minimum: 0,
                                maximum: 50,
                                description: "工作年限"
                            },
                            annualSalary: {
                                bsonType: "int",
                                minimum: 0,
                                description: "年薪"
                            },
                            // 求职意向
                            jobStatus: {
                                enum: ["actively_looking", "open_to_offers", "not_looking", "employed"],
                                description: "求职状态"
                            },
                            expectedSalary: {
                                bsonType: "string",
                                description: "期望薪资范围"
                            },
                            expectedCity: {
                                bsonType: "string",
                                description: "期望工作城市"
                            },
                            expectedPositions: {
                                bsonType: "array",
                                items: { bsonType: "string" },
                                description: "期望职位"
                            },
                            // 简历文件
                            resumeFile: {
                                bsonType: "object",
                                description: "简历文件信息",
                                properties: {
                                    fileName: {
                                        bsonType: "string",
                                        description: "文件名"
                                    },
                                    fileUrl: {
                                        bsonType: "string",
                                        description: "文件URL"
                                    },
                                    fileSize: {
                                        bsonType: "int",
                                        minimum: 0,
                                        description: "文件大小（字节）"
                                    },
                                    fileType: {
                                        bsonType: "string",
                                        description: "文件类型"
                                    },
                                    uploadedAt: {
                                        bsonType: "date",
                                        description: "上传时间"
                                    },
                                    isPublic: {
                                        bsonType: "bool",
                                        description: "是否公开"
                                    }
                                }
                            },
                            // 技能
                            skills: {
                                bsonType: "array",
                                items: { bsonType: "string" },
                                description: "技能列表"
                            },
                            // 个人简介
                            bio: {
                                bsonType: "string",
                                maxLength: 1000,
                                description: "个人简介"
                            },
                            // 工作经验
                            workExperience: {
                                bsonType: "array",
                                description: "工作经验",
                                items: {
                                    bsonType: "object",
                                    properties: {
                                        company: { bsonType: "string" },
                                        position: { bsonType: "string" },
                                        startDate: { bsonType: "date" },
                                        endDate: { bsonType: "date" },
                                        isCurrent: { bsonType: "bool" },
                                        description: { bsonType: "string" }
                                    }
                                }
                            },
                            // 项目经验
                            projects: {
                                bsonType: "array",
                                description: "项目经验",
                                items: {
                                    bsonType: "object",
                                    properties: {
                                        name: { bsonType: "string" },
                                        role: { bsonType: "string" },
                                        description: { bsonType: "string" },
                                        technologies: {
                                            bsonType: "array",
                                            items: { bsonType: "string" }
                                        }
                                    }
                                }
                            },
                            // 教育经历
                            educationHistory: {
                                bsonType: "array",
                                description: "教育经历",
                                items: {
                                    bsonType: "object",
                                    properties: {
                                        school: { bsonType: "string" },
                                        degree: { bsonType: "string" },
                                        major: { bsonType: "string" },
                                        startDate: { bsonType: "date" },
                                        endDate: { bsonType: "date" }
                                    }
                                }
                            },
                            // 时间戳
                            createdAt: {
                                bsonType: "date",
                                description: "创建时间"
                            },
                            updatedAt: {
                                bsonType: "date",
                                description: "更新时间"
                            }
                        }
                    }
                }
            });
            
            const profilesCollection = db.collection('profiles');
            
            // 创建索引
            await profilesCollection.createIndex({ userId: 1 }, { unique: true, name: "userId_unique" });
            await profilesCollection.createIndex({ email: 1 }, { unique: true, name: "email_unique" });
            await profilesCollection.createIndex({ phone: 1 }, { unique: true, sparse: true, name: "phone_unique" });
            await profilesCollection.createIndex({ expectedCity: 1 }, { name: "expectedCity_index" });
            await profilesCollection.createIndex({ education: 1 }, { name: "education_index" });
            await profilesCollection.createIndex({ workYears: 1 }, { name: "workYears_index" });
            await profilesCollection.createIndex({ skills: 1 }, { name: "skills_index" });
            await profilesCollection.createIndex({ fullName: "text", skills: "text", bio: "text" }, { 
                name: "search_text",
                weights: { fullName: 10, skills: 5, bio: 3 }
            });
            
            console.log('   ✅ profiles 集合创建完成');
        } catch (error) {
            console.log('   ⚠️  profiles 集合已存在');
        }

        console.log('\n📁 优化 jobs 集合索引...');
        const jobsCollection = db.collection('jobs');
        const jobsIndexes = [
            { key: { jobTitle: "text", companyName: "text", location: "text" }, name: "search_text", options: { weights: { jobTitle: 10, companyName: 5, location: 3 } } },
            { key: { location: 1 }, name: "location_index" },
            { key: { salary: 1 }, name: "salary_index" },
            { key: { publishDate: -1 }, name: "publishDate_desc" },
            { key: { companyName: 1 }, name: "companyName_index" },
            { key: { jobType: 1 }, name: "jobType_index" },
            { key: { experience: 1 }, name: "experience_index" },
            { key: { education: 1 }, name: "education_index" }
        ];
        for (const indexConfig of jobsIndexes) {
            try {
                if (indexConfig.name === "search_text") {
                    await jobsCollection.createIndex(indexConfig.key, { name: indexConfig.name, ...(indexConfig.options || {}) });
                }
                else {
                    await jobsCollection.createIndex(indexConfig.key, { name: indexConfig.name });
                }
                console.log(`   ✅ 创建索引: ${indexConfig.name}`);
            }
            catch (error) {
                console.log(`   ⚠️  索引已存在: ${indexConfig.name}`);
            }
        }

        console.log('\n👤 创建示例用户数据...');
        const usersCollection = db.collection('users');
        const userCount = await usersCollection.countDocuments();
        if (userCount === 0) {
            const salt = await bcryptjs_1.default.genSalt(10);
            const hashedPassword = await bcryptjs_1.default.hash('password123', salt);
            const sampleUsers = [
                {
                    username: "jobseeker1",
                    email: "seeker1@example.com",
                    password: hashedPassword,
                    phone: "13800138001",
                    role: "job_seeker",
                    isActive: true,
                    profile: {
                        fullName: "张三",
                        gender: "male",
                        birthDate: new Date("1995-05-15"),
                        identity: "in_service",
                        education: "bachelor",
                        workYears: 3,
                        expectedSalary: "8000-12000元",
                        expectedCity: "北京",
                        skills: ["JavaScript", "React", "Node.js", "TypeScript"],
                        bio: "前端开发工程师，3年经验，熟悉React和Vue"
                    },
                    contact: {
                        wechat: "zhangsan123",
                        qq: "123456789"
                    },
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    username: "jobseeker2",
                    email: "seeker2@example.com",
                    password: hashedPassword,
                    phone: "13800138002",
                    role: "job_seeker",
                    isActive: true,
                    profile: {
                        fullName: "李四",
                        gender: "female",
                        birthDate: new Date("1998-08-20"),
                        identity: "fresh_graduate",
                        education: "master",
                        workYears: 0,
                        expectedSalary: "6000-8000元",
                        expectedCity: "上海",
                        skills: ["Java", "Spring Boot", "MySQL", "Redis"],
                        bio: "应届硕士毕业生，计算机科学专业"
                    },
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    username: "employer1",
                    email: "hr@techcompany.com",
                    password: hashedPassword,
                    phone: "13800138003",
                    role: "employer",
                    isActive: true,
                    profile: {
                        fullName: "王经理",
                        gender: "male",
                        birthDate: new Date("1985-03-10"),
                        identity: "in_service",
                        education: "master",
                        workYears: 10,
                        company: "科技有限公司",
                        position: "人力资源经理"
                    },
                    companyInfo: {
                        name: "科技有限公司",
                        industry: "互联网",
                        size: "100-499人",
                        location: "北京朝阳区"
                    },
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    username: "admin",
                    email: "admin@recruitment.com",
                    password: hashedPassword,
                    role: "admin",
                    isActive: true,
                    profile: {
                        fullName: "系统管理员",
                        gender: "male"
                    },
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ];
            await usersCollection.insertMany(sampleUsers);
            console.log(`   ✅ 创建了 ${sampleUsers.length} 个示例用户`);
            const createdUsers = await usersCollection.find({}, {
                projection: { username: 1, email: 1, role: 1, "profile.fullName": 1 }
            }).toArray();
            console.log('\n   创建的用户列表:');
            createdUsers.forEach((user) => {
                console.log(`     - ${user.username} (${user.profile.fullName}) - ${user.role}`);
            });
        }
        else {
            console.log(`   ⚠️  已有 ${userCount} 个用户，跳过创建示例数据`);
        }

        console.log('\n👤 创建示例个人信息数据...');
        const profilesCollection = db.collection('profiles');
        const profileCount = await profilesCollection.countDocuments();

        if (profileCount === 0) {
            // 获取所有用户
            const allUsers = await usersCollection.find({}).toArray();
            
            const sampleProfiles = allUsers.map(user => {
                const profile = {
                    userId: user._id,
                    fullName: user.profile?.fullName || user.username,
                    email: user.email,
                    phone: user.phone || "",
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
                    gender: user.profile?.gender || "male",
                    birthDate: user.profile?.birthDate || new Date("1990-01-01"),
                    age: new Date().getFullYear() - new Date(user.profile?.birthDate || "1990-01-01").getFullYear(),
                    education: user.profile?.education || "bachelor",
                    school: "清华大学",
                    major: "计算机科学",
                    graduationYear: 2018,
                    currentCompany: user.profile?.company || "",
                    currentPosition: user.profile?.position || "",
                    workYears: user.profile?.workYears || 3,
                    annualSalary: 200000,
                    jobStatus: "actively_looking",
                    expectedSalary: user.profile?.expectedSalary || "15000-25000元",
                    expectedCity: user.profile?.expectedCity || "北京",
                    expectedPositions: ["软件工程师", "前端开发", "后端开发"],
                    skills: user.profile?.skills || ["JavaScript", "TypeScript", "React"],
                    bio: user.profile?.bio || "热爱编程，追求技术卓越",
                    // 简历文件示例
                    resumeFile: {
                        fileName: `resume_${user.username}.pdf`,
                        fileUrl: `/uploads/resumes/resume_${user.username}.pdf`,
                        fileSize: 204800, // 200KB
                        fileType: "application/pdf",
                        uploadedAt: new Date(),
                        isPublic: true
                    },
                    // 工作经验
                    workExperience: [
                        {
                            company: "科技有限公司",
                            position: "前端开发工程师",
                            startDate: new Date("2020-03-01"),
                            endDate: new Date("2023-12-31"),
                            isCurrent: true,
                            description: "负责公司前端项目开发，参与产品设计和优化"
                        }
                    ],
                    // 项目经验
                    projects: [
                        {
                            name: "招聘系统开发",
                            role: "前端负责人",
                            description: "全栈招聘系统开发，包含用户管理、职位搜索、简历投递等功能",
                            technologies: ["Vue.js", "TypeScript", "Node.js", "MongoDB"]
                        }
                    ],
                    // 教育经历
                    educationHistory: [
                        {
                            school: "清华大学",
                            degree: "本科",
                            major: "计算机科学与技术",
                            startDate: new Date("2014-09-01"),
                            endDate: new Date("2018-06-30")
                        }
                    ],
                    createdAt: new Date(),
                    updatedAt: new Date()
                };
                
                return profile;
            });
            
            await profilesCollection.insertMany(sampleProfiles);
            console.log(`   ✅ 创建了 ${sampleProfiles.length} 个个人信息记录`);
        }

        console.log('\n📄 创建示例申请记录...');
        const applicationsCollection = db.collection('applications');
        const appCount = await applicationsCollection.countDocuments();
        if (appCount === 0) {
            const jobSeekers = await usersCollection.find({ role: "job_seeker" }).limit(2).toArray();
            const someJobs = await jobsCollection.find({}).limit(4).toArray();
            if (jobSeekers.length > 0 && someJobs.length > 0) {
                const sampleApplications = [];
                if (jobSeekers[0]) {
                    sampleApplications.push({
                        user: jobSeekers[0]._id,
                        job: someJobs[0]._id,
                        status: "pending",
                        appliedAt: new Date(),
                        coverLetter: "我对这个职位非常感兴趣，我的技能与职位要求高度匹配。",
                        resumeVersion: "2024-01-v1",
                        createdAt: new Date(),
                        updatedAt: new Date()
                    }, {
                        user: jobSeekers[0]._id,
                        job: someJobs[1]._id,
                        status: "reviewing",
                        appliedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                        reviewedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                        coverLetter: "我有相关工作经验，相信能为公司创造价值。",
                        resumeVersion: "2024-01-v1",
                        communications: [
                            {
                                type: "message",
                                content: "已收到您的申请，我们将在3个工作日内回复。",
                                sender: "employer",
                                sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                                read: true
                            }
                        ],
                        createdAt: new Date(),
                        updatedAt: new Date()
                    });
                }
                if (jobSeekers[1]) {
                    sampleApplications.push({
                        user: jobSeekers[1]._id,
                        job: someJobs[2]._id,
                        status: "accepted",
                        appliedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                        reviewedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                        coverLetter: "作为应届毕业生，我充满热情和学习能力。",
                        resumeVersion: "2024-01-v2",
                        communications: [
                            {
                                type: "interview",
                                content: "邀请您参加本周五的面试。",
                                sender: "employer",
                                sentAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
                                read: true
                            },
                            {
                                type: "offer",
                                content: "恭喜！我们决定录用您。",
                                sender: "employer",
                                sentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
                                read: true
                            }
                        ],
                        createdAt: new Date(),
                        updatedAt: new Date()
                    }, {
                        user: jobSeekers[1]._id,
                        job: someJobs[3]._id,
                        status: "rejected",
                        appliedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
                        reviewedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
                        coverLetter: "希望有机会加入贵公司。",
                        resumeVersion: "2024-01-v1",
                        reviewNotes: "经验不足",
                        createdAt: new Date(),
                        updatedAt: new Date()
                    });
                }
                if (sampleApplications.length > 0) {
                    await applicationsCollection.insertMany(sampleApplications);
                    console.log(`   ✅ 创建了 ${sampleApplications.length} 条申请记录`);
                    const statusStats = await applicationsCollection.aggregate([
                        { $group: { _id: "$status", count: { $sum: 1 } } }
                    ]).toArray();
                    console.log('\n   申请状态统计:');
                    statusStats.forEach((stat) => {
                        console.log(`     - ${stat._id}: ${stat.count} 条`);
                    });
                }
            }
            else {
                console.log('   ⚠️  没有足够的用户或职位来创建申请记录');
            }
        }
        else {
            console.log(`   ⚠️  已有 ${appCount} 条申请记录，跳过创建`);
        }

        console.log('\n📈 数据库最终状态:');
        console.log('='.repeat(60));
        const allCollections = await db.listCollections().toArray();
        for (const col of allCollections) {
            const collection = db.collection(col.name);
            const count = await collection.countDocuments();
            const indexes = await collection.indexes();
            const indexCount = indexes.length;
            console.log(`\n📁 ${col.name}:`);
            console.log(`   文档数量: ${count}`);
            console.log(`   索引数量: ${indexCount}`);
            if (count > 0) {
                const sample = await collection.findOne({});
                const fields = Object.keys(sample || {}).filter(f => !f.includes('_')).slice(0, 6);
                console.log(`   主要字段: ${fields.join(', ')}${Object.keys(sample || {}).length > 6 ? '...' : ''}`);
            }
        }
        console.log('\n' + '='.repeat(60));
        console.log('🎉 数据库初始化完成！');
        console.log('\n📊 数据库包含以下集合:');
        console.log('   1. jobs         - 招聘职位数据（已有爬虫数据）');
        console.log('   2. users        - 用户账户和个人信息');
        console.log('   3. profiles     - 详细个人信息（包含简历）');
        console.log('   4. applications - 职位申请记录');
        console.log('\n🔧 接下来可以:');
        console.log('   1. 在 MongoDB Compass 中查看数据');
        console.log('   2. 开发用户注册登录 API');
        console.log('   3. 开发职位搜索和申请功能');
        console.log('   4. 开发简历上传功能');
        
        await mongoose_1.default.disconnect();
        console.log('\n✅ MongoDB 连接已关闭');
    }
    catch (error) {
        console.error('❌ 初始化失败:', error.message);
        console.error('错误堆栈:', error.stack);
        process.exit(1);
    }
}

if (require.main === module) {
    initCollections().catch(err => {
        console.error('初始化脚本执行失败:', err);
        process.exit(1);
    });
}