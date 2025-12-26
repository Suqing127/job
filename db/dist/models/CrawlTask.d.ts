import { Document } from 'mongoose';
export interface ICrawlTask extends Document {
    name: string;
    url: string;
    pages: number;
    status: 'pending' | 'running' | 'completed' | 'failed';
    startedAt?: Date;
    completedAt?: Date;
    totalJobs: number;
    newJobs: number;
    updatedJobs: number;
    failedJobs: number;
    error?: string;
    logs: string[];
}
export declare const CrawlTask: import("mongoose").Model<ICrawlTask, {}, {}, {}, Document<unknown, {}, ICrawlTask, {}, {}> & ICrawlTask & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=CrawlTask.d.ts.map