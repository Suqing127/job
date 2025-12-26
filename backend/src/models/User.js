// backend/src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, '用户名不能为空'],
        unique: true,
        trim: true,
        minlength: [3, '用户名至少3个字符'],
        maxlength: [50, '用户名不能超过50个字符']
    },
    email: {
        type: String,
        required: [true, '邮箱不能为空'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, '请输入有效的邮箱地址']
    },
    password: {
        type: String,
        required: [true, '密码不能为空'],
        minlength: [6, '密码至少6个字符']
    },
    role: {
        type: String,
        enum: {
            values: ['job_seeker', 'employer', 'admin'],
            message: '角色必须是 job_seeker, employer 或 admin'
        },
        default: 'job_seeker'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    phone: String,
    avatar: {
        type: String,
        default: ''
    },
    // 添加这个字段！！！
    resumeUrl: {
        type: String,
        default: ''
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// 添加虚拟属性获取完整的头像URL
userSchema.virtual('avatarUrl').get(function() {
    if (!this.avatar) {
        return 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png';
    }
    
    // 如果已经是完整URL，直接返回
    if (this.avatar.startsWith('http')) {
        return this.avatar;
    }
    
    // 否则拼接完整URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    return `${baseUrl}${this.avatar}`;
});

// 添加虚拟属性获取完整的简历URL
userSchema.virtual('resumeUrlFull').get(function() {
    if (!this.resumeUrl) return null;
    
    // 如果已经是完整URL，直接返回
    if (this.resumeUrl.startsWith('http')) {
        return this.resumeUrl;
    }
    
    // 否则拼接完整URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    return `${baseUrl}${this.resumeUrl}`;
});

// 密码加密中间件
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// 比较密码的方法
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);