"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/index.ts
const ZhaopinCrawler_1 = require("./crawlers/ZhaopinCrawler");
async function main() {
    console.log('===========================================');
    console.log('       智联招聘多页爬虫 + 图片下载');
    console.log('===========================================\n');
    const crawler = new ZhaopinCrawler_1.ZhaopinCrawler();
    try {
        // 目标URL
        const baseUrl = 'https://www.zhaopin.com/sou/jl489/p1';
        const targetPages = 20;
        console.log(`🎯 目标URL: ${baseUrl}`);
        console.log(`📖 爬取页数: ${targetPages}页\n`);
        console.log('⏳ 开始爬取数据并下载图片...\n');
        const startTime = Date.now();
        const jobs = await crawler.scrapePage(baseUrl, targetPages);
        const endTime = Date.now();
        console.log('\n===========================================');
        console.log('                任务完成');
        console.log('===========================================\n');
        if (jobs.length > 0) {
            // 显示最终结果
            console.log('📋 最终结果:');
            console.log(`   总耗时: ${Math.round((endTime - startTime) / 1000)} 秒`);
            console.log(`   爬取页数: ${targetPages} 页`);
            console.log(`   总职位数: ${jobs.length} 个`);
            // 显示图片保存位置
            console.log('\n📁 文件位置:');
            console.log(`   JSON数据: ${process.cwd()}\\jobs.json`);
            console.log(`   头像目录: E:\\ts\\recruitment_system\\job-spider\\posters`);
            console.log(`   Logo目录: E:\\ts\\recruitment_system\\job-spider\\companyLogo`);
            // 显示前5个职位
            console.log('\n📋 职位预览:');
            jobs.slice(0, 5).forEach((job, index) => {
                console.log(`\n${index + 1}. ${job.jobTitle}`);
                console.log(`   公司: ${job.companyName}`);
                console.log(`   薪资: ${job.salary}`);
                console.log(`   地点: ${job.location}`);
                console.log(`   经验: ${job.experience}`);
                console.log(`   头像: ${job.posterAvatarLocal ? '已下载' : '无'}`);
                console.log(`   Logo: ${job.companyLogoLocal ? '已下载' : '无'}`);
            });
            if (jobs.length > 5) {
                console.log(`\n... 还有 ${jobs.length - 5} 个职位`);
            }
        }
        else {
            console.log('⚠️  未爬取到任何数据');
        }
    }
    catch (error) {
        console.error('\n❌ 程序执行出错:', error);
    }
    finally {
        console.log('\n⏳ 按Enter键关闭浏览器...');
        const timeout = setTimeout(async () => {
            await crawler.closeBrowser();
            console.log('👋 程序结束');
            process.exit(0);
        }, 30000);
        process.stdin.once('data', async () => {
            clearTimeout(timeout);
            await crawler.closeBrowser();
            console.log('\n👋 程序结束');
            console.log('💾 数据文件: jobs.json');
            process.exit(0);
        });
    }
}
// 运行主程序
main();
