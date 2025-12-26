// db/src/models/User.ts
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends mongoose.Document {
  username: string;
  email: string;
  password: string;
  phone?: string;
  role: 'job_seeker' | 'employer' | 'admin';
  isActive: boolean;
  
  // 个人信息
  profile?: {
    fullName: string;
    gender: 'male' | 'female' | 'other';
    birthDate?: Date;
    identity?: 'fresh_graduate' | 'in_service' | 'left_job' | 'intern' | 'other';
    education?: 'high_school' | 'associate' | 'bachelor' | 'master' | 'doctor' | 'other';
    workYears?: number;
    expectedSalary?: string;
    expectedCity?: string;
    skills?: string[];
    bio?: string;
    company?: string;  // 对雇主用户
    position?: string; // 对雇主用户
  };
  
  // 联系方式（除了手机）
  contact?: {
    wechat?: string;
    qq?: string;
    linkedin?: string;
    github?: string;
  };
  
  // 简历附件
  resume?: {
    fileName: string;
    filePath: string;
    fileSize: number;
    uploadDate: Date;
    isPublic: boolean;
  };
  
  // 公司信息（对雇主用户）
  companyInfo?: {
    name: string;
    industry: string;
    size: string;
    location: string;
    description?: string;
  };
  
  // 时间戳
  createdAt: Date;
  updatedAt: Date;
  
  // 方法
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new mongoose.Schema<IUser>({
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

// 密码加密中间件
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// 密码比较方法
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model<IUser>('User', UserSchema);