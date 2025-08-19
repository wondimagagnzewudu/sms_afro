const mongoose = require('mongoose');

const smsLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['bulk', 'individual'],
        required: true
    },
    recipients: [{
        phoneNumber: String,
        message: String,
        status: {
            type: String,
            enum: ['success', 'failed', 'pending'],
            default: 'pending'
        },
        response: mongoose.Schema.Types.Mixed
    }],
    totalRecipients: {
        type: Number,
        required: true
    },
    successCount: {
        type: Number,
        default: 0
    },
    failedCount: {
        type: Number,
        default: 0
    },
    identifier_id: String,
    sender: String,
    callback: String
}, {
    timestamps: true
});

module.exports = mongoose.model('SmsLog', smsLogSchema);