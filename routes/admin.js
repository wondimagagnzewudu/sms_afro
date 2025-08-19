const express = require('express');
const User = require('../models/User');
const SmsLog = require('../models/SmsLog');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all users
router.get('/users', adminAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await User.countDocuments();

        res.json({
            success: true,
            data: users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });
    }
});

// Update user quota
router.put('/users/:userId/quota', adminAuth, async (req, res) => {
    try {
        const { smsQuota } = req.body;
        
        if (!smsQuota || smsQuota < 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid SMS quota is required'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.userId,
            { smsQuota },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User quota updated successfully',
            user
        });
    } catch (error) {
        console.error('Error updating user quota:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update user quota'
        });
    }
});

// Toggle user active status
router.put('/users/:userId/status', adminAuth, async (req, res) => {
    try {
        const { isActive } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.params.userId,
            { isActive },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            user
        });
    } catch (error) {
        console.error('Error updating user status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update user status'
        });
    }
});

// Get system statistics
router.get('/stats', adminAuth, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ isActive: true });
        const totalSmsLogs = await SmsLog.countDocuments();
        
        const smsStats = await SmsLog.aggregate([
            {
                $group: {
                    _id: null,
                    totalSent: { $sum: '$successCount' },
                    totalFailed: { $sum: '$failedCount' }
                }
            }
        ]);

        const userQuotaStats = await User.aggregate([
            {
                $group: {
                    _id: null,
                    totalQuota: { $sum: '$smsQuota' },
                    totalUsed: { $sum: '$smsUsed' }
                }
            }
        ]);

        res.json({
            success: true,
            stats: {
                users: {
                    total: totalUsers,
                    active: activeUsers,
                    inactive: totalUsers - activeUsers
                },
                sms: {
                    totalSent: smsStats[0]?.totalSent || 0,
                    totalFailed: smsStats[0]?.totalFailed || 0,
                    totalLogs: totalSmsLogs
                },
                quota: {
                    totalQuota: userQuotaStats[0]?.totalQuota || 0,
                    totalUsed: userQuotaStats[0]?.totalUsed || 0,
                    remaining: (userQuotaStats[0]?.totalQuota || 0) - (userQuotaStats[0]?.totalUsed || 0)
                }
            }
        });
    } catch (error) {
        console.error('Error fetching system stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch system statistics'
        });
    }
});

// Get all SMS logs (admin view)
router.get('/sms-logs', adminAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const logs = await SmsLog.find()
            .populate('userId', 'username email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .select('-recipients.response');

        const total = await SmsLog.countDocuments();

        res.json({
            success: true,
            data: logs,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching SMS logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch SMS logs'
        });
    }
});

module.exports = router;