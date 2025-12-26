// backend/src/controllers/uploadController.js - 修复版
const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Profile = require('../models/Profile'); // 确保导入Profile模型

// 首先声明目录变量
const uploadDir = path.join(__dirname, '../../uploads');
const avatarsDir = path.join(uploadDir, 'avatars');
const logosDir = path.join(uploadDir, 'logos');
const resumesDir = path.join(uploadDir, 'resumes');

// 创建必要的目录（按顺序）
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log('✅ 创建上传目录:', uploadDir);
}
if (!fs.existsSync(avatarsDir)) {
    fs.mkdirSync(avatarsDir, { recursive: true });
    console.log('✅ 创建头像目录:', avatarsDir);
}
if (!fs.existsSync(logosDir)) {
    fs.mkdirSync(logosDir, { recursive: true });
    console.log('✅ 创建Logo目录:', logosDir);
}
if (!fs.existsSync(resumesDir)) {
    fs.mkdirSync(resumesDir, { recursive: true });
    console.log('✅ 创建简历目录:', resumesDir);
}

// 上传头像 - 修复响应格式
const uploadAvatar = async (req, res) => {
    let filePath; // 在try外部声明以便在catch中使用
    
    try {
        console.log('📤 上传头像请求:', {
            user: req.user._id,
            file: req.file ? {
                originalname: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
                path: req.file.path
            } : null
        });
        
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: '请选择图片'
            });
        }

        // 验证文件类型
        if (!req.file.mimetype.startsWith('image/')) {
            // 删除上传的文件
            if (req.file.path && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(400).json({
                success: false,
                message: '请上传图片文件 (JPEG, PNG, GIF等)'
            });
        }

        // 验证文件大小 (2MB)
        if (req.file.size > 2 * 1024 * 1024) {
            if (req.file.path && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(400).json({
                success: false,
                message: '图片大小不能超过 2MB'
            });
        }

        // 生成唯一的文件名
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const fileExt = path.extname(req.file.originalname).toLowerCase();
        const fileName = `avatar_${req.user._id}_${timestamp}_${randomStr}${fileExt}`;
        filePath = path.join(avatarsDir, fileName);
        
        console.log('📁 头像文件路径:', filePath);
        
        // 移动文件到avatars目录
        try {
            fs.renameSync(req.file.path, filePath);
        } catch (moveError) {
            console.error('移动文件失败:', moveError);
            // 尝试使用流式复制
            const readStream = fs.createReadStream(req.file.path);
            const writeStream = fs.createWriteStream(filePath);
            readStream.pipe(writeStream);
            
            // 删除临时文件
            fs.unlinkSync(req.file.path);
        }
        
        // 生成相对路径和完整URL
        const relativePath = `/uploads/avatars/${fileName}`;
        const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
        const fullUrl = `${baseUrl}${relativePath}`;
        
        console.log('🔗 头像URL:', {
            relativePath,
            fullUrl
        });
        
        // 1. 更新用户表的avatar字段
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { 
                avatar: relativePath,  // 数据库中存储相对路径
                updatedAt: new Date()
            },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            // 如果用户不存在，删除已上传的文件
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
            return res.status(404).json({
                success: false,
                message: '用户不存在'
            });
        }

        // 2. 更新或创建个人资料（Profile）中的avatar字段
        const profileUpdate = {
            avatar: relativePath,
            updatedAt: new Date()
        };

        const updatedProfile = await Profile.findOneAndUpdate(
            { userId: req.user._id },
            profileUpdate,
            { 
                upsert: true, // 如果不存在就创建
                new: true,
                setDefaultsOnInsert: true
            }
        );

        console.log('✅ 更新个人资料:', updatedProfile);

        // 删除旧的头像文件（如果存在且不是默认头像）
        if (req.user.avatar && req.user.avatar !== '' && !req.user.avatar.includes('default')) {
            const oldAvatarPath = path.join(__dirname, '../..', req.user.avatar);
            if (fs.existsSync(oldAvatarPath) && fs.statSync(oldAvatarPath).isFile()) {
                fs.unlink(oldAvatarPath, (err) => {
                    if (err) {
                        console.log('⚠️ 删除旧头像失败:', err.message);
                    } else {
                        console.log('🗑️ 成功删除旧头像:', oldAvatarPath);
                    }
                });
            }
        }

        console.log('✅ 头像上传成功:', {
            userId: req.user._id,
            avatar: relativePath,
            fullUrl: fullUrl
        });

        // 修复响应格式 - 确保返回完整的URL
        return res.json({
            success: true,
            message: '头像上传成功',
            data: {
                avatarUrl: fullUrl,        // 返回完整URL给前端
                avatar: fullUrl,           // 也直接返回完整URL
                url: fullUrl,              // 兼容多种字段名
                user: {
                    _id: updatedUser._id,
                    username: updatedUser.username,
                    email: updatedUser.email,
                    avatar: fullUrl,       // 用户信息中返回完整URL
                    role: updatedUser.role
                }
            }
        });

    } catch (error) {
        console.error('❌ 上传头像失败:', error);
        
        // 清理上传的文件
        if (req.file && req.file.path && fs.existsSync(req.file.path)) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.log('⚠️ 清理临时文件失败:', err.message);
            });
        }
        
        // 如果创建了新文件但出错，也要清理
        if (filePath && fs.existsSync(filePath)) {
            fs.unlink(filePath, (err) => {
                if (err) console.log('⚠️ 清理新头像文件失败:', err.message);
            });
        }
        
        return res.status(500).json({
            success: false,
            message: error.message || '头像上传失败，请稍后重试'
        });
    }
};

