import mongoose from 'mongoose';
export interface IUser extends mongoose.Document {
    username: string;
    email: string;
    password: string;
    phone?: string;
    role: 'job_seeker' | 'employer' | 'admin';
    isActive: boolean;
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
        company?: string;
        position?: string;
    };
    contact?: {
        wechat?: string;
        qq?: string;
        linkedin?: string;
        github?: string;
    };
    resume?: {
        fileName: string;
        filePath: string;
        fileSize: number;
        uploadDate: Date;
        isPublic: boolean;
    };
    companyInfo?: {
        name: string;
        industry: string;
        size: string;
        location: string;
        description?: string;
    };
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}
export declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=User.d.ts.map