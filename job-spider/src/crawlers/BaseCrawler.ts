import { Browser, Page, launch } from 'puppeteer-core';
import { Job } from '../models/Job';

export abstract class BaseCrawler {
  protected browser: Browser | null = null;
  protected page: Page | null = null;

  async startBrowser(headless: boolean = false): Promise<void> {
    const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    
    this.browser = await launch({
      headless,
      executablePath: chromePath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled',
        '--window-size=1366,768',
        '--disable-notifications'
      ],
      defaultViewport: { width: 1366, height: 768 }
    });
  }

  async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }

  abstract scrapePage(url: string, pages: number): Promise<Job[]>;
  
  // 新增：获取页面内容的方法
  async getPageContent(url: string): Promise<string> {
    if (!this.page) {
      this.page = await this.browser!.newPage();
    }
    
    await this.page.goto(url, {
      waitUntil: 'networkidle0',
      timeout: 30000
    });
    
    await this.page.waitForTimeout(2000);
    return await this.page.content();
  }
}