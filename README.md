# Auth Microservice
### *(NestJS • Fastify • MongoDB • Mongoose • gRPC • Microservices Architecture)*

The **Clearlink Auth Microservice** is the security and identity backbone of the Clearlink ecosystem. Built with NestJS and Fastify, it provides a highly secure and performant interface for managing user identities, authentication flows, and activity auditing.

---

## Overview

This service provides the following core capabilities:

- **Identity Management** - Full lifecycle management for user accounts and administrative identities.
- **Secure Authentication** - Robust JWT-based authentication (RS256) with support for access and refresh tokens.
- **Activity Auditing** - Comprehensive tracking of user and system activities for security compliance.
- **Microservices Integration** - Seamless communication with internal services (User, Admin, Notification, Analytics) via gRPC.
- **Session Management** - Configurable single-device login constraints to prevent concurrent sessions where required.
- **Cloud Integration** - secure secret management via AWS Secrets Manager and file storage integration with AWS S3.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | NestJS 10.x |
| **HTTP Server** | Fastify |
| **Language** | TypeScript 5.x |
| **Database** | MongoDB  |
| **ORM** | Mongoose  TypeScript |
| **Microservices** | gRPC |
| **Caching** | Redis |
| **Authentication** | Passport (JWT - RS256) |
| **Validation** | class-validator, class-transformer |
| **Documentation** | Swagger / OpenAPI |
| **Logging** | Pino (pino-pretty) |
| **I18n** | nestjs-i18n |

---

## Project Structure

```
src/
├── common/                    # Shared utilities, constants, and decorators
├── config/                    # Configuration management
│   └── configuration.ts       # Environment configuration loading
├── database/                  # Database layer
│   ├── mongo/                 # Mongoose schemas/models
│   ├── mysql/                 # Sequelize models and migrations
│   └── repository/            # Data access layer
├── i18n/                      # Internationalization files (en, ar)
├── middlewares/               # Global middleware
│   ├── filters/               # Exception filters
│   └── interceptors/          # Response & error interceptors
├── modules/                   # Feature modules
│   ├── auth/                  # Core identity and authentication logic
│   ├── activity-log/          # Security auditing and activity tracking
│   ├── migration/             # Database migration logic
│   └── grpc/                  # gRPC clients and configurations
├── providers/                 # External service providers (AWS, Mail, etc.)
├── proto/                     # gRPC protocol buffers (.proto files)
├── swagger/                   # Swagger/OpenAPI configuration
├── utils/                     # Utility functions
├── app.module.ts              # Root application module
└── main.ts                    # Application entry point
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Build the application for production |
| `npm run start` | Start the application |
| `npm run dev` | Start with NODE_ENV=dev and watch mode |
| `npm run local` | Start with NODE_ENV=local and watch mode |
| `npm run start:prod` | Start production server from compiled code |
| `npm run lint` | Run ESLint to find and fix issues |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |

---

## Getting Started

### Prerequisites

- Node.js (v20)
- MongoDB server
- Redis server

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd clearlink-backend-auth
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**

   Create a `.env` file in the root directory for local development.

   **Required Environment Variables (Example):**
   ```env
   NODE_ENV=local
   AUTH_PORT=3004
   AUTH_API_URL=http://localhost:3004
   APP_URL=http://localhost:3004
   
   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/clearlink_auth
   
   # Redis
   REDIS_HOST=localhost
   REDIS_PORT=6379
   
   # gRPC
   GRPC_AUTH=localhost:30040
   GRPC_ADMIN=localhost:30050
   ```

4. **Run the application**
   ```bash
   # Local development mode
   npm run local
   ```

5. **Access the application**
   - API Base: `http://localhost:3004/auth/api/v1`
   - Swagger UI: `http://localhost:3004/auth/api-docs`

---

## Configuration

### Environment Variables
The application uses `@nestjs/config`. Configuration is loaded via `src/config/configuration.ts`. It supports both local `.env` files and dynamic secret fetching from AWS Secrets Manager using the `fetchSecrets` utility.

### API Prefix
All API endpoints are globally prefixed with `/{SERVICE_NAME}/api/v1` (e.g., `/auth/api/v1`) as defined in `main.ts`.

---

## Security

The service utilizes **JWT Authentication** (RS256) for secure access.
- **RS256 Keys**: Requires a private key (`jwtRS256.key`) and public key (`jwtRS256.key.pub`) located in the `keys/` directory.
- **Session Control**: Supports enforcement of single-device login for specific user types via the `IS_SINGLE_DEVICE_LOGIN` configuration.

---

## API Documentation

Interactive API documentation is powered by Swagger:
- **Swagger UI**: `http://localhost:<PORT>/auth/api-docs`

The documentation covers:
- **Authentication**: Login, Signup, Logout, and Token Refresh.
- **Activity Logs**: Auditing administrative and user actions.
- **Profile**: Identity management and verification.

---

## Docker

A `Dockerfile` is provided for production-ready containerization.

Build example:
```bash
docker build -t clearlink-auth:latest .
```
