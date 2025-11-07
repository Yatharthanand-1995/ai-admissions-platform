# Docker Setup Guide

## Current Status

✅ Docker Desktop is installed (version 28.3.2)
✅ Docker Compose is installed (version 2.39.1)
✅ docker-compose.yml is configured

## Starting Docker Services

### 1. Start Docker Desktop

**macOS:**
- Open Docker Desktop from Applications
- Wait for Docker icon in menu bar to show "Docker Desktop is running"
- You should see a green indicator

**Alternative - Check if running:**
```bash
docker info
```

If you see "Cannot connect to the Docker daemon", Docker Desktop needs to be started.

### 2. Start Project Services

Once Docker Desktop is running:

```bash
cd /Users/yatharthanand/International\ Study/ai-admissions-platform
docker-compose up -d
```

This will start:
- **PostgreSQL** on port 5432
- **Redis** on port 6379
- **Meilisearch** on port 7700

### 3. Verify Services are Running

```bash
docker-compose ps
```

Expected output:
```
NAME                        STATUS              PORTS
ai-admissions-postgres      Up                 0.0.0.0:5432->5432/tcp
ai-admissions-redis         Up                 0.0.0.0:6379->6379/tcp
ai-admissions-meilisearch   Up                 0.0.0.0:7700->7700/tcp
```

### 4. Test Service Connections

**PostgreSQL:**
```bash
docker-compose exec postgres psql -U admin -d ai_admissions -c "SELECT version();"
```

**Redis:**
```bash
docker-compose exec redis redis-cli ping
# Should return: PONG
```

**Meilisearch:**
```bash
curl http://localhost:7700/health
# Should return: {"status":"available"}
```

## Useful Docker Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f redis
docker-compose logs -f meilisearch
```

### Stop Services
```bash
# Stop all services
docker-compose stop

# Stop specific service
docker-compose stop postgres
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific
docker-compose restart postgres
```

### Stop and Remove Containers
```bash
docker-compose down

# Remove volumes too (deletes all data)
docker-compose down -v
```

### Access Database CLI
```bash
docker-compose exec postgres psql -U admin -d ai_admissions
```

### Access Redis CLI
```bash
docker-compose exec redis redis-cli
```

## Optional: pgAdmin (Database Management UI)

To start pgAdmin:
```bash
docker-compose --profile tools up -d pgadmin
```

Access at: http://localhost:5050
- Email: admin@admin.com
- Password: admin123

Add server connection:
- Host: postgres
- Port: 5432
- Database: ai_admissions
- Username: admin
- Password: admin123

## Connection Strings

Once services are running, use these connection strings:

**PostgreSQL:**
```
postgresql://admin:admin123@localhost:5432/ai_admissions
```

**Redis:**
```
redis://localhost:6379
```

**Meilisearch:**
```
http://localhost:7700
API Key: masterKey123
```

## Troubleshooting

### "Cannot connect to Docker daemon"
**Solution:** Start Docker Desktop application

### Port Already in Use
If you get an error about ports being in use:

```bash
# Check what's using the port
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
lsof -i :7700  # Meilisearch

# Stop the conflicting service or change port in docker-compose.yml
```

### Container Won't Start
```bash
# View detailed logs
docker-compose logs postgres

# Remove and recreate
docker-compose down
docker-compose up -d
```

### Clear All Data and Start Fresh
```bash
# WARNING: This deletes all data
docker-compose down -v
docker-compose up -d
```

## Production Notes

⚠️ **Important:** The credentials in docker-compose.yml are for **local development only**.

For production:
- Use strong, unique passwords
- Use environment variables
- Enable SSL/TLS
- Use managed database services (Neon, Supabase, etc.)
- Restrict network access

---

**Next Steps:**
Once Docker services are running, proceed to Phase 1 to initialize the frontend and backend applications.
