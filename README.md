# Multi-Tenant WhatsApp Messaging API

A production-ready NestJS application that provides multi-tenant WhatsApp messaging capabilities with JWT authentication, role-based access control (RBAC), and real WhatsApp integration via WAHA Docker container.

## 🚀 Features

- **Multi-Tenant Architecture**: Complete tenant isolation at database level
- **JWT Authentication**: Secure authentication with access/refresh tokens
- **Role-Based Access Control (RBAC)**: Three user roles with different permissions
- **Real WhatsApp Integration**: Uses WAHA Docker container for actual WhatsApp messaging
- **RESTful API**: Comprehensive REST API with Swagger documentation
- **Database Support**: PostgreSQL with TypeORM
- **Docker Ready**: Containerized with Docker Compose
- **Production Ready**: Error handling, logging, validation, rate limiting

## 🏗️ Architecture

### Multi-Tenancy
- Complete tenant isolation at database level
- Tenant-scoped JWT tokens
- All operations automatically filtered by tenant ID

### User Roles
- **TENANT_ADMIN**: Full control within tenant (create sessions, manage users)
- **MANAGER**: Message management and reporting
- **AGENT**: Send and receive messages only

### WhatsApp Integration
- Real WhatsApp Web API integration via WAHA Docker container
- QR code generation for device linking
- Message sending and receiving
- Session management with status tracking

## 🛠️ Tech Stack

- **Backend**: NestJS, TypeScript
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT with Passport
- **WhatsApp**: WAHA Docker Container
- **Documentation**: Swagger/OpenAPI
- **Containerization**: Docker & Docker Compose
- **Testing**: Jest

## 📋 Prerequisites

- Node.js 18+
- Docker and Docker Compose
- PostgreSQL (local or Docker)

## 🚀 Quick Start

### 1. Clone and Install
```bash
git clone <repository-url>
cd nestjs-multitenant-api
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start Services with Docker
```bash
# Start PostgreSQL and WAHA
docker-compose up -d

# Or start individual services
docker-compose up -d postgres
docker-compose up -d waha
```

### 4. Run Migrations and Seed
```bash
npm run migration:run
npm run seed
```

### 5. Start the API
```bash
npm run start:dev
```

## 🌐 Access Points

- **API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api/docs
- **WAHA Dashboard**: http://localhost:3001/dashboard

## 🔐 Demo Credentials

```json
{
  "admin": {
    "email": "admin@acme.com",
    "password": "admin123",
    "role": "TENANT_ADMIN"
  },
  "manager": {
    "email": "manager@acme.com",
    "password": "manager123",
    "role": "MANAGER"
  },
  "agent": {
    "email": "agent@acme.com",
    "password": "agent123",
    "role": "AGENT"
  }
}
```

## 📱 WhatsApp Integration Flow

1. **Login** to get JWT token
2. **Create WhatsApp Session** via API
3. **Start Session** to generate QR code
4. **Scan QR Code** with WhatsApp mobile app
5. **Send Messages** through the API

### Example API Calls

```bash
# 1. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@acme.com", "password": "admin123"}'

# 2. Create Session
curl -X POST http://localhost:3000/api/waha/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name": "my-whatsapp", "engine": "WEBJS"}'

# 3. Start Session
curl -X POST http://localhost:3000/api/waha/sessions/SESSION_ID/start \
  -H "Authorization: Bearer YOUR_TOKEN"

# 4. Get QR Code
curl http://localhost:3000/api/waha/sessions/SESSION_ID/qr \
  -H "Authorization: Bearer YOUR_TOKEN"

# 5. Send Message
curl -X POST http://localhost:3000/api/messages/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "sessionId": "SESSION_ID",
    "to": "1234567890",
    "text": "Hello from API!",
    "metadata": {"source": "api"}
  }'
```

## 🐳 Docker Services

The project uses Docker Compose with the following services:

### PostgreSQL Database
```yaml
postgres:
  image: postgres:15
  ports: ["5432:5432"]
  environment:
    POSTGRES_DB: multitenant_messaging
    POSTGRES_USER: postgres
    POSTGRES_PASSWORD: postgres
```

### WAHA WhatsApp Service
```yaml
waha:
  image: devlikeapro/waha:latest
  platform: linux/amd64
  ports: ["3001:3000"]
  environment:
    WAHA_API_KEY: secure-waha-api-key-2024
    WAHA_PRINT_QR: true
    WAHA_LOG_LEVEL: info
    WAHA_DASHBOARD_ENABLED: true
```

### Commands
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f waha
docker-compose logs -f postgres

# Stop services
docker-compose down

# Restart WAHA service
docker-compose restart waha
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - User logout

### WhatsApp Sessions
- `GET /api/waha/sessions` - List sessions
- `POST /api/waha/sessions` - Create session
- `GET /api/waha/sessions/:id` - Get session
- `POST /api/waha/sessions/:id/start` - Start session
- `POST /api/waha/sessions/:id/stop` - Stop session
- `GET /api/waha/sessions/:id/qr` - Get QR code
- `DELETE /api/waha/sessions/:id` - Delete session

### Messages
- `GET /api/messages` - List messages
- `POST /api/messages/send` - Send message
- `GET /api/messages/:id` - Get message

### Users & Tenants
- `GET /api/users/me` - Current user
- `GET /api/users` - List users (admin only)
- `GET /api/tenants/:id` - Get tenant info

### Health Checks
- `GET /api/health` - API health status
- `GET /api/waha/health` - WAHA service health

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📝 Environment Variables

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/multitenant_messaging

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# WAHA
WAHA_URL=http://localhost:3001
WAHA_API_KEY=secure-waha-api-key-2024

# API
PORT=3000
NODE_ENV=development
```

## 🔒 Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting on authentication endpoints
- CORS protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection

## 📈 Production Considerations

- Use managed PostgreSQL in production
- Set up Redis for session management
- Implement message queuing (Bull/Redis)
- Add monitoring (Prometheus/Grafana)
- Set up centralized logging (Winston/ELK)
- Configure SSL/TLS
- Implement backup strategies
- Use container orchestration (Kubernetes)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
