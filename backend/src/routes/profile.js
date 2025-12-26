const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');
const auth = require('../middleware/auth');

// 所有路由都需要认证
router.use(auth);

// 获取个人资料
router.get('/me', async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ userId });
    
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('获取个人资料失败:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    });
  }
});

// 保存个人资料 - 简化版本
router.put('/me', async (req, res) => {
  try {
    const userId = req.user._id;
    const updateData = req.body;
    
    console.log('保存个人资料 - 用户ID:', userId);
    console.log('保存数据:', JSON.stringify(updateData, null, 2));
    
    // 确保 userId 存在
    updateData.userId = userId;
    
    // 使用 updateOne 而不是 findOneAndUpdate，更简单
    const result = await Profile.updateOne(
      { userId },
      { $set: updateData },
      { upsert: true }
    );
    
    // 获取保存后的文档
    const savedProfile = await Profile.findOne({ userId });
    
    res.json({
      success: true,
      message: '保存成功',
      data: savedProfile
    });
  } catch (error) {
    console.error('保存失败详情:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || '保存失败' 
    });
  }
});

module.exports = router;