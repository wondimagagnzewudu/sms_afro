const express = require('express');
const axios = require('axios');
const { auth } = require('../middleware/auth');
const { validateBulkSms, validateIndividualSms } = require('../middleware/validation');
const SmsLog = require('../models/SmsLog');

const router = express.Router();

// Afromessage API configuration
const baseUrl = 'https://api.afromessage.com/api/send';
const headers = {
    'Authorization': `Bearer ${process.env.AFROMESSAGE_API_TOKEN}`
};

// Send bulk SMS endpoint
router.post('/send-bulk-sms', auth, validateBulkSms, async (req, res) => {
    try {
        const { phoneNumbers, message, callback, identifier_id, sender } = req.body;
        const user = req.user;

        // Check SMS quota
        if (!user.hasQuota(phoneNumbers.length)) {
            return res.status(400).json({
                success: false,
                message: `Insufficient SMS quota. You have ${user.smsQuota - user.smsUsed} SMS remaining, but requested ${phoneNumbers.length}`
            });
        }

        // Format phone numbers
        const formattedNumbers = phoneNumbers.map(number => 
            number.startsWith('+') ? number : `+${number}`
        );

        // Create SMS log entry
        const smsLog = new SmsLog({
            userId: user._id,
            type: 'bulk',
            recipients: formattedNumbers.map(phone => ({
                phoneNumber: phone,
                message: message,
                status: 'pending'
            })),
            totalRecipients: formattedNumbers.length,
            identifier_id,
            sender: sender || process.env.AFROMESSAGE_SENDER,
            callback: callback || process.env.AFROMESSAGE_CALLBACK
        });

        const results = [];
        let successCount = 0;
        let failedCount = 0;

        // Send SMS to each phone number
        for (let i = 0; i < formattedNumbers.length; i++) {
            const to = formattedNumbers[i];
            try {
                const url = `${baseUrl}?identifier_id=${identifier_id}&sender=${sender || process.env.AFROMESSAGE_SENDER}&to=${to}&message=${encodeURIComponent(message)}&callback=${callback || process.env.AFROMESSAGE_CALLBACK}`;

                const response = await axios.get(url, { headers });

                if (response.status === 200 && response.data.acknowledge === 'success') {
                    results.push({
                        phoneNumber: to,
                        success: true,
                        data: response.data,
                        message: 'SMS sent successfully'
                    });
                    smsLog.recipients[i].status = 'success';
                    smsLog.recipients[i].response = response.data;
                    successCount++;
                } else {
                    results.push({
                        phoneNumber: to,
                        success: false,
                        message: response.status === 200 ? 'API error' : 'HTTP error',
                        data: response.status === 200 ? response.data : { status: response.status }
                    });
                    smsLog.recipients[i].status = 'failed';
                    smsLog.recipients[i].response = response.data;
                    failedCount++;
                }
            } catch (error) {
                results.push({
                    phoneNumber: to,
                    success: false,
                    message: 'Failed to send SMS',
                    error: error.message
                });
                smsLog.recipients[i].status = 'failed';
                smsLog.recipients[i].response = { error: error.message };
                failedCount++;
            }
        }

        // Update SMS log with results
        smsLog.successCount = successCount;
        smsLog.failedCount = failedCount;
        await smsLog.save();

        // Update user's SMS usage (only count successful sends)
        if (successCount > 0) {
            await user.useQuota(successCount);
        }

        const allSuccessful = results.every(result => result.success);
        const someSuccessful = results.some(result => result.success);

        res.status(allSuccessful ? 200 : someSuccessful ? 207 : 400).json({
            success: allSuccessful,
            message: allSuccessful ? 'All SMS sent successfully' : someSuccessful ? 'Some SMS sent successfully' : 'No SMS sent successfully',
            results,
            logId: smsLog._id,
            quotaRemaining: user.smsQuota - user.smsUsed - successCount
        });
    } catch (error) {
        console.error('Error processing bulk SMS:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process bulk SMS',
            error: error.message
        });
    }
});

