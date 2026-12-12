# LinkFlow — URL Shortener & Link Management Platform

<p align="center">
  <img src="https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge" />
  <img src="https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Redis-Cache-DC382D?style=for-the-badge&logo=redis&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Containerization-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
</p>

<p align="center">
  <b>A full-stack URL shortening and link management platform focused on performance, reliability, and efficient database operations.</b>
  <br/><br/>
  <a href="https://linkflow-web.onrender.com">Live Application</a> •
  <a href="https://linkflow-api-dp4p.onrender.com/health">API Health</a>
</p>

---

## Overview

**LinkFlow** is a production-deployed URL shortening platform that allows authenticated users to create, manage, search, copy, and delete shortened URLs.

Built with React, FastAPI, PostgreSQL, and Redis, the platform uses optimized database operations, connection pooling, and caching to improve application responsiveness and resource efficiency.

### Key Features

- **URL Shortening:** Generate unique, shareable short URLs.
- **Authentication:** JWT-based authentication with Argon2 password verification.
- **Dashboard:** Centralized link creation and management.
- **Link Search:** Search by short code, short URL, or destination URL.
- **Copy Links:** Copy frontend-branded shortened URLs.
- **Safe Deletion:** Reusable confirmation dialog with error handling.
- **Caching:** Redis integration for caching and rate limiting.
- **Database Optimization:** Separate read/write pools and atomic SQL operations.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Python, FastAPI |
| Database | PostgreSQL 18.7, Neon |
| Caching | Redis |
| Authentication | JWT, Argon2 |
| Database Access | Psycopg, Connection Pooling |
| Containerization | Docker, Docker Compose |
| Deployment | Render |

## System Architecture

LinkFlow follows a decoupled frontend-backend architecture with independently deployed services.

```mermaid
flowchart TB
    U["User / Browser"]

    subgraph FE["Frontend - Render Static Site"]
        UI["React + Vite"]
        DASH["Dashboard"]
        LINKS["My Links / Search"]
    end

    subgraph BE["Backend - Render Docker Service"]
        API["FastAPI"]
        AUTH["JWT Authentication"]
        URL["URL Management"]
        RP["Read Pool"]
        WP["Transactional Write Pool"]
    end

    DB[("Neon PostgreSQL")]
    REDIS[("Redis")]

    U --> UI
    UI --> DASH
    UI --> LINKS
    UI -->|"HTTPS"| API

    API --> AUTH
    API --> URL
    AUTH --> RP
    URL --> RP
    URL --> WP

    RP --> DB
    WP --> DB
    URL <--> REDIS

    style FE fill:#102A43,stroke:#38BDF8,color:#FFFFFF
    style BE fill:#12372A,stroke:#34D399,color:#FFFFFF
```

**Architecture responsibilities:**

- **React:** User interface, navigation, dashboard, and link management.
- **FastAPI:** Authentication, URL operations, and request processing.
- **PostgreSQL:** Persistent application data.
- **Redis:** Caching and rate-limiting support.
- **Docker:** Consistent backend runtime and local development environment.

## Core Workflows

### 1. URL Creation

```mermaid
flowchart TD
    A["Submit Destination URL"]
    B["Authenticated API Request"]
    C["Generate Short Code"]
    D["INSERT ... ON CONFLICT DO NOTHING RETURNING"]
    E{"Inserted?"}
    F["Return Short URL"]
    G["Retry with New Code"]

    A --> B --> C --> D --> E
    E -->|Yes| F
    E -->|No| G --> C
```

Uses atomic PostgreSQL insertion to handle short-code collisions without separate existence checks and post-insert refresh queries.

### 2. URL Redirection

Public links use the frontend domain:

`https://linkflow-web.onrender.com/urls/<code>`

Render rewrites `/urls/*` requests to the FastAPI backend, which resolves the destination and returns an HTTP 307 redirect.

### 3. Link Deletion

```mermaid
flowchart LR
    A["Delete"] --> B["Confirmation Dialog"]
    B --> C{"Confirm?"}
    C -->|No| D["Cancel"]
    C -->|Yes| E["Owner-scoped DELETE RETURNING"]
    E --> F["Commit"]
    F --> G["Redis Invalidation"]
    G --> H["Update UI"]
```

