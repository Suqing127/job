"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const UserSchema = new mongoose_1.default.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, '请输入有效的邮箱地址']
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    phone: {
        type: String,
        match: [/^1[3-9]\d{9}$/, '请输入有效的手机号']
    },
    role: {
        type: String,
        enum: ['job_seeker', 'employer', 'admin'],
        default: 'job_seeker'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    profile: {
        fullName: String,
        gender: {
            type: String,
            enum: ['male', 'female', 'other']
        },
        birthDate: Date,
        identity: {
            type: String,
            enum: ['fresh_graduate', 'in_service', 'left_job', 'intern', 'other']
        },
        education: {
            type: String,
            enum: ['high_school', 'associate', 'bachelor', 'master', 'doctor', 'other']
        },
        workYears: Number,
        expectedSalary: String,
        expectedCity: String,
        skills: [String],
        bio: String,
        company: String,
        position: String
    },
    contact: {
        wechat: String,
        qq: String,
        linkedin: String,
        github: String
    },
    resume: {
        fileName: String,
        filePath: String,
        fileSize: Number,
        uploadDate: Date,
        isPublic: {
            type: Boolean,
            default: false
        }
    },
    companyInfo: {
        name: String,
        industry: String,
        size: String,
        location: String,
        description: String
    }
}, {
    timestamps: true,
    collection: 'users'
});
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password'))
        return next();
    try {
        const salt = await bcryptjs_1.default.genSalt(10);
        this.password = await bcryptjs_1.default.hash(this.password, salt);
        next();
    }
    catch (error) {
        next(error);
    }
});
UserSchema.methods.comparePassword = async function (candidatePassword) {
    return bcryptjs_1.default.compare(candidatePassword, this.password);
};
exports.User = mongoose_1.default.model('User', UserSchema);
//# sourceMappingURL=User.js.map