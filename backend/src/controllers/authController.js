// src/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Profile = require('../models/Profile'); // 添加 Profile 模型导入

class AuthController {
  // 用户注册
  async register(req, res) {
    try {
      const { username, email, password, phone, role } = req.body;
      
      console.log('注册请求:', { username, email, phone, role });
      
      // 检查用户名、邮箱、手机号是否已存在
      const existingUser = await User.findOne({
        $or: [{ username }, { email }, { phone }]
      });
      
      if (existingUser) {
        let field = '';
        if (existingUser.username === username) field = '用户名';
        else if (existingUser.email === email) field = '邮箱';
        else if (existingUser.phone === phone) field = '手机号';
        
        return res.status(400).json({
          success: false,
          message: `${field}已存在`
        });
      }
      
      // 创建新用户
      const user = new User({
        username,
        email,
        password,
        phone,
        role: role || 'job_seeker'
      });
      
      await user.save();
      
      // 生成JWT token
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET || 'your-secret-key-change-in-production',
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );
      
      // 返回用户信息（不包含密码）
      const userResponse = {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
      
      return res.status(201).json({
        success: true,
        message: '注册成功',
        token,
        user: userResponse
      });
      
    } catch (error) {
      console.error('注册错误:', error);
      
      // Mongoose验证错误
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(err => err.message);
        return res.status(400).json({
          success: false,
          message: '数据验证失败',
          errors
        });
      }
      
      // 重复键错误
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: '用户名、邮箱或手机号已存在'
        });
      }
      
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
  
  // 用户登录
  async login(req, res) {
    try {
      const { username, password } = req.body;
      
      console.log('登录请求:', { username });
      
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: '请输入用户名/邮箱和密码'
        });
      }
      
      // 查找用户（支持用户名或邮箱登录）
      const user = await User.findOne({
        $or: [{ username }, { email: username }]
      }).select('+password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: '用户名或密码错误'
        });
      }
      
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: '账号已被禁用'
        });
      }
      
      // 验证密码
      const isPasswordValid = await user.comparePassword(password);
      
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: '用户名或密码错误'
        });
      }
      
      // 获取用户简历信息
      const profile = await Profile.findOne({ userId: user._id });
      
      // 生成JWT token
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET || 'your-secret-key-change-in-production',
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );
      
      // 返回用户信息（不包含密码）
      const userResponse = {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        avatar: user.avatarUrl, // 使用虚拟字段获取完整URL
        // 添加简历信息
        resumeUrl: profile?.resumeUrl ? 
          (profile.resumeUrl.startsWith('http') ? 
            profile.resumeUrl : 
            `${process.env.BASE_URL || 'http://localhost:3000'}${profile.resumeUrl.startsWith('/') ? '' : '/'}${profile.resumeUrl}`) 
          : null,
        resumeFileName: profile?.resumeFileName,
        resumeFileSize: profile?.resumeFileSize
      };
      
      return res.json({
        success: true,
        message: '登录成功',
        token,
        user: userResponse
      });
      
    } catch (error) {
      console.error('登录错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
  
  // 获取当前用户信息（返回简历信息）
  async getCurrentUser(req, res) {
    try {
      // 获取用户简历信息
      const profile = await Profile.findOne({ userId: req.user._id });
      
      // 返回用户信息（包含简历）
      const userResponse = {
        _id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        isActive: req.user.isActive,
        createdAt: req.user.createdAt,
        updatedAt: req.user.updatedAt,
        avatar: req.user.avatarUrl, // 使用虚拟字段获取完整URL
        // 添加简历信息
        resumeUrl: profile?.resumeUrl ? 
          (profile.resumeUrl.startsWith('http') ? 
            profile.resumeUrl : 
            `${process.env.BASE_URL || 'http://localhost:3000'}${profile.resumeUrl.startsWith('/') ? '' : '/'}${profile.resumeUrl}`) 
          : null,
        resumeFileName: profile?.resumeFileName,
        resumeFileSize: profile?.resumeFileSize,
        resumeUpdatedAt: profile?.resumeUpdatedAt
      };
      
      return res.json({
        success: true,
        user: userResponse
      });
    } catch (error) {
      console.error('获取用户信息错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
}

module.exports = new AuthController();