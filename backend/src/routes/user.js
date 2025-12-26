const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// 所有用户路由都需要认证
router.use(auth);

// 获取当前用户信息
router.get('/me', userController.getCurrentUser);

// 更新当前用户信息
router.put('/me', userController.updateUser);

// 修改密码
router.post('/me/change-password', userController.changePassword);

// 获取用户列表（管理员）
router.get('/', userController.getUsers);

// 获取单个用户
router.get('/:id', userController.getUserById);

// 更新用户（自己或管理员）
router.put('/:id', userController.updateUserById);
router.patch('/:id', userController.updateUserById);

// 删除用户（管理员）
router.delete('/:id', userController.deleteUser);

module.exports = router;