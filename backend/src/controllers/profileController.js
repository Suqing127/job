// backend/src/controllers/profileController.js
const Profile = require('../models/Profile');
const User = require('../models/User');

const profileController = {
  // 获取个人资料
  async getProfile(req, res) {
    try {
      const userId = req.user._id;
      
      // 获取用户信息（包含头像）
      const user = await User.findById(userId).select('-password');
      const profile = await Profile.findOne({ userId });
      
      // 合并用户信息和个人资料
      const profileData = profile ? profile.toObject() : {};
      
      // 确保有必要的字段
      profileData.userId = userId;
      
      // 添加用户基本信息
      profileData.user = {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatarUrl,  // 使用完整URL
        role: user.role
      };
      
      // 确保头像URL是完整的（使用虚拟字段）
      profileData.avatar = profileData.avatarUrl || user.avatarUrl;
      
      // 确保简历URL是完整的
      if (profileData.resumeUrl) {
        profileData.resumeUrl = profileData.fullResumeUrl;
      }
      
      // 添加简历相关信息到用户对象（方便前端访问）
      profileData.user.resumeUrl = profileData.resumeUrl;
      profileData.user.resumeFileName = profileData.resumeFileName;
      profileData.user.resumeFileSize = profileData.resumeFileSize;
      
      res.json({
        success: true,
        data: profileData
      });
    } catch (error) {
      console.error('获取个人资料失败:', error);
      res.status(500).json({ 
        success: false, 
        message: '服务器错误' 
      });
    }
  },
  
  // 保存个人资料
  async updateProfile(req, res) {
    try {
      const userId = req.user._id;
      const updateData = req.body;
      
      console.log('保存个人资料:', userId);
      
      // 分离用户表需要更新的字段和Profile表需要更新的字段
      const userUpdateData = {};
      const profileUpdateData = {};
      
      // 用户表字段
      const userFields = ['username', 'email', 'phone', 'avatar'];
      // Profile表字段（排除用户表字段）
      const profileFields = ['fullName', 'gender', 'birthDate', 'age', 'education', 'school', 'major', 
                            'graduationYear', 'currentCompany', 'currentPosition', 'workYears', 
                            'annualSalary', 'jobStatus', 'expectedSalary', 'expectedCity', 
                            'expectedPositions', 'skills', 'bio', 'workExperience', 'projects', 
                            'educationHistory', 'resumeUrl', 'resumeFileName', 'resumeFileSize', 
                            'resumeFileType', 'resumeUpdatedAt'];
      
      // 分离数据
      Object.keys(updateData).forEach(key => {
        if (userFields.includes(key)) {
          userUpdateData[key] = updateData[key];
        } else if (profileFields.includes(key)) {
          profileUpdateData[key] = updateData[key];
        }
      });
      
      // 更新用户表
      if (Object.keys(userUpdateData).length > 0) {
        await User.findByIdAndUpdate(
          userId,
          userUpdateData,
          { new: true }
        );
      }
      
      // 更新或创建Profile
      const profile = await Profile.findOneAndUpdate(
        { userId },
        { 
          ...profileUpdateData, 
          userId: userId,
          email: updateData.email || req.user.email,
          phone: updateData.phone || req.user.phone
        },
        { 
          new: true, 
          upsert: true,
          runValidators: false
        }
      );
      
      console.log('保存成功:', profile._id);
      
      // 获取更新后的用户信息
      const user = await User.findById(userId).select('-password');
      
      // 返回完整数据
      const responseData = profile.toObject();
      responseData.avatar = responseData.avatarUrl || user.avatarUrl;
      
      if (responseData.resumeUrl) {
        responseData.resumeUrl = responseData.fullResumeUrl;
      }
      
      responseData.user = {
        _id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatarUrl,
        role: user.role,
        resumeUrl: responseData.resumeUrl,
        resumeFileName: responseData.resumeFileName
      };
      
      res.json({
        success: true,
        message: '个人资料已保存',
        data: responseData
      });
    } catch (error) {
      console.error('保存失败:', error);
      res.status(500).json({ 
        success: false, 
        message: error.message || '保存失败' 
      });
    }
  }
};

module.exports = profileController;