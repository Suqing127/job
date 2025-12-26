// backend/src/routes/jobs.js - 修正版
const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const auth = require('../middleware/auth');

// ========== 公开路由（不需要认证） ==========
router.get('/', jobController.getJobs);
router.get('/search/:keyword', jobController.searchJobs);
router.post('/:id/view', jobController.incrementViewCount);
router.get('/:id', jobController.getJobById);

// ========== 需要认证的路由 ==========
// 发布职位
router.post('/', auth, jobController.createJob);

// 招聘者管理职位
router.get('/my/jobs', auth, jobController.getMyJobs);
router.put('/:id', auth, jobController.updateJob);
router.delete('/:id', auth, jobController.deleteJob);
router.patch('/:id/status', auth, jobController.updateJobStatus);

// ========== 新增路由：获取招聘者职位统计 ==========
router.get('/my/stats', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const db = req.app.locals.db || require('mongoose').connection.db;
    
    const stats = await db.collection('jobs').aggregate([
      { 
        $match: { 
          userId: require('mongoose').Types.ObjectId(userId) 
        } 
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { 
            $sum: { 
              $cond: [{ $eq: ["$isActive", true] }, 1, 0] 
            } 
          },
          inactive: { 
            $sum: { 
              $cond: [{ $eq: ["$isActive", false] }, 1, 0] 
            } 
          },
          totalViews: { $sum: "$viewCount" },
          totalApplications: { $sum: "$applyCount" }
        }
      }
    ]).toArray();
    
    res.json({
      success: true,
      data: stats[0] || {
        total: 0,
        active: 0,
        inactive: 0,
        totalViews: 0,
        totalApplications: 0
      }
    });
  } catch (error) {
    console.error('获取职位统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计信息失败'
    });
  }
});

module.exports = router;