// 上传简历 - 修复保存到Profile数据库
const uploadResume = async (req, res) => {
    let filePath;
    
    try {
        console.log('📤 上传简历请求:', {
            user: req.user._id,
            file: req.file ? {
                originalname: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
                path: req.file.path
            } : null
        });
        
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: '请选择文件'
            });
        }

        // 验证文件类型 - 接受PDF和其他常见文档格式
        const allowedMimeTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain'
        ];
        
        if (!allowedMimeTypes.includes(req.file.mimetype)) {
            if (req.file.path && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(400).json({
                success: false,
                message: '请上传PDF、Word或TXT文件'
            });
        }

        // 生成唯一的文件名
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        let fileExt = path.extname(req.file.originalname).toLowerCase();
        
        // 如果没有扩展名，根据MIME类型添加
        if (!fileExt) {
            if (req.file.mimetype === 'application/pdf') fileExt = '.pdf';
            else if (req.file.mimetype.includes('word')) fileExt = '.docx';
            else fileExt = '.txt';
        }
        
        const fileName = `resume_${req.user._id}_${timestamp}_${randomStr}${fileExt}`;
        filePath = path.join(resumesDir, fileName);
        
        console.log('📁 简历文件路径:', filePath);
        
        // 移动文件到resumes目录
        try {
            fs.renameSync(req.file.path, filePath);
        } catch (moveError) {
            console.error('移动文件失败:', moveError);
            // 尝试使用流式复制
            const readStream = fs.createReadStream(req.file.path);
            const writeStream = fs.createWriteStream(filePath);
            readStream.pipe(writeStream);
            
            // 删除临时文件
            fs.unlinkSync(req.file.path);
        }
        
        // 生成相对路径和完整URL
        const relativePath = `/uploads/resumes/${fileName}`;
        const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
        const fullUrl = `${baseUrl}${relativePath}`;
        
        console.log('🔗 简历URL:', {
            relativePath,
            fullUrl
        });
        
        // 1. 更新用户表（如果存在resumeUrl字段）
        const userUpdate = {};
        const user = await User.findById(req.user._id);
        if (user) {
            // 检查用户模型是否有resumeUrl字段
            if (user.schema.path('resumeUrl')) {
                userUpdate.resumeUrl = relativePath;
                userUpdate.updatedAt = new Date();
                
                await User.findByIdAndUpdate(req.user._id, userUpdate);
                console.log('✅ 更新用户简历URL');
            }
        }
        
        // 2. 更新或创建个人资料（Profile）中的resumeUrl字段 - 这是主要存储位置
        const profileUpdate = {
            resumeUrl: relativePath,
            resumeFileName: req.file.originalname,
            resumeFileSize: req.file.size,
            resumeFileType: req.file.mimetype,
            resumeUpdatedAt: new Date(),
            updatedAt: new Date()
        };

        const updatedProfile = await Profile.findOneAndUpdate(
            { userId: req.user._id },
            profileUpdate,
            { 
                upsert: true, // 如果不存在就创建
                new: true,
                setDefaultsOnInsert: true
            }
        );

        console.log('✅ 更新个人资料简历:', updatedProfile);

        // 删除旧的简历文件（如果存在）
        if (req.user.resumeUrl && req.user.resumeUrl !== '') {
            const oldResumePath = path.join(__dirname, '../..', req.user.resumeUrl);
            if (fs.existsSync(oldResumePath) && fs.statSync(oldResumePath).isFile()) {
                fs.unlink(oldResumePath, (err) => {
                    if (err) {
                        console.log('⚠️ 删除旧简历失败:', err.message);
                    } else {
                        console.log('🗑️ 成功删除旧简历:', oldResumePath);
                    }
                });
            }
        }

        console.log('✅ 简历上传成功:', {
            userId: req.user._id,
            resumeUrl: relativePath,
            fullUrl: fullUrl,
            profileId: updatedProfile?._id
        });

        return res.json({
            success: true,
            message: '简历上传成功',
            data: {
                resumeUrl: fullUrl,          // 返回完整URL
                resumePath: relativePath,    // 返回相对路径
                fileName: req.file.originalname,
                fileSize: req.file.size,
                fileType: req.file.mimetype,
                profile: updatedProfile ? {
                    resumeUrl: fullUrl,
                    resumeUpdatedAt: updatedProfile.resumeUpdatedAt
                } : null
            }
        });

    } catch (error) {
        console.error('❌ 上传简历失败:', error);
        
        // 清理上传的文件
        if (req.file && req.file.path && fs.existsSync(req.file.path)) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.log('⚠️ 清理临时文件失败:', err.message);
            });
        }
        
        // 如果创建了新文件但出错，也要清理
        if (filePath && fs.existsSync(filePath)) {
            fs.unlink(filePath, (err) => {
                if (err) console.log('⚠️ 清理新简历文件失败:', err.message);
            });
        }
        
        return res.status(500).json({
            success: false,
            message: error.message || '简历上传失败，请稍后重试'
        });
    }
};