// Send individual SMS endpoint
router.post('/send-individual-sms', auth, validateIndividualSms, async (req, res) => {
    try {
        const { messages, callback, identifier_id, sender } = req.body;
        const user = req.user;

        // Check SMS quota
        if (!user.hasQuota(messages.length)) {
            return res.status(400).json({
                success: false,
                message: `Insufficient SMS quota. You have ${user.smsQuota - user.smsUsed} SMS remaining, but requested ${messages.length}`
            });
        }

        // Format phone numbers
        const formattedMessages = messages.map(entry => ({
            ...entry,
            phoneNumber: entry.phoneNumber.startsWith('+') ? entry.phoneNumber : `+${entry.phoneNumber}`
        }));

        // Create SMS log entry
        const smsLog = new SmsLog({
            userId: user._id,
            type: 'individual',
            recipients: formattedMessages.map(entry => ({
                phoneNumber: entry.phoneNumber,
                message: entry.message,
                status: 'pending'
            })),
            totalRecipients: formattedMessages.length,
            identifier_id,
            sender: sender || process.env.AFROMESSAGE_SENDER,
            callback: callback || process.env.AFROMESSAGE_CALLBACK
        });

        const results = [];
        let successCount = 0;
        let failedCount = 0;

        // Send SMS for each message entry
        for (let i = 0; i < formattedMessages.length; i++) {
            const entry = formattedMessages[i];
            try {
                const url = `${baseUrl}?identifier_id=${identifier_id}&sender=${sender || process.env.AFROMESSAGE_SENDER}&to=${entry.phoneNumber}&message=${encodeURIComponent(entry.message)}&callback=${callback || process.env.AFROMESSAGE_CALLBACK}`;

                const response = await axios.get(url, { headers });

                if (response.status === 200 && response.data.acknowledge === 'success') {
                    results.push({
                        phoneNumber: entry.phoneNumber,
                        message: entry.message,
                        success: true,
                        data: response.data,
                        messageStatus: 'SMS sent successfully'
                    });
                    smsLog.recipients[i].status = 'success';
                    smsLog.recipients[i].response = response.data;
                    successCount++;
                } else {
                    results.push({
                        phoneNumber: entry.phoneNumber,
                        message: entry.message,
                        success: false,
                        messageStatus: response.status === 200 ? 'API error' : 'HTTP error',
                        data: response.status === 200 ? response.data : { status: response.status }
                    });
                    smsLog.recipients[i].status = 'failed';
                    smsLog.recipients[i].response = response.data;
                    failedCount++;
                }
            } catch (error) {
                results.push({
                    phoneNumber: entry.phoneNumber,
                    message: entry.message,
                    success: false,
                    messageStatus: 'Failed to send SMS',
                    error: error.message
                });
                smsLog.recipients[i].status = 'failed';
                smsLog.recipients[i].response = { error: error.message };
                failedCount++;
            }
        }

        // Update SMS log with results
        smsLog.successCount = successCount;
        smsLog.failedCount = failedCount;
        await smsLog.save();

        // Update user's SMS usage (only count successful sends)
        if (successCount > 0) {
            await user.useQuota(successCount);
        }

        const allSuccessful = results.every(result => result.success);
        const someSuccessful = results.some(result => result.success);

        res.status(allSuccessful ? 200 : someSuccessful ? 207 : 400).json({
            success: allSuccessful,
            message: allSuccessful ? 'All SMS sent successfully' : someSuccessful ? 'Some SMS sent successfully' : 'No SMS sent successfully',
            results,
            logId: smsLog._id,
            quotaRemaining: user.smsQuota - user.smsUsed - successCount
        });
    } catch (error) {
        console.error('Error processing individual SMS:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process individual SMS',
            error: error.message
        });
    }
});

// Get SMS history
router.get('/history', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const logs = await SmsLog.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .select('-recipients.response'); // Exclude detailed response data

        const total = await SmsLog.countDocuments({ userId: req.user._id });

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
        console.error('Error fetching SMS history:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch SMS history'
        });
    }
});

// Get specific SMS log details
router.get('/history/:logId', auth, async (req, res) => {
    try {
        const log = await SmsLog.findOne({
            _id: req.params.logId,
            userId: req.user._id
        });

        if (!log) {
            return res.status(404).json({
                success: false,
                message: 'SMS log not found'
            });
        }

        res.json({
            success: true,
            data: log
        });
    } catch (error) {
        console.error('Error fetching SMS log details:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch SMS log details'
        });
    }
});

module.exports = router;