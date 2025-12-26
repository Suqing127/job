// db/src/models/CrawlTask.ts
import { Schema, model, Document } from 'mongoose';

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

const CrawlTaskSchema = new Schema<ICrawlTask>({
  name: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  pages: {
    type: Number,
    default: 1
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending',
    index: true
  },
  startedAt: Date,
  completedAt: Date,
  totalJobs: {
    type: Number,
    default: 0
  },
  newJobs: {
    type: Number,
    default: 0
  },
  updatedJobs: {
    type: Number,
    default: 0
  },
  failedJobs: {
    type: Number,
    default: 0
  },
  error: String,
  logs: [String]
}, {
  timestamps: true,
  collection: 'crawl_tasks'
});

export const CrawlTask = model<ICrawlTask>('CrawlTask', CrawlTaskSchema);