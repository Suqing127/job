// db/src/models/Application.ts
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
  
  // 沟通记录
  communications?: Array<{
    type: 'message' | 'interview' | 'offer' | 'rejection';
    content: string;
    sender: 'employer' | 'applicant';
    sentAt: Date;
    read: boolean;
  }>;
}

const ApplicationSchema = new mongoose.Schema<IApplication>({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'accepted', 'rejected', 'archived'],
    default: 'pending'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: Date,
  reviewNotes: String,
  coverLetter: String,
  resumeVersion: String,
  communications: [{
    type: {
      type: String,
      enum: ['message', 'interview', 'offer', 'rejection']
    },
    content: String,
    sender: {
      type: String,
      enum: ['employer', 'applicant']
    },
    sentAt: {
      type: Date,
      default: Date.now
    },
    read: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true,
  collection: 'applications'
});

// 确保一个用户对一个职位只能申请一次
ApplicationSchema.index({ user: 1, job: 1 }, { unique: true });

export const Application = mongoose.model<IApplication>('Application', ApplicationSchema);