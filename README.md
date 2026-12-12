# E-Commerce Backend API

A RESTful e-commerce backend built with **NestJS**, **TypeScript**, **TypeORM**, and **MySQL**. The project is structured around feature-based NestJS modules and demonstrates common backend patterns such as JWT authentication, role- and permission-based authorization, Redis caching, background jobs, event-driven workflows, scheduled tasks, and payment-gateway integration.

> **Project status:** Portfolio / learning project — work in progress.  
> This repository contains the backend API only. It is not presented as a production-ready e-commerce platform.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Requirements](#requirements)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Database Seeding](#database-seeding)
- [API Documentation](#api-documentation)
- [API Overview](#api-overview)
- [Caching Strategy](#caching-strategy)
- [Background Jobs and Events](#background-jobs-and-events)
- [Available Scripts](#available-scripts)
- [Current Limitations and Next Steps](#current-limitations-and-next-steps)

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication using Passport.
- Role-based access control (RBAC).
- Permission-based access control (PBAC).
- Custom decorators and guards for public routes, roles, and permissions.
- Permission and role seeding.

### E-Commerce Functionality
- Product and category management.
- Paginated product listing.
- Product bookmarks.
- Shopping basket operations.
- Address management.
- Order creation, retrieval, update, and deletion.
- Order status management.
- Zibal payment request and verification endpoints.

### Redis and Caching
- A dedicated Redis service built on `ioredis`.
- Redis `GET`, `SET`, and `DEL` operations.
- Key-pattern deletion helper.
- Redis-backed caching for paginated product lists.
- Redis-backed weather response caching.
- Cache Manager configured with a Redis store.

### Background Processing and Events
- Bull queue integration backed by Redis.
- SMS jobs with delay, retry attempts, and backoff configuration.
- NestJS Event Emitter for application-level events.
- Event listeners for order-factor and SMS-related events.

### Scheduled Tasks and Request Tracking
- IP request tracking middleware.
- Temporary IP blocking based on request frequency.
- Scheduled cleanup of expired IP-block records.

### Cross-Cutting Concerns
- Global JWT, role, and permission guards.
- Request logging middleware.
- Logging and response-formatting interceptors.
- Global exception filter.
- DTO validation with `class-validator` and `class-transformer`.
- Swagger / OpenAPI documentation.

## Technology Stack

| Area | Technologies |
|---|---|
| Framework | NestJS |
| Language | TypeScript |
| Runtime | Node.js |
| Database | MySQL |
| ORM | TypeORM |
| Authentication | Passport, JWT, bcrypt |
| Authorization | Custom RBAC and PBAC guards |
| Cache | Redis, ioredis, Cache Manager, Keyv |
| Background jobs | Bull |
| Application events | `@nestjs/event-emitter` |
| Scheduled tasks | `@nestjs/schedule` |
| API documentation | NestJS Swagger |
| Validation | class-validator, class-transformer |
| Tests tooling | Vitest, Supertest, `@nestjs/testing` |

## Architecture

The application follows NestJS's modular architecture. Each feature is separated into a module containing its controller, service, DTOs, and entities where applicable.

```text
src/
├── address/        # Address management
├── auth/           # Authentication, JWT, roles, permissions, guards
├── categories/     # Product categories
├── exceptions/     # Global exception filter
├── interceptors/   # Logging and response formatting
├── ip-tracker/     # IP tracking and temporary blocking
├── middlewares/    # Request and body logging
├── orders/         # Orders, payment flow, event listeners
├── products/       # Products, bookmarks, shopping basket
├── redis/          # Redis connection and reusable Redis methods
├── seeder/         # Initial roles and permissions
├── sms/            # SMS queue, processor, and event listener
├── tasks/          # Scheduled cleanup jobs
├── tickets/        # Support tickets and replies
├── users/          # User management
└── weathers/       # External weather API and Redis caching
```

## Requirements

Make sure the following services are available in your development environment:

- Node.js and npm.
- MySQL.
- Redis.

## Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd nestjs-ecommerce-api
```

### 2. Install dependencies

```bash
npm install
```

If you use npm and the lockfile is committed, `npm ci` is also suitable for a clean dependency installation.

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env
```

On Windows Command Prompt:

```cmd
copy .env.example .env
```

Fill in the required values in `.env`. See [Environment Variables](#environment-variables).

### 4. Start MySQL and Redis

Make sure MySQL and Redis are running and that the configured database exists.

### 5. Start the application

```bash
npm run start:dev
```

The API listens on port `3000` by default, unless `PORT` is configured.

## Environment Variables

The project includes an `.env.example` file. Configure the following values:

| Variable | Description |
|---|---|
| `PORT` | HTTP server port (defaults to `3000` in the bootstrap file) |
| `DB_HOST` | MySQL host |
| `DB_PORT` | MySQL port |
| `DB_USERNAME` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_DATABASE` | MySQL database name |
| `JWT_SECRET_KEY` | Secret used to sign and verify JWTs |
| `JWT_EXPIRATION` | JWT expiration setting |
| `REDIS_URL` | Redis connection URL used by Cache Manager |
| `ZIBAL_MERCHANT` | Zibal merchant identifier |
| `ZIBAL_CALLBACK_URL` | Intended payment callback URL; ensure the payment service uses this setting |
| `PAYMENT_URL` | Payment gateway URL prefix used to construct the payment link |
| `WEATHER_API_TOKEN` | Add this variable when moving the weather-provider token out of the source code |

**Important:** Never commit your real `.env` file, database credentials, JWT secret, payment credentials, or external API tokens. Use `.env.example` only for variable names and safe placeholders.

## Running the Application

### Development

```bash
npm run start:dev
```

### Standard start

```bash
npm run start
```

### Production build

```bash
npm run build
npm run start:prod
```

### Seed roles and permissions

The project currently seeds initial roles and permissions through the seeder's application-bootstrap lifecycle hook. A separate seed script is also configured:

```bash
npm run seed
```

Review the seeder lifecycle before relying on the standalone command: the current seeder is invoked both by the application-bootstrap hook and explicitly by `src/seed.ts`.

## API Documentation

After starting the application, open:

```text
http://localhost:3000/api
```

Swagger UI provides the available endpoints, request DTO schemas, and bearer-token authorization support.

## API Overview

The following is a high-level overview. Swagger is the source of truth for the current request and response schemas.

| Area | Base path | Examples |
|---|---|---|
| Authentication | `/auth` | `POST /auth/register`, `POST /auth/login` |
| Products | `/products` | `GET /products?page=1&limit=10`, `POST /products`, `PATCH /products/:id`, `DELETE /products/:id` |
| Categories | `/categories` | `GET /categories`, `POST /categories`, `GET /categories/:id` |
| Users | `/users` | `GET /users`, `POST /users`, `PATCH /users/:id` |
| Addresses | `/address` | `GET /address`, `POST /address`, `PATCH /address/:id` |
| Orders | `/orders` | `POST /orders`, `GET /orders`, `GET /orders/:id` |
| Payment | `/orders` | `POST /orders/start-payment`, `POST /orders/verify-payment` |
| Support tickets | `/tickets` | `POST /tickets`, `GET /tickets`, `GET /tickets/:id` |
| Weather | `/weathers` | `GET /weathers?city=tehran` |
| SMS queue | `/sms` | `POST /sms/send` |

Most protected endpoints require a JWT bearer token. Access is additionally controlled by the configured role and permission metadata.

## Caching Strategy

The product listing service caches each pagination combination under a separate Redis key. For example:

```text
getList:product:page:1:limit:10
getList:product:page:2:limit:10
getList:product:page:1:limit:20
```

This prevents one page or page size from incorrectly reusing another page's cached result.

The current implementation uses a 30-minute TTL for product-list entries. Product-list cache invalidation should run after every operation that changes the list, including product creation, update, and deletion.

Weather responses are also cached in Redis to reduce repeated calls to the external provider.

## Background Jobs and Events

### Bull Queue

The `sms-queue` processes jobs named `send-sms`. Jobs are configured with retry attempts, backoff, and delayed execution.

**Current implementation note:** the queue processor currently logs the SMS payload; it does not yet connect to a real SMS provider.

### Event Emitter

The order workflow emits application events such as:

- `factor.create`
- `sms.send`

Listeners currently demonstrate where invoice/factor creation and SMS-related side effects can be handled.

### Scheduled Tasks

A scheduled task invokes cleanup logic for expired IP-block records.

## Available Scripts

| Command | Description |
|---|---|
| `npm run start` | Start the application |
| `npm run start:dev` | Start in watch mode |
| `npm run start:debug` | Start in debug/watch mode |
| `npm run build` | Compile the application |
| `npm run start:prod` | Run the compiled application |
| `npm run seed` | Build and execute the standalone seeder script |
| `npm run test` | Run Vitest |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:cov` | Run Vitest with coverage |
| `npm run test:e2e` | Run the configured e2e test command |
| `npm run lint` | Run Oxlint |
| `npm run format` | Format source and test TypeScript files |

The supplied project archive contains the Vitest configuration and test scripts, but no test spec files were included.

## Current Limitations and Next Steps

This project is still evolving. The following items should be addressed before treating it as production-ready:

- Move the weather-provider token into environment configuration and rotate any token that has been exposed.
- Remove or redact sensitive request-body logging. Authentication payloads must never be logged with plaintext passwords.
- Replace TypeORM `synchronize: true` with reviewed database migrations for production.
- Apply product-cache invalidation after product updates and deletions as well as creation; replace Redis `KEYS` pattern lookup with a `SCAN`-based implementation for production use.
- Review permission decorators on product and category controllers. Controller-level create permissions currently affect read routes too; permissions should be applied to the appropriate handlers.
- Review order creation: validate that the selected address belongs to the authenticated user, calculate totals from item quantities, and use a database transaction for the order and its items.
- Do not accept payment status or paid timestamps directly from an untrusted client. Harden payment verification by validating the order, amount, gateway response, ownership, and duplicate verification behavior.
- Configure a real payment callback URL and verify the payment flow end to end.
- Integrate an actual SMS provider and protect the SMS enqueue endpoint with authentication, authorization, and rate limiting.
- Sanitize unexpected exception responses so internal error details are not returned to API clients.
- Add unit and e2e tests for authentication, permissions, products, order creation, payment verification, Redis behavior, and queue processing.
- Review the seeder lifecycle to avoid executing the seed operation twice when using the standalone seed command.

## Project Scope

This repository focuses on backend API development and NestJS application architecture. It does not include a frontend application.

---

Built as a hands-on backend engineering project with NestJS and TypeScript.
