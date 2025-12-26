const User = require('../models/User');
const Profile = require('../models/Profile');

const userController = {
  // 获取当前用户信息
  async getCurrentUser(req, res) {
    try {
      // req.user 是通过 auth 中间件设置的
      const user = await User.findById(req.user._id).select('-password');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('获取用户信息失败:', error);
      res.status(500).json({
        success: false,
        message: '服务器错误'
      });
    }
  },

  // 更新当前用户信息
  async updateUser(req, res) {
    try {
      const { username, email, phone, avatar } = req.body;
      
      console.log('更新用户信息:', { userId: req.user._id, data: req.body });
      
      // 构建更新对象
      const updateData = {};
      if (username) updateData.username = username;
      if (email) updateData.email = email;
      if (phone !== undefined) updateData.phone = phone;
      if (avatar !== undefined) updateData.avatar = avatar;
      
      // 更新用户信息
      const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        updateData,
        { 
          new: true, 
          runValidators: true 
        }
      ).select('-password');
      
      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }
      
      console.log('用户信息更新成功:', updatedUser.username);
      
      res.json({
        success: true,
        message: '用户信息已更新',
        data: updatedUser
      });
    } catch (error) {
      console.error('更新用户失败:', error);
      
      // 处理唯一性约束错误
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
          success: false,
          message: `${field} 已存在`
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message || '更新失败'
      });
    }
  },

  // 获取用户列表（管理员）
  async getUsers(req, res) {
    try {
      // 检查是否是管理员
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: '无权访问'
        });
      }
      
      const { page = 1, limit = 20, role, search } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // 构建查询条件
      const query = {};
      if (role) query.role = role;
      if (search) {
        query.$or = [
          { username: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }
      
      // 执行查询
      const [users, total] = await Promise.all([
        User.find(query)
          .select('-password')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ createdAt: -1 }),
        User.countDocuments(query)
      ]);
      
      res.json({
        success: true,
        data: users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('获取用户列表失败:', error);
      res.status(500).json({
        success: false,
        message: '服务器错误'
      });
    }
  },

  // 获取单个用户
  async getUserById(req, res) {
    try {
      const user = await User.findById(req.params.id).select('-password');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }
      
      // 允许用户查看自己的信息，管理员可以查看所有用户
      if (req.user.role !== 'admin' && user._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: '无权访问其他用户信息'
        });
      }
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('获取用户失败:', error);
      res.status(500).json({
        success: false,
        message: '服务器错误'
      });
    }
  },

  // 更新用户（管理员或自己）
  async updateUserById(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      console.log('更新用户信息 - ID:', id, '数据:', updateData);
      
      // 检查权限：用户只能更新自己的信息，管理员可以更新任何用户
      if (req.user.role !== 'admin' && id !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: '只能更新自己的信息'
        });
      }
      
      // 普通用户不能更新这些字段
      if (req.user.role !== 'admin') {
        delete updateData.role;
        delete updateData.isActive;
        
        // 普通用户也不能更新密码，应该使用专门的修改密码接口
        if (updateData.password) {
          return res.status(400).json({
            success: false,
            message: '请使用修改密码功能'
          });
        }
      }
      
      const updatedUser = await User.findByIdAndUpdate(
        id,
        updateData,
        { 
          new: true, 
          runValidators: true 
        }
      ).select('-password');
      
      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }
      
      console.log('用户信息更新成功:', updatedUser.username);
      
      res.json({
        success: true,
        message: '用户信息已更新',
        data: updatedUser
      });
    } catch (error) {
      console.error('更新用户失败:', error);
      
      // 处理唯一性约束错误
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
          success: false,
          message: `${field} 已存在`
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message || '更新失败'
      });
    }
  },

  // 删除用户（管理员）
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      
      // 检查是否是管理员
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: '无权操作'
        });
      }
      
      // 不能删除自己
      if (id === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: '不能删除自己的账户'
        });
      }
      
      const deletedUser = await User.findByIdAndDelete(id);
      
      if (!deletedUser) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }
      
      // 同时删除关联的个人资料
      await Profile.findOneAndDelete({ userId: id });
      
      res.json({
        success: true,
        message: '用户已删除'
      });
    } catch (error) {
      console.error('删除用户失败:', error);
      res.status(500).json({
        success: false,
        message: '删除失败'
      });
    }
  },
  
  // 修改密码
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: '当前密码和新密码都不能为空'
        });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: '新密码至少6位'
        });
      }
      
      // 获取用户（包含密码字段）
      const user = await User.findById(req.user._id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }
      
      // 验证当前密码
      const isPasswordValid = await user.comparePassword(currentPassword);
      if (!isPasswordValid) {
        return res.status(400).json({
          success: false,
          message: '当前密码不正确'
        });
      }
      
      // 更新密码（pre-save中间件会自动加密）
      user.password = newPassword;
      await user.save();
      
      res.json({
        success: true,
        message: '密码修改成功'
      });
    } catch (error) {
      console.error('修改密码失败:', error);
      res.status(500).json({
        success: false,
        message: '修改密码失败'
      });
    }
  }
};

module.exports = userController;