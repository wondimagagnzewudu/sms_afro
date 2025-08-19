// MongoDB initialization script
// This script runs when the MongoDB container starts for the first time

// Switch to the SMS management database
db = db.getSiblingDB('sms_management');

// Create application user with read/write permissions
db.createUser({
  user: 'sms_app_user',
  pwd: 'sms_app_password_123',
  roles: [
    {
      role: 'readWrite',
      db: 'sms_management'
    }
  ]
});

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
db.users.createIndex({ "createdAt": 1 });

db.smslogs.createIndex({ "userId": 1 });
db.smslogs.createIndex({ "createdAt": -1 });
db.smslogs.createIndex({ "type": 1 });

// Create default admin user
db.users.insertOne({
  username: 'admin',
  email: 'admin@smsmanagement.com',
  password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq9w5KS', // password: admin123
  role: 'admin',
  isActive: true,
  smsQuota: 10000,
  smsUsed: 0,
  createdAt: new Date(),
  updatedAt: new Date()
});

print('MongoDB initialization completed successfully!');