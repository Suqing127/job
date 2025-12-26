// db/src/scripts/importJobs.ts (完整修复版)
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Job } from '../models/Job';
import database from '../utils/database';

dotenv.config();

async function importJobs() {
  try {
    // 连接到数据库
    await database.connect();
    
    // 读取爬虫数据
    const spiderDir = path.join(__dirname, '../../../job-spider');
    const jobsFile = path.join(spiderDir, 'jobs.json');
    
    if (!fs.existsSync(jobsFile)) {
      console.error('❌ 找不到jobs.json文件');
      process.exit(1);
    }
    
    const jobsData = JSON.parse(fs.readFileSync(jobsFile, 'utf-8'));
    console.log(`📊 读取到 ${jobsData.length} 条职位数据`);
    
    // 批量导入
    let imported = 0;
    let updated = 0;
    let failed = 0;
    
    for (const jobData of jobsData) {
      try {
        // 提取jobId
        const jobId = extractJobId(jobData.detailUrl);
        
        // 检查是否已存在
        const existingJob = await Job.findOne({ jobId });
        
        if (existingJob) {
          // 更新现有记录
          Object.assign(existingJob, jobData);
          existingJob.lastCrawledAt = new Date();
          await existingJob.save();
          updated++;
        } else {
          // 创建新记录
          const job = new Job({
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
        
        // 显示进度
        if ((imported + updated + failed) % 100 === 0) {
          console.log(`进度: ${imported + updated + failed}/${jobsData.length}`);
        }
        
      } catch (error) {
        console.error(`导入失败: ${jobData.jobTitle}`, (error as Error).message);
        failed++;
      }
    }
    
    console.log('\n✅ 数据导入完成');
    console.log(`   新增: ${imported} 条`);
    console.log(`   更新: ${updated} 条`);
    console.log(`   失败: ${failed} 条`);
    console.log(`   总计: ${imported + updated} 条`);
    
    await database.disconnect();
    
  } catch (error) {
    console.error('❌ 导入过程中出错:', error);
    process.exit(1);
  }
}

function extractJobId(detailUrl: string): string {
  const match = detailUrl.match(/jobdetail\/([^\/?]+)/);
  if (match) {
    // 只取文件名部分，去掉查询参数
    return match[1].split('.htm')[0];
  }
  return Date.now().toString();
}

// 运行导入
if (require.main === module) {
  importJobs();
}