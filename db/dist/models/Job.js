"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Job = void 0;
const mongoose_1 = require("mongoose");
const JobSchema = new mongoose_1.Schema({
    jobId: {
        type: String,
        unique: true,
        index: true
    },
    jobTitle: {
        type: String,
        required: true,
        index: true
    },
    jobDescription: String,
    experience: String,
    education: String,
    salary: String,
    location: {
        type: String,
        index: true
    },
    workAddress: String,
    poster: String,
    posterAvatar: String,
    posterAvatarLocal: String,
    companyName: {
        type: String,
        index: true
    },
    companyLogo: String,
    companyLogoLocal: String,
    companyInfo: String,
    companyIndustry: String,
    companySize: String,
    entryCompany: String,
    bonus: String,
    jobType: {
        type: String,
        enum: ['全职', '兼职', '实习'],
        default: '全职'
    },
    recruitNum: String,
    source: {
        type: String,
        default: '智联招聘'
    },
    detailUrl: {
        type: String,
        required: true
    },
    pageNum: Number,
    isActive: {
        type: Boolean,
        default: true,
        index: true
    },
    publishDate: {
        type: Date,
        default: Date.now
    },
    expiryDate: Date,
    viewCount: {
        type: Number,
        default: 0
    },
    applyCount: {
        type: Number,
        default: 0
    },
    crawledBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'CrawlTask'
    },
    lastCrawledAt: {
        type: Date,
        default: Date.now
    },
    searchText: String
}, {
    timestamps: true,
    collection: 'jobs'
});
JobSchema.index({
    jobTitle: 'text',
    jobDescription: 'text',
    companyName: 'text',
    companyIndustry: 'text',
    location: 'text'
});
JobSchema.index({ location: 1, jobType: 1, salary: 1 });
JobSchema.index({ companyName: 1, isActive: 1 });
JobSchema.index({ publishDate: -1 });
JobSchema.pre('save', function (next) {
    if (this.detailUrl && !this.jobId) {
        const match = this.detailUrl.match(/jobdetail\/([^\/]+)/);
        if (match) {
            this.jobId = match[1];
        }
    }
    next();
});
exports.Job = (0, mongoose_1.model)('Job', JobSchema);
//# sourceMappingURL=Job.js.map