// 删除简历
const deleteResume = async (req, res) => {
    try {
        const userId = req.user._id;
        console.log('🗑️ 删除简历请求:', { userId });

        // 1. 查找用户的简历信息
        const profile = await Profile.findOne({ userId: userId });
        
        if (!profile || !profile.resumeUrl) {
            console.log('用户没有简历');
            return res.json({
                success: true,
                message: '用户没有简历',
                data: null
            });
        }

        const resumeUrl = profile.resumeUrl;
        console.log('找到简历URL:', resumeUrl);

        // 2. 从文件系统中删除简历文件
        if (resumeUrl && resumeUrl.startsWith('/uploads/resumes/')) {
            const filePath = path.join(__dirname, '../..', resumeUrl);
            console.log('简历文件路径:', filePath);
            
            if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
                fs.unlink(filePath, (err) => {
                    if (err) {
                        console.log('⚠️ 删除简历文件失败:', err.message);
                    } else {
                        console.log('🗑️ 成功删除简历文件:', filePath);
                    }
                });
            } else {
                console.log('简历文件不存在，跳过删除');
            }
        }

        // 3. 清除数据库中的简历信息
        const updateData = {
            resumeUrl: '',
            resumeFileName: '',
            resumeFileSize: 0,
            resumeFileType: '',
            resumeUpdatedAt: null,
            updatedAt: new Date()
        };

        const updatedProfile = await Profile.findOneAndUpdate(
            { userId: userId },
            updateData,
            { new: true }
        );

        console.log('更新后的个人资料:', updatedProfile);

        // 4. 同时清除用户表中的简历信息（如果存在）
        const user = await User.findById(userId);
        if (user && user.schema.path('resumeUrl')) {
            await User.findByIdAndUpdate(userId, {
                resumeUrl: '',
                updatedAt: new Date()
            });
            console.log('✅ 清除用户表中的简历URL');
        }

        console.log('✅ 简历删除成功:', { userId });

        return res.json({
            success: true,
            message: '简历删除成功',
            data: {
                deleted: true,
                profile: updatedProfile
            }
        });

    } catch (error) {
        console.error('❌ 删除简历失败:', error);
        return res.status(500).json({
            success: false,
            message: error.message || '删除简历失败'
        });
    }
};

