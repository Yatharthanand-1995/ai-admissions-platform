# Caching Strategy

## Overview

The AI Admissions Platform uses **Redis** for caching to improve performance and reduce database load. This document outlines caching patterns, invalidation strategies, and best practices.

## Cache Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  API Layer  │
└──────┬──────┘
       │
       ▼
┌─────────────┐      Cache Hit
│Redis Cache  │◄──────────────┐
└──────┬──────┘                │
       │ Cache Miss            │
       ▼                       │
┌─────────────┐                │
│ PostgreSQL  │                │
└──────┬──────┘                │
       │                       │
       └───────────────────────┘
```

## Caching Patterns

### 1. Read-Through Cache

**Use Case:** Frequently accessed data that changes infrequently

```typescript
async function getProgram(id: string) {
  const cacheKey = `program:${id}`;

  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Cache miss - fetch from database
  const program = await db.program.findUnique({ where: { id } });

  // Store in cache
  await redis.setex(cacheKey, 3600, JSON.stringify(program)); // 1 hour TTL

  return program;
}
```

**What to Cache:**
- Program details
- University information
- Country data
- Scholarship details

**TTL:** 1-24 hours

---

### 2. Write-Through Cache

**Use Case:** Data that must be consistent between cache and database

```typescript
async function updateProgram(id: string, data: UpdateProgramDto) {
  // Update database
  const program = await db.program.update({
    where: { id },
    data
  });

  // Update cache
  const cacheKey = `program:${id}`;
  await redis.setex(cacheKey, 3600, JSON.stringify(program));

  return program;
}
```

---

### 3. Cache-Aside (Lazy Loading)

**Use Case:** User-specific data, recommendations

```typescript
async function getRecommendations(userId: string) {
  const cacheKey = `recommendations:${userId}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const recommendations = await generateRecommendations(userId);
  await redis.setex(cacheKey, 3600, JSON.stringify(recommendations));

  return recommendations;
}
```

**What to Cache:**
- Personalized recommendations
- User search history
- Filtered program lists

**TTL:** 1-6 hours

---

### 4. Write-Behind Cache

**Use Case:** High-write scenarios (analytics, activity tracking)

```typescript
async function trackActivity(userId: string, activity: Activity) {
  const queueKey = `analytics:queue`;

  // Add to Redis queue
  await redis.lpush(queueKey, JSON.stringify(activity));

  // Background worker processes queue periodically
}
```

---

## Cache Key Patterns

### Naming Convention

```
{entity}:{identifier}:{sub-resource}
```

### Examples

```typescript
// Single entity
`program:${programId}`
`university:${universityId}`
`user:${userId}:profile`

// Lists
`programs:country:${countryCode}`
`scholarships:eligible:${userId}`

// Computed results
`recommendations:${userId}`
`search:${queryHash}`

// Time-based
`stats:daily:${date}`
```

### Key Prefixes

```typescript
const CacheKeys = {
  PROGRAM: (id: string) => `program:${id}`,
  PROGRAM_LIST: (filters: string) => `programs:list:${filters}`,
  UNIVERSITY: (id: string) => `university:${id}`,
  USER_PROFILE: (userId: string) => `user:${userId}:profile`,
  RECOMMENDATIONS: (userId: string) => `recommendations:${userId}`,
  SCHOLARSHIP: (id: string) => `scholarship:${id}`,
  SEARCH_RESULTS: (query: string) => `search:${hashQuery(query)}`,
};
```

---

## TTL (Time-To-Live) Strategy

### TTL Guidelines

| Data Type | TTL | Reason |
|-----------|-----|--------|
| Static data (countries, currencies) | 24 hours | Rarely changes |
| Program details | 6 hours | Updated occasionally |
| Scholarship info | 3 hours | Deadlines may change |
| User profile | 1 hour | User may update profile |
| Recommendations | 1 hour | Based on profile changes |
| Search results | 30 minutes | Fresh results preferred |
| Session data | 15 minutes | Security |
| Analytics | 5 minutes | Real-time data |

### Dynamic TTL Based on Data Age

```typescript
function calculateTTL(lastUpdated: Date): number {
  const ageInDays = daysSince(lastUpdated);

  if (ageInDays < 1) return 1800;   // 30 minutes
  if (ageInDays < 7) return 3600;   // 1 hour
  if (ageInDays < 30) return 21600; // 6 hours
  return 86400;                      // 24 hours
}
```

---

## Cache Invalidation

### 1. Manual Invalidation

**After Updates:**

```typescript
async function updateProgram(id: string, data: UpdateProgramDto) {
  const program = await db.program.update({ where: { id }, data });

  // Invalidate related caches
  await redis.del(`program:${id}`);
  await redis.del(`programs:list:*`); // Pattern delete
  await redis.del(`university:${program.universityId}`);

  return program;
}
```

### 2. Pattern-Based Invalidation

```typescript
async function invalidateProgramCaches(programId: string) {
  const pattern = `*program*${programId}*`;
  const keys = await redis.keys(pattern);

  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

### 3. Tag-Based Invalidation

```typescript
// When caching, add tags
await redis.sadd(`tags:program:${programId}`, cacheKey);

// Invalidate all caches with tag
async function invalidateByTag(tag: string) {
  const keys = await redis.smembers(`tags:${tag}`);
  if (keys.length > 0) {
    await redis.del(...keys);
    await redis.del(`tags:${tag}`);
  }
}
```

### 4. Event-Driven Invalidation

```typescript
eventEmitter.on('program.updated', async (programId: string) => {
  await invalidateProgramCaches(programId);
});

eventEmitter.on('user.profile.updated', async (userId: string) => {
  await redis.del(`recommendations:${userId}`);
  await redis.del(`user:${userId}:profile`);
});
```

---

## Caching Strategies by Feature

### Program Discovery

```typescript
// List caching with filters
async function getPrograms(filters: ProgramFilters) {
  const cacheKey = `programs:list:${hashFilters(filters)}`;

  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const programs = await db.program.findMany({
    where: buildWhereClause(filters)
  });

  await redis.setex(cacheKey, 1800, JSON.stringify(programs)); // 30 min
  return programs;
}
```

### Recommendations

```typescript
// Cache with profile hash
async function getCachedRecommendations(userId: string) {
  const profile = await getUserProfile(userId);
  const profileHash = hashProfile(profile);
  const cacheKey = `recommendations:${userId}:${profileHash}`;

  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const recommendations = await generateRecommendations(profile);
  await redis.setex(cacheKey, 3600, JSON.stringify(recommendations));

  return recommendations;
}
```

### Search Results

```typescript
// Cache search with pagination
async function searchPrograms(query: string, page: number) {
  const cacheKey = `search:${hashQuery(query)}:page:${page}`;

  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const results = await meilisearch.search(query, { page });
  await redis.setex(cacheKey, 1800, JSON.stringify(results));

  return results;
}
```

### User Sessions

```typescript
// Session storage
async function storeSession(sessionId: string, data: SessionData) {
  const cacheKey = `session:${sessionId}`;
  await redis.setex(cacheKey, 900, JSON.stringify(data)); // 15 min
}

async function getSession(sessionId: string) {
  const cacheKey = `session:${sessionId}`;
  const session = await redis.get(cacheKey);
  return session ? JSON.parse(session) : null;
}
```

---

## Cache Statistics & Monitoring

### Track Cache Hit Rate

```typescript
async function getCachedData(key: string) {
  const data = await redis.get(key);

  if (data) {
    await redis.incr('cache:hits');
    return JSON.parse(data);
  }

  await redis.incr('cache:misses');
  return null;
}

async function getCacheHitRate() {
  const hits = await redis.get('cache:hits') || 0;
  const misses = await redis.get('cache:misses') || 0;

  return (hits / (hits + misses)) * 100;
}
```

### Monitor Cache Size

```typescript
async function getCacheStats() {
  const info = await redis.info('memory');
  const keyCount = await redis.dbsize();

  return {
    memoryUsed: parseInfo(info, 'used_memory_human'),
    keyCount,
    hitRate: await getCacheHitRate()
  };
}
```

---

## Best Practices

### 1. Always Set TTL

```typescript
// ❌ Bad - no expiration
await redis.set(key, value);

// ✅ Good - with TTL
await redis.setex(key, 3600, value);
```

### 2. Handle Cache Failures Gracefully

```typescript
async function getData(id: string) {
  try {
    const cached = await redis.get(`data:${id}`);
    if (cached) return JSON.parse(cached);
  } catch (error) {
    console.error('Cache error:', error);
    // Continue to database
  }

  return await db.getData(id);
}
```

### 3. Avoid Cache Stampede

```typescript
// Use locking to prevent multiple requests
async function getWithLock(key: string, fetchFn: () => Promise<any>) {
  const lockKey = `lock:${key}`;

  // Try to acquire lock
  const locked = await redis.setnx(lockKey, '1');

  if (locked) {
    await redis.expire(lockKey, 10); // 10 second lock

    try {
      const data = await fetchFn();
      await redis.setex(key, 3600, JSON.stringify(data));
      return data;
    } finally {
      await redis.del(lockKey);
    }
  } else {
    // Wait and retry
    await sleep(100);
    return getWithLock(key, fetchFn);
  }
}
```

### 4. Compress Large Objects

```typescript
import { gzip, gunzip } from 'zlib';
import { promisify } from 'util';

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

async function setCached(key: string, data: any) {
  const json = JSON.stringify(data);
  const compressed = await gzipAsync(json);
  await redis.setex(key, 3600, compressed);
}

async function getCached(key: string) {
  const compressed = await redis.getBuffer(key);
  if (!compressed) return null;

  const json = await gunzipAsync(compressed);
  return JSON.parse(json.toString());
}
```

### 5. Invalidate Proactively

```typescript
// After data changes
async function createProgram(data: CreateProgramDto) {
  const program = await db.program.create({ data });

  // Invalidate list caches
  await invalidateProgramListCaches();

  return program;
}
```

---

## Testing Cache Implementation

```typescript
describe('Program Caching', () => {
  it('should cache program on first access', async () => {
    const program = await getProgram('program-1');

    const cached = await redis.get('program:program-1');
    expect(cached).toBeDefined();
    expect(JSON.parse(cached)).toEqual(program);
  });

  it('should return cached data on second access', async () => {
    const spy = jest.spyOn(db.program, 'findUnique');

    await getProgram('program-1'); // First call
    await getProgram('program-1'); // Second call

    expect(spy).toHaveBeenCalledTimes(1); // DB called only once
  });

  it('should invalidate cache after update', async () => {
    await getProgram('program-1'); // Cache it
    await updateProgram('program-1', { name: 'New Name' });

    const cached = await redis.get('program:program-1');
    expect(cached).toBeNull();
  });
});
```

---

## Cache Configuration

```typescript
// config/cache.config.ts
export const cacheConfig = {
  defaultTTL: 3600, // 1 hour
  maxMemory: '256mb',
  evictionPolicy: 'allkeys-lru',

  ttl: {
    static: 86400,      // 24 hours
    program: 21600,     // 6 hours
    scholarship: 10800, // 3 hours
    user: 3600,         // 1 hour
    recommendations: 3600,
    search: 1800,       // 30 minutes
    session: 900,       // 15 minutes
  }
};
```

---

## Troubleshooting

### High Memory Usage
- Check cache hit rate
- Reduce TTL for less critical data
- Implement LRU eviction
- Compress large objects

### Low Hit Rate
- Increase TTL
- Review cache key generation
- Check invalidation logic
- Profile frequently accessed data

### Stale Data
- Reduce TTL
- Improve invalidation strategy
- Add version tags to cache keys

---

**Last Updated:** November 7, 2025
**Version:** 1.0
