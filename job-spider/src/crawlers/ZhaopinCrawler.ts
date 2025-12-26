// src/crawlers/ZhaopinCrawler.ts
import { BaseCrawler } from './BaseCrawler';
import { Job } from '../models/Job';
import { ImageDownloader } from '../utils/ImageDownloader';
import * as fs from 'fs';

export class ZhaopinCrawler extends BaseCrawler {
  private imageDownloader: ImageDownloader;
  
  constructor() {
    super();
    this.imageDownloader = new ImageDownloader();
  }
  
  async scrapePage(baseUrl: string, pages: number = 20): Promise<Job[]> {
    console.log('🚀 开始多页爬取智联招聘数据...');
    console.log(`📖 目标页数: ${pages}页`);
    
    if (!this.browser) {
      await this.startBrowser(false);
    }
    
    const allJobs: Job[] = [];
    const startTime = Date.now();
    
    try {
      for (let pageNum = 1; pageNum <= pages; pageNum++) {
        console.log(`\n📄 正在爬取第 ${pageNum}/${pages} 页...`);
        
        // 构建每页的URL
        const pageUrl = baseUrl.replace(/p\d+$/, `p${pageNum}`);
        
        try {
          const pageJobs = await this.scrapeSinglePage(pageUrl, pageNum);
          allJobs.push(...pageJobs);
          
          console.log(`✅ 第 ${pageNum} 页爬取完成，找到 ${pageJobs.length} 个职位`);
          console.log(`📊 累计爬取: ${allJobs.length} 个职位`);
          
          // 避免请求过快
          if (pageNum < pages) {
            const delay = Math.random() * 2000 + 1000;
            console.log(`⏳ 等待 ${Math.round(delay/1000)} 秒后继续...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
          
        } catch (pageError) {
          console.error(`❌ 第 ${pageNum} 页爬取失败:`, pageError.message);
          continue;
        }
      }
      
      // 下载所有图片
      console.log('\n🖼️  开始下载图片...');
      await this.imageDownloader.downloadJobImages(allJobs);
      
      // 保存最终数据
      this.saveFinalJson(allJobs);
      
      const endTime = Date.now();
      const duration = Math.round((endTime - startTime) / 1000);
      
      console.log(`\n🎉 所有任务完成！`);
      console.log(`⏱️  总耗时: ${duration} 秒`);
      console.log(`📈 总计爬取: ${allJobs.length} 个职位`);
      
      return allJobs;
      
    } catch (error) {
      console.error('❌ 爬取过程中出错:', error);
      // 保存已爬取的数据
      if (allJobs.length > 0) {
        this.saveFinalJson(allJobs);
      }
      return allJobs;
    }
  }
  
  private async scrapeSinglePage(url: string, pageNum: number): Promise<Job[]> {
    if (!this.page) {
      this.page = await this.browser!.newPage();
      await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    }
    
    try {
      await this.page.goto(url, {
        waitUntil: 'networkidle0',
        timeout: 30000
      });
      
      await this.page.waitForTimeout(3000);
      
      return await this.page.evaluate((currentPageNum): Job[] => {
        const jobs: Job[] = [];
        const jobCards = document.querySelectorAll('.joblist-box__item');
        
        jobCards.forEach((card, index) => {
          try {
            // 提取职位信息
            const jobTitle = card.querySelector('.jobinfo__name')?.textContent?.trim() || '';
            const salary = card.querySelector('.jobinfo__salary')?.textContent?.trim() || '面议';
            
            // 技能标签
            const skillTags = Array.from(card.querySelectorAll('.jobinfo__tag .joblist-box__item-tag'))
              .map(tag => tag.textContent?.trim() || '')
              .filter(tag => tag);
            
            // 职位要求
            const infoItems = card.querySelectorAll('.jobinfo__other-info-item');
            const location = infoItems[0]?.textContent?.trim() || '';
            const experience = infoItems[1]?.textContent?.trim() || '不限';
            const education = infoItems[2]?.textContent?.trim() || '不限';
            
            // 公司信息
            const companyName = card.querySelector('.companyinfo__name')?.textContent?.trim() || '';
            const companyLogo = card.querySelector('.companyinfo__logo-image')?.getAttribute('src') || '';
            
            // 公司标签
            const companyTags = Array.from(card.querySelectorAll('.companyinfo__tag .joblist-box__item-tag'))
              .map(tag => tag.textContent?.trim() || '');
            
            const companyType = companyTags[0] || '';
            const companySize = companyTags[1] || '';
            const companyIndustry = companyTags[2] || '';
            
            // 发布者信息
            const poster = card.querySelector('.companyinfo__staff-name')?.textContent?.trim() || '';
            const posterAvatar = card.querySelector('.companyinfo__staff-avatar-image')?.getAttribute('src') || '';
            
            // 详情链接
            const detailUrl = card.querySelector('.jobinfo__name')?.getAttribute('href') || '';
            
            // 构建职位对象
            if (jobTitle && companyName && detailUrl) {
              const job: any = {
                jobTitle,
                jobDescription: `技能要求: ${skillTags.join('、')}`,
                experience,
                education,
                salary,
                location,
                workAddress: location,
                poster,
                posterAvatar,
                companyName,
                companyLogo,
                companyInfo: `${companyType} | ${companySize} | ${companyIndustry}`,
                companyIndustry,
                companySize,
                entryCompany: companyName,
                bonus: '',
                jobType: '全职',
                recruitNum: '若干',
                source: '智联招聘',
                detailUrl,
                pageNum: currentPageNum
              };
              
              jobs.push(job);
            }
          } catch (error) {
            // 跳过错误卡片
          }
        });
        
        return jobs;
        
      }, pageNum);
      
    } catch (error) {
      console.error(`页面 ${url} 爬取失败:`, error.message);
      return [];
    }
  }
  
  // 保存最终JSON文件
  private saveFinalJson(jobs: Job[]): void {
    try {
      const jsonContent = JSON.stringify(jobs, null, 2);
      fs.writeFileSync('jobs.json', jsonContent, 'utf-8');
      console.log(`💾 最终数据已保存到 jobs.json (${jobs.length} 个职位)`);
      
      // 生成统计信息
      this.generateStats(jobs);
      
    } catch (error) {
      console.error('保存文件失败:', error);
    }
  }
  
  // 生成统计信息
  private generateStats(jobs: Job[]): void {
    console.log('\n📊 数据统计:');
    console.log(`   总职位数: ${jobs.length}`);
    
    // 公司统计
    const companySet = new Set(jobs.map(job => job.companyName));
    console.log(`   公司数量: ${companySet.size}`);
    
    // 薪资统计
    const salaryGroups: Record<string, number> = {};
    jobs.forEach(job => {
      const salary = job.salary;
      salaryGroups[salary] = (salaryGroups[salary] || 0) + 1;
    });
    
    console.log('\n💰 薪资分布:');
    Object.entries(salaryGroups)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .forEach(([salary, count]) => {
        console.log(`   ${salary}: ${count} 个职位`);
      });
    
    // 图片统计
    const hasPosterAvatar = jobs.filter(job => job.posterAvatar).length;
    const hasCompanyLogo = jobs.filter(job => job.companyLogo).length;
    console.log(`\n🖼️  图片统计: ${hasPosterAvatar} 个头像, ${hasCompanyLogo} 个Logo`);
  }
}