// 上传Logo - 保持原有逻辑，修复响应格式
const uploadLogo = async (req, res) => {
    try {
        console.log('上传Logo请求:', req.file);
        
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: '请选择Logo图片'
            });
        }

        // 验证文件类型
        if (!req.file.mimetype.startsWith('image/')) {
            if (req.file.path && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(400).json({
                success: false,
                message: '请上传图片文件 (JPEG, PNG等)'
            });
        }

        // 生成唯一的文件名
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const fileExt = path.extname(req.file.originalname).toLowerCase();
        const fileName = `logo_${req.user._id}_${timestamp}_${randomStr}${fileExt}`;
        const filePath = path.join(logosDir, fileName);
        
        // 移动文件到logos目录
        fs.renameSync(req.file.path, filePath);
        
        // 生成相对路径和完整URL
        const relativePath = `/uploads/logos/${fileName}`;
        const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
        const fullUrl = `${baseUrl}${relativePath}`;

        console.log('Logo上传成功:', fullUrl);

        return res.json({
            success: true,
            message: 'Logo上传成功',
            data: {
                logoUrl: fullUrl,
                companyLogo: fullUrl,  // 明确返回 companyLogo 字段
                logo: fullUrl,         // 也返回 logo 字段
                logoPath: relativePath,
                url: fullUrl
            }
        });

    } catch (error) {
        console.error('上传Logo失败:', error);
        // 清理上传的文件
        if (req.file && req.file.path && fs.existsSync(req.file.path)) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.log('清理临时文件失败:', err.message);
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message || 'Logo上传失败'
        });
    }
};

// 下载文件
const downloadResume = (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, '../../uploads', filename);
        
        console.log('📥 下载文件请求:', filePath);
        
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            // 设置下载头
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            
            // 根据文件类型设置Content-Type
            const ext = path.extname(filename).toLowerCase();
            let contentType = 'application/octet-stream';
            if (ext === '.pdf') contentType = 'application/pdf';
            else if (ext === '.docx') contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
            else if (ext === '.doc') contentType = 'application/msword';
            else if (ext === '.txt') contentType = 'text/plain';
            
            res.setHeader('Content-Type', contentType);
            
            // 创建文件流并发送
            const fileStream = fs.createReadStream(filePath);
            fileStream.pipe(res);
            
            fileStream.on('error', (error) => {
                console.error('文件流错误:', error);
                res.status(500).json({
                    success: false,
                    message: '文件下载失败'
                });
            });
        } else {
            console.log('❌ 文件不存在:', filePath);
            res.status(404).json({
                success: false,
                message: '文件不存在'
            });
        }
    } catch (error) {
        console.error('❌ 下载文件失败:', error);
        res.status(500).json({
            success: false,
            message: '文件下载失败'
        });
    }
};

// 获取文件信息
const getFileInfo = async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, '../../uploads', filename);
        
        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
            
            res.json({
                success: true,
                data: {
                    filename: filename,
                    fileUrl: `/uploads/${filename}`,
                    fullUrl: `${baseUrl}/uploads/${filename}`,
                    fileSize: stats.size,
                    created: stats.birthtime,
                    modified: stats.mtime
                }
            });
        } else {
            res.status(404).json({
                success: false,
                message: '文件不存在'
            });
        }
    } catch (error) {
        console.error('获取文件信息失败:', error);
        res.status(500).json({
            success: false,
            message: error.message || '获取文件信息失败'
        });
    }
};

module.exports = {
    uploadAvatar,
    uploadResume,
    deleteResume, // 新增
    uploadLogo,
    downloadResume,
    getFileInfo
};
