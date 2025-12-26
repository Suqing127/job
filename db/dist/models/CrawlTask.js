"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrawlTask = void 0;
const mongoose_1 = require("mongoose");
const CrawlTaskSchema = new mongoose_1.Schema({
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
exports.CrawlTask = (0, mongoose_1.model)('CrawlTask', CrawlTaskSchema);
//# sourceMappingURL=CrawlTask.js.map