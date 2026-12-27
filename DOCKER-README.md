# Docker Setup Guide

This project supports Docker containerization with MongoDB, Express server, and React client running as distributed containers.

## Prerequisites

- Docker Desktop installed and running
- Docker Compose v2.0 or higher

## Quick Start

### 1. Build and Start All Services

```bash
docker compose up --build
```

This command will:
- Build the server and client Docker images
- Start MongoDB container with persistent storage
- Start the Express server container (port 5001)
- Start the React client container (port 3000)

### 2. Access the Application

- **Client (React)**: http://localhost:3000
- **Server (API)**: http://localhost:5001
- **MongoDB**: localhost:27017

### 3. Stop the Services

Press `Ctrl+C` in the terminal, then run:

```bash
docker compose down
```

### 4. Stop and Remove Volumes

To completely remove all containers, networks, and persistent data:

```bash
docker compose down -v
```

## Development Workflow

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f server
docker compose logs -f client
docker compose logs -f mongo
```

### Rebuild After Code Changes

```bash
docker compose up --build
```

### Run in Detached Mode (Background)

```bash
docker compose up -d
```

### Check Container Status

```bash
docker compose ps
```

### Access Container Shell

```bash
# Server container
docker compose exec server sh

# Client container
docker compose exec client sh

# MongoDB container
docker compose exec mongo mongosh
```

## Environment Variables

The `docker-compose.yml` uses these environment variables:

- `JWT_SECRET`: Set via environment variable or defaults to placeholder
- `MONGODB_URI`: Automatically set to `mongodb://mongo:27017/restaurant-db`
- `REACT_APP_API_URL`: Set to `http://localhost:5001` for Docker networking

To customize, create a `.env` file in the root directory:

```env
JWT_SECRET=your-production-secret-key
```

## Volumes

- `mongodb_data`: Persistent storage for MongoDB data

## Troubleshooting

### Port Already in Use

If ports 3000, 5001, or 27017 are already in use, stop conflicting services or modify the port mappings in `docker-compose.yml`.

### MongoDB Connection Issues

Ensure MongoDB health check passes before server starts. The `depends_on` with health check ensures proper startup order.

### Client Hot Reload Not Working

The `WATCHPACK_POLLING=true` environment variable is set for Docker compatibility. If still having issues, rebuild the client image.

### Clear Everything and Start Fresh

```bash
docker compose down -v
docker system prune -a
docker compose up --build
```

## Production Deployment

For production, consider:

1. Using production builds for React (`npm run build`)
2. Serving React static files via nginx
3. Setting proper `JWT_SECRET` via environment variables
4. Using managed MongoDB service instead of container
5. Implementing proper logging and monitoring

## Local Development (Without Docker)

To run locally without Docker:

1. Install MongoDB locally
2. Install dependencies: `npm ci` in both `/server` and `/client`
3. Start MongoDB: `mongod`
4. Start server: `cd server && npm start`
5. Start client: `cd client && npm start`
