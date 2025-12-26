import { Document, Types } from 'mongoose';
export interface IJob extends Document {
    jobId: string;
    jobTitle: string;
    jobDescription: string;
    experience: string;
    education: string;
    salary: string;
    location: string;
    workAddress: string;
    poster: string;
    posterAvatar: string;
    posterAvatarLocal?: string;
    companyName: string;
    companyLogo: string;
    companyLogoLocal?: string;
    companyInfo: string;
    companyIndustry: string;
    companySize: string;
    entryCompany: string;
    bonus: string;
    jobType: '全职' | '兼职' | '实习';
    recruitNum: string;
    source: string;
    detailUrl: string;
    pageNum: number;
    isActive: boolean;
    publishDate: Date;
    expiryDate?: Date;
    viewCount: number;
    applyCount: number;
    crawledBy?: Types.ObjectId;
    lastCrawledAt: Date;
    searchText?: string;
}
export declare const Job: import("mongoose").Model<IJob, {}, {}, {}, Document<unknown, {}, IJob, {}, {}> & IJob & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Job.d.ts.map