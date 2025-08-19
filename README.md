# SMS Management System

A full-scale SMS management system with user authentication, JWT authorization, and a React frontend. Built with Node.js, Express, MongoDB, and React.

## Features

### Backend Features
- **User Management**: Registration, login, profile management
- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: User and Admin roles
- **SMS Services**: Bulk and individual SMS sending via Afromessage API
- **SMS Quota Management**: Track and limit SMS usage per user
- **SMS History & Logging**: Complete audit trail of all SMS activities
- **Admin Panel**: User management, system statistics, SMS logs
- **Rate Limiting**: API protection against abuse
- **Input Validation**: Comprehensive request validation
- **Security Headers**: Helmet.js for security best practices

### Frontend Features
- **Modern React UI**: Clean, responsive interface
- **Authentication Flow**: Login/Register with form validation
- **Dashboard**: User statistics and recent activity
- **SMS Sending**: Bulk and individual SMS interfaces
- **SMS History**: Detailed logs with status tracking
- **Profile Management**: User settings and quota information
- **Admin Interface**: User management and system monitoring
- **Real-time Notifications**: Toast notifications for user feedback

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Axios** - HTTP client for API calls
- **Helmet** - Security middleware
- **Express Rate Limit** - Rate limiting
- **Express Validator** - Input validation

### Frontend
- **React 18** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **Lucide React** - Icons

### DevOps & Deployment
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy and load balancer
- **MongoDB** - Database with persistent storage
- **Redis** - Session storage (optional)

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- MongoDB (for local development)

### Docker Deployment (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sms-management-system
   ```

2. **Set up environment variables**
   ```bash
   cp docker/.env.example .env
   # Edit .env file with your configuration
   ```

3. **Deploy with Docker**
   ```bash
   ./scripts/deploy.sh deploy
   ```

4. **Access the application**
   - Frontend: http://localhost:5000
   - API: http://localhost:5000/api
   - Health Check: http://localhost:5000/api/health

### Local Development

1. **Install backend dependencies**
   ```bash
   npm install
   ```

2. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env file with your configuration
   ```

4. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   ```

5. **Start the application**
   ```bash
   # Development mode (both backend and frontend)
   npm run dev:full
   
   # Or separately
   npm run dev      # Backend only
   npm run client   # Frontend only
   ```

## Configuration

### Environment Variables

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/sms_management

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d

# Afromessage API Configuration
AFROMESSAGE_API_TOKEN=your_afromessage_api_token_here
AFROMESSAGE_SENDER=your_sender_name
AFROMESSAGE_CALLBACK=your_callback_url

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Default Admin User

The system creates a default admin user:
- **Username**: admin
- **Email**: admin@smsmanagement.com
- **Password**: admin123
- **Role**: admin

**⚠️ Important**: Change the default admin password after first login!

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <jwt_token>
```

### SMS Endpoints

#### Send Bulk SMS
```http
POST /api/sms/send-bulk-sms
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "phoneNumbers": ["+1234567890", "+0987654321"],
  "message": "Hello from SMS Management System!",
  "identifier_id": "your_identifier",
  "sender": "YourSender",
  "callback": "https://your-callback-url.com"
}
```

#### Send Individual SMS
```http
POST /api/sms/send-individual-sms
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "messages": [
    {
      "phoneNumber": "+1234567890",
      "message": "Personal message for user 1"
    },
    {
      "phoneNumber": "+0987654321",
      "message": "Personal message for user 2"
    }
  ],
  "identifier_id": "your_identifier",
  "sender": "YourSender",
  "callback": "https://your-callback-url.com"
}
```

#### Get SMS History
```http
GET /api/sms/history?page=1&limit=10
Authorization: Bearer <jwt_token>
```

### Admin Endpoints

#### Get System Statistics
```http
GET /api/admin/stats
Authorization: Bearer <admin_jwt_token>
```

#### Get All Users
```http
GET /api/admin/users?page=1&limit=10
Authorization: Bearer <admin_jwt_token>
```

#### Update User Quota
```http
PUT /api/admin/users/:userId/quota
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json

{
  "smsQuota": 500
}
```

## Docker Commands

### Basic Operations
```bash
# Deploy application
./scripts/deploy.sh deploy

# View logs
./scripts/deploy.sh logs
./scripts/deploy.sh logs sms-app

# Check status
./scripts/deploy.sh status

# Stop services
./scripts/deploy.sh stop

# Start services
./scripts/deploy.sh start

# Restart services
./scripts/deploy.sh restart
```

### Database Operations
```bash
# Create backup
./scripts/deploy.sh backup

# Restore from backup
./scripts/deploy.sh restore /path/to/backup.tar.gz

# Update application
./scripts/deploy.sh update
```

### Manual Docker Commands
```bash
# Build and start services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# View running containers
docker-compose ps

# Execute commands in container
docker-compose exec sms-app sh
docker-compose exec mongodb mongosh
```

## Production Deployment

### Using Docker Compose (Production)
```bash
# Use production configuration
docker-compose -f docker/docker-compose.prod.yml up -d

# With Nginx reverse proxy
docker-compose -f docker/docker-compose.prod.yml --profile nginx up -d

# With Redis session storage
docker-compose -f docker/docker-compose.prod.yml --profile redis up -d

# With automated backups
docker-compose -f docker/docker-compose.prod.yml --profile backup up -d
```

### SSL/HTTPS Setup
1. Obtain SSL certificates (Let's Encrypt recommended)
2. Place certificates in `/etc/letsencrypt/`
3. Update nginx configuration for HTTPS
4. Restart nginx service

### Monitoring and Logging
- Application logs: `/var/log/sms-app/`
- Nginx logs: `/var/log/nginx/`
- MongoDB logs: Docker container logs
- Health checks: Built-in Docker health checks

## Security Considerations

### Authentication & Authorization
- JWT tokens with configurable expiration
- Password hashing with bcrypt (12 rounds)
- Role-based access control
- Protected admin routes

### API Security
- Rate limiting on all endpoints
- Input validation and sanitization
- CORS configuration
- Security headers with Helmet.js
- Request size limits

### Database Security
- MongoDB authentication enabled
- Database user with minimal privileges
- Connection string with authentication
- Regular automated backups

### Infrastructure Security
- Non-root user in Docker containers
- Read-only file systems where possible
- Network isolation with Docker networks
- SSL/TLS encryption for production

## Troubleshooting

### Common Issues

#### MongoDB Connection Issues
```bash
# Check MongoDB container status
docker-compose ps mongodb

# View MongoDB logs
docker-compose logs mongodb

# Connect to MongoDB shell
docker-compose exec mongodb mongosh
```

#### Application Not Starting
```bash
# Check application logs
docker-compose logs sms-app

# Check environment variables
docker-compose exec sms-app env

# Restart application
docker-compose restart sms-app
```

#### Frontend Build Issues
```bash
# Rebuild frontend
docker-compose build --no-cache sms-app

# Check build logs
docker-compose logs sms-app
```

### Performance Optimization

#### Database Optimization
- Indexes on frequently queried fields
- Connection pooling
- Query optimization
- Regular maintenance

#### Application Optimization
- Gzip compression
- Static file caching
- Connection keep-alive
- Resource limits

#### Frontend Optimization
- Code splitting
- Asset optimization
- CDN for static assets
- Browser caching

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

## Changelog

### Version 1.0.0
- Initial release
- User authentication and authorization
- SMS sending functionality
- Admin panel
- Docker deployment
- Frontend interface