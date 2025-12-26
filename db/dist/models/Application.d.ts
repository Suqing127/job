import mongoose from 'mongoose';
export interface IApplication extends mongoose.Document {
    user: mongoose.Types.ObjectId;
    job: mongoose.Types.ObjectId;
    status: 'pending' | 'reviewing' | 'accepted' | 'rejected' | 'archived';
    appliedAt: Date;
    reviewedAt?: Date;
    reviewNotes?: string;
    coverLetter?: string;
    resumeVersion?: string;
    communications?: Array<{
        type: 'message' | 'interview' | 'offer' | 'rejection';
        content: string;
        sender: 'employer' | 'applicant';
        sentAt: Date;
        read: boolean;
    }>;
}
export declare const Application: mongoose.Model<IApplication, {}, {}, {}, mongoose.Document<unknown, {}, IApplication, {}, {}> & IApplication & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Application.d.ts.map