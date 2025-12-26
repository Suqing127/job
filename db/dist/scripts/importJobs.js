"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
const Job_1 = require("../models/Job");
const database_1 = __importDefault(require("../utils/database"));
dotenv_1.default.config();
async function importJobs() {
    try {
        await database_1.default.connect();
        const spiderDir = path_1.default.join(__dirname, '../../../job-spider');
        const jobsFile = path_1.default.join(spiderDir, 'jobs.json');
        if (!fs_1.default.existsSync(jobsFile)) {
            console.error('❌ 找不到jobs.json文件');
            process.exit(1);
        }
        const jobsData = JSON.parse(fs_1.default.readFileSync(jobsFile, 'utf-8'));
        console.log(`📊 读取到 ${jobsData.length} 条职位数据`);
        let imported = 0;
        let updated = 0;
        let failed = 0;
        for (const jobData of jobsData) {
            try {
                const jobId = extractJobId(jobData.detailUrl);
                const existingJob = await Job_1.Job.findOne({ jobId });
                if (existingJob) {
                    Object.assign(existingJob, jobData);
                    existingJob.lastCrawledAt = new Date();
                    await existingJob.save();
                    updated++;
                }
                else {
                    const job = new Job_1.Job({
                        ...jobData,
                        jobId,
                        isActive: true,
                        publishDate: jobData.publishDate || new Date(),
                        viewCount: 0,
                        applyCount: 0
                    });
                    await job.save();
                    imported++;
                }
                if ((imported + updated + failed) % 100 === 0) {
                    console.log(`进度: ${imported + updated + failed}/${jobsData.length}`);
                }
            }
            catch (error) {
                console.error(`导入失败: ${jobData.jobTitle}`, error.message);
                failed++;
            }
        }
        console.log('\n✅ 数据导入完成');
        console.log(`   新增: ${imported} 条`);
        console.log(`   更新: ${updated} 条`);
        console.log(`   失败: ${failed} 条`);
        console.log(`   总计: ${imported + updated} 条`);
        await database_1.default.disconnect();
    }
    catch (error) {
        console.error('❌ 导入过程中出错:', error);
        process.exit(1);
    }
}
function extractJobId(detailUrl) {
    const match = detailUrl.match(/jobdetail\/([^\/?]+)/);
    if (match) {
        return match[1].split('.htm')[0];
    }
    return Date.now().toString();
}
if (require.main === module) {
    importJobs();
}
//# sourceMappingURL=importJobs.js.map