const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

const validateRegister = [
    body('username')
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    
    handleValidationErrors
];

const validateLogin = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
    
    handleValidationErrors
];

const validateBulkSms = [
    body('phoneNumbers')
        .isArray({ min: 1 })
        .withMessage('phoneNumbers must be a non-empty array'),
    
    body('phoneNumbers.*')
        .matches(/^\+?\d{10,15}$/)
        .withMessage('Invalid phone number format'),
    
    body('message')
        .trim()
        .isLength({ min: 1, max: 1600 })
        .withMessage('Message must be between 1 and 1600 characters'),
    
    body('identifier_id')
        .notEmpty()
        .withMessage('identifier_id is required'),
    
    handleValidationErrors
];

const validateIndividualSms = [
    body('messages')
        .isArray({ min: 1 })
        .withMessage('messages must be a non-empty array'),
    
    body('messages.*.phoneNumber')
        .matches(/^\+?\d{10,15}$/)
        .withMessage('Invalid phone number format'),
    
    body('messages.*.message')
        .trim()
        .isLength({ min: 1, max: 1600 })
        .withMessage('Message must be between 1 and 1600 characters'),
    
    body('identifier_id')
        .notEmpty()
        .withMessage('identifier_id is required'),
    
    handleValidationErrors
];

module.exports = {
    validateRegister,
    validateLogin,
    validateBulkSms,
    validateIndividualSms
};