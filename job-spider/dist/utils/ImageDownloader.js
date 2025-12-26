"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageDownloader = void 0;
// src/utils/ImageDownloader.ts
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const https = __importStar(require("https"));
const http = __importStar(require("http"));
class ImageDownloader {
    constructor() {
        // 创建图片保存目录
        this.postersDir = 'E:\\ts\\recruitment_system\\job-spider\\posters';
        this.logosDir = 'E:\\ts\\recruitment_system\\job-spider\\companyLogo';
        this.createDirectories();
    }
    createDirectories() {
        // 确保目录存在
        [this.postersDir, this.logosDir].forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
                console.log(`📁 创建目录: ${dir}`);
            }
        });
    }
    async downloadImage(imageUrl, type) {
        if (!imageUrl || imageUrl.trim() === '') {
            return '';
        }
        try {
            // 提取文件名
            const urlObj = new URL(imageUrl);
            const pathname = urlObj.pathname;
            const filename = path.basename(pathname);
            // 如果没有扩展名，添加默认扩展名
            let finalFilename = filename;
            if (!path.extname(filename)) {
                finalFilename = `${filename}.jpg`;
            }
            // 清理文件名中的特殊字符
            finalFilename = finalFilename.replace(/[<>:"/\\|?*]/g, '_');
            // 确定保存路径
            const saveDir = type === 'poster' ? this.postersDir : this.logosDir;
            const savePath = path.join(saveDir, finalFilename);
            // 如果文件已存在，直接返回路径
            if (fs.existsSync(savePath)) {
                return savePath;
            }
            console.log(`⬇️  下载图片: ${finalFilename}`);
            // 下载图片
            await this.downloadFile(imageUrl, savePath);
            return savePath;
        }
        catch (error) {
            console.error(`❌ 下载图片失败 (${imageUrl}):`, error.message);
            return '';
        }
    }
    downloadFile(url, filePath) {
        return new Promise((resolve, reject) => {
            const protocol = url.startsWith('https') ? https : http;
            protocol.get(url, (response) => {
                // 检查响应状态
                if (response.statusCode !== 200) {
                    reject(new Error(`HTTP ${response.statusCode}`));
                    return;
                }
                // 创建文件流
                const fileStream = fs.createWriteStream(filePath);
                response.pipe(fileStream);
                fileStream.on('finish', () => {
                    fileStream.close();
                    resolve();
                });
                fileStream.on('error', (err) => {
                    fs.unlink(filePath, () => { }); // 删除部分下载的文件
                    reject(err);
                });
            }).on('error', (err) => {
                reject(err);
            });
        });
    }
    // 批量下载图片
    async downloadJobImages(jobs) {
        console.log('\n🖼️  开始下载职位图片...');
        let posterCount = 0;
        let logoCount = 0;
        for (let i = 0; i < jobs.length; i++) {
            const job = jobs[i];
            // 下载发布者头像
            if (job.posterAvatar && job.posterAvatar.startsWith('http')) {
                try {
                    const posterPath = await this.downloadImage(job.posterAvatar, 'poster');
                    if (posterPath) {
                        jobs[i].posterAvatarLocal = posterPath;
                        posterCount++;
                    }
                }
                catch (error) {
                    // 忽略单个图片下载失败
                }
            }
            // 下载公司Logo
            if (job.companyLogo && job.companyLogo.startsWith('http')) {
                try {
                    const logoPath = await this.downloadImage(job.companyLogo, 'logo');
                    if (logoPath) {
                        jobs[i].companyLogoLocal = logoPath;
                        logoCount++;
                    }
                }
                catch (error) {
                    // 忽略单个图片下载失败
                }
            }
            // 显示进度
            if ((i + 1) % 10 === 0 || i === jobs.length - 1) {
                console.log(`  进度: ${i + 1}/${jobs.length} (头像:${posterCount} Logo:${logoCount})`);
            }
        }
        console.log(`✅ 图片下载完成: ${posterCount} 个头像, ${logoCount} 个Logo`);
    }
}
exports.ImageDownloader = ImageDownloader;