Deletion uses owner-scoped SQL operations, and Redis invalidation occurs after transaction commit.

## Performance Engineering

A major engineering focus was identifying and reducing database-related application latency.

Initial investigation revealed that PostgreSQL query execution was fast, while database round trips and connection-management overhead contributed significantly to request latency.

### Optimizations Implemented

| Optimization | Benefit |
|---|---|
| Combined user and link listing query | Reduced database round trips |
| Atomic `INSERT ... ON CONFLICT` | Eliminated separate collision checks |
| `DELETE ... RETURNING` | Eliminated separate deletion lookup |
| Dedicated autocommit read pool | Reduced eligible read-path overhead |
| Transactional write pool | Preserved transaction handling |
| Connection warm-up | Improved first-write latency |
| Release DB connection before Argon2 verification | Improved connection utilization |
| Parallel dashboard data loading | Reduced sequential frontend waiting |
| Shared link collection | Avoided duplicate data fetching |

### Before vs After

<sub>Local Docker browser measurements; not Render production measurements.</sub>

| Request | Before | After |
|---|---:|---:|
| Login | 2.15 s | **333 ms** |
| `/auth/me` | 734 ms | **275 ms** |
| `/urls/my` | 1.02 s | **273 ms** |
| First create after restart | 5.26 s | **1.40 s** |

**Measured latency reduction:**

- Login: ~84.5%
- Authentication verification: ~62.5%
- Link listing: ~73.2%
- First creation after restart: ~73.4%

These are response-time reductions from local measurements, not throughput improvements.

## Production Deployment

LinkFlow is deployed on Render with Neon PostgreSQL and Redis.

| Component | Deployment |
|---|---|
| Frontend | [linkflow-web](https://linkflow-web.onrender.com) |
| Backend | [linkflow-api](https://linkflow-api-dp4p.onrender.com) |
| Database | Neon PostgreSQL — AWS Ohio |
| Cache | Render Key Value — Ohio |

**Deployment configuration:**

- Frontend: React/Vite static build (`frontend/`, `dist`).
- Backend: Docker Web Service (`backend/Dockerfile`).
- FastAPI binds to `0.0.0.0:8000`.
- Health check: `/health`.
- Frontend API configuration: `VITE_API_BASE_URL`.
- Public short-link routing through Render rewrites.

Docker Compose remains the local full-stack environment, running React through Nginx alongside FastAPI and Redis.

## Testing & Verification

- Six backend tests passed.
- Production frontend build passed.
- Headless browser tests verified search, clearing filters, cancellation, failed deletion, retry, and successful deletion.
- Live backend health returned HTTP 200.
- Hosted login verified.
- Link creation returned HTTP 201.
- Public short-link routing returned HTTP 307.
- CORS preflight verified for the configured frontend origin.

## Project Structure

```text
linkflow/
│
├── backend/
│   ├── Dockerfile
│   └── app/
│       └── api/
│           └── urls.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── DeleteLinkDialog.jsx
│   │   └── pages/
│   │       └── LinksPage.jsx
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

## Local Setup

**Prerequisites:** Git, Docker Desktop, and Docker Compose.

```bash
git clone <YOUR_REPOSITORY_URL>
cd linkflow
docker compose up --build
```

Stop the application:

```bash
docker compose down
```

## Engineering Highlights

- Designed and deployed a decoupled full-stack application.
- Optimized PostgreSQL access through separate read and write connection pools.
- Reduced database round trips using atomic SQL operations.
- Improved measured local API response latency by up to approximately 84%.
- Integrated Redis for caching and rate-limiting functionality.
- Implemented JWT authentication and owner-scoped resource operations.
- Maintained Docker-based local development alongside cloud deployment.

---

## Author

**Pratham Raikar**

AI & Data Science Student | Full-Stack Developer 

[GitHub](https://github.com/Prathamr17) · [LinkedIn](https://www.linkedin.com/pratham-raikar8/)

<p align="center">
  <b>LinkFlow — Shorten links. Optimize performance. Build reliably.</b>
  <br/>
  <a href="https://linkflow-web.onrender.com">Explore Live Application →</a>
</p>
