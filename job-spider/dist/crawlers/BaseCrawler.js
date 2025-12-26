"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseCrawler = void 0;
const puppeteer_core_1 = require("puppeteer-core");
class BaseCrawler {
    constructor() {
        this.browser = null;
        this.page = null;
    }
    async startBrowser(headless = false) {
        const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
        this.browser = await (0, puppeteer_core_1.launch)({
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
    async closeBrowser() {
        if (this.browser) {
            await this.browser.close();
        }
    }
    // 新增：获取页面内容的方法
    async getPageContent(url) {
        if (!this.page) {
            this.page = await this.browser.newPage();
        }
        await this.page.goto(url, {
            waitUntil: 'networkidle0',
            timeout: 30000
        });
        await this.page.waitForTimeout(2000);
        return await this.page.content();
    }
}
exports.BaseCrawler = BaseCrawler;
