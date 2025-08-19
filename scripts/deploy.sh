#!/bin/bash

# SMS Management System Deployment Script
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
COMPOSE_FILE="docker-compose.yml"
ENV_FILE=".env"
BACKUP_DIR="/var/backups/sms-management"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_requirements() {
    log_info "Checking requirements..."
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed"
        exit 1
    fi
    
    log_info "Requirements check passed"
}

setup_environment() {
    log_info "Setting up environment..."
    
    if [ ! -f "$ENV_FILE" ]; then
        if [ -f "docker/.env.example" ]; then
            cp docker/.env.example "$ENV_FILE"
            log_warn "Created .env file from example. Please update it with your configuration."
            log_warn "Especially update: JWT_SECRET, MONGO_ROOT_PASSWORD, AFROMESSAGE_API_TOKEN"
            read -p "Press enter to continue after updating .env file..."
        else
            log_error ".env file not found and no example available"
            exit 1
        fi
    fi
    
    # Create necessary directories
    sudo mkdir -p /var/lib/mongodb /var/lib/mongodb-config /var/log/sms-app /var/uploads/sms-app "$BACKUP_DIR"
    sudo chown -R 1001:1001 /var/log/sms-app /var/uploads/sms-app
    
    log_info "Environment setup completed"
}

build_application() {
    log_info "Building application..."
    docker-compose -f "$COMPOSE_FILE" build --no-cache
    log_info "Build completed"
}

deploy_application() {
    log_info "Deploying application..."
    
    # Stop existing containers
    docker-compose -f "$COMPOSE_FILE" down
    
    # Start services
    docker-compose -f "$COMPOSE_FILE" up -d
    
    # Wait for services to be healthy
    log_info "Waiting for services to be healthy..."
    sleep 30
    
    # Check health
    if docker-compose -f "$COMPOSE_FILE" ps | grep -q "unhealthy"; then
        log_error "Some services are unhealthy"
        docker-compose -f "$COMPOSE_FILE" logs
        exit 1
    fi
    
    log_info "Deployment completed successfully"
}

backup_database() {
    log_info "Creating database backup..."
    
    BACKUP_FILE="$BACKUP_DIR/backup_$(date +%Y%m%d_%H%M%S).tar.gz"
    
    docker-compose -f "$COMPOSE_FILE" exec -T mongodb mongodump --archive | gzip > "$BACKUP_FILE"
    
    # Keep only last 7 backups
    find "$BACKUP_DIR" -name "backup_*.tar.gz" -mtime +7 -delete
    
    log_info "Backup created: $BACKUP_FILE"
}

restore_database() {
    if [ -z "$1" ]; then
        log_error "Please provide backup file path"
        exit 1
    fi
    
    BACKUP_FILE="$1"
    
    if [ ! -f "$BACKUP_FILE" ]; then
        log_error "Backup file not found: $BACKUP_FILE"
        exit 1
    fi
    
    log_warn "This will restore the database from backup. All current data will be lost."
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        log_info "Restoring database from: $BACKUP_FILE"
        gunzip -c "$BACKUP_FILE" | docker-compose -f "$COMPOSE_FILE" exec -T mongodb mongorestore --archive --drop
        log_info "Database restored successfully"
    else
        log_info "Restore cancelled"
    fi
}

show_logs() {
    SERVICE="${1:-}"
    if [ -n "$SERVICE" ]; then
        docker-compose -f "$COMPOSE_FILE" logs -f "$SERVICE"
    else
        docker-compose -f "$COMPOSE_FILE" logs -f
    fi
}

show_status() {
    log_info "Service Status:"
    docker-compose -f "$COMPOSE_FILE" ps
    
    log_info "Resource Usage:"
    docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}"
}

update_application() {
    log_info "Updating application..."
    
    # Create backup before update
    backup_database
    
    # Pull latest images
    docker-compose -f "$COMPOSE_FILE" pull
    
    # Rebuild and restart
    build_application
    deploy_application
    
    log_info "Update completed"
}

cleanup() {
    log_info "Cleaning up unused Docker resources..."
    docker system prune -f
    docker volume prune -f
    log_info "Cleanup completed"
}

# Main script
case "${1:-}" in
    "deploy")
        check_requirements
        setup_environment
        build_application
        deploy_application
        ;;
    "update")
        check_requirements
        update_application
        ;;
    "backup")
        backup_database
        ;;
    "restore")
        restore_database "$2"
        ;;
    "logs")
        show_logs "$2"
        ;;
    "status")
        show_status
        ;;
    "stop")
        log_info "Stopping services..."
        docker-compose -f "$COMPOSE_FILE" down
        ;;
    "start")
        log_info "Starting services..."
        docker-compose -f "$COMPOSE_FILE" up -d
        ;;
    "restart")
        log_info "Restarting services..."
        docker-compose -f "$COMPOSE_FILE" restart
        ;;
    "cleanup")
        cleanup
        ;;
    *)
        echo "SMS Management System Deployment Script"
        echo ""
        echo "Usage: $0 {deploy|update|backup|restore|logs|status|stop|start|restart|cleanup}"
        echo ""
        echo "Commands:"
        echo "  deploy   - Initial deployment of the application"
        echo "  update   - Update the application to latest version"
        echo "  backup   - Create database backup"
        echo "  restore  - Restore database from backup file"
        echo "  logs     - Show application logs (optional: service name)"
        echo "  status   - Show service status and resource usage"
        echo "  stop     - Stop all services"
        echo "  start    - Start all services"
        echo "  restart  - Restart all services"
        echo "  cleanup  - Clean up unused Docker resources"
        echo ""
        echo "Examples:"
        echo "  $0 deploy"
        echo "  $0 logs sms-app"
        echo "  $0 restore /var/backups/sms-management/backup_20231201_120000.tar.gz"
        exit 1
        ;;
esac