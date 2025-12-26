// backend/src/routes/upload.js
const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const auth = require('../middleware/auth');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// 配置 multer 存储 - 简化版本
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // 临时上传目录，uploadController会处理文件移动
        const tempDir = path.join(__dirname, '../../uploads/temp');
        console.log('📁 临时目录:', tempDir);
        fs.mkdirSync(tempDir, { recursive: true });
        cb(null, tempDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        // 保留原始扩展名
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

// 文件过滤器
const fileFilter = (req, file, cb) => {
    // 允许的文件类型
    const allowedTypes = {
        'avatar': ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'],
        'resume': ['application/pdf'],
        'logo': ['image/jpeg', 'image/png', 'image/jpg', 'image/gif']
    };
    
    const fieldname = file.fieldname;
    const allowedMimeTypes = allowedTypes[fieldname];
    
    if (allowedMimeTypes && allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`不支持的文件类型: ${file.mimetype}`), false);
    }
};

// 创建上传处理器
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
});

// 路由配置
router.post('/avatar', auth, upload.single('avatar'), uploadController.uploadAvatar);
router.post('/logo', auth, upload.single('logo'), uploadController.uploadLogo);
router.post('/resume', auth, upload.single('resume'), uploadController.uploadResume);
router.delete('/resume', auth, uploadController.deleteResume); // 新增删除接口
router.get('/resume/:filename', uploadController.downloadResume);
router.get('/info/:filename', uploadController.getFileInfo);

module.exports = router;
