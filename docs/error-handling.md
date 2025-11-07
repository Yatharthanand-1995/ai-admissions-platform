# Error Handling

## Overview

Consistent error handling across the AI Admissions Platform ensures a better developer and user experience. This document defines error codes, response formats, and handling strategies.

## Error Response Format

### Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ],
    "timestamp": "2025-11-07T10:30:00Z",
    "path": "/api/v1/auth/register",
    "requestId": "req-uuid-123"
  }
}
```

### Success Response Format

```json
{
  "success": true,
  "data": {
    // Response data
  },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

---

## HTTP Status Codes

| Status Code | Meaning | When to Use |
|------------|---------|-------------|
| 200 | OK | Successful GET, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE (no response body) |
| 400 | Bad Request | Validation error, malformed request |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Authenticated but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource, constraint violation |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |
| 502 | Bad Gateway | External service failure |
| 503 | Service Unavailable | Temporary downtime |

---

## Error Codes

### Authentication Errors (1000-1099)

| Code | HTTP Status | Message | Cause |
|------|------------|---------|-------|
| `AUTH_INVALID_CREDENTIALS` | 401 | Invalid email or password | Login failed |
| `AUTH_TOKEN_EXPIRED` | 401 | Authentication token has expired | JWT expired |
| `AUTH_TOKEN_INVALID` | 401 | Invalid authentication token | Malformed JWT |
| `AUTH_REFRESH_TOKEN_EXPIRED` | 401 | Refresh token has expired | Need to re-login |
| `AUTH_EMAIL_NOT_VERIFIED` | 403 | Email address not verified | Email verification pending |
| `AUTH_ACCOUNT_DISABLED` | 403 | Account has been disabled | Account suspended |
| `AUTH_UNAUTHORIZED` | 401 | Authentication required | No token provided |

### Validation Errors (2000-2099)

| Code | HTTP Status | Message | Cause |
|------|------------|---------|-------|
| `VALIDATION_ERROR` | 400 | Validation failed | Input validation error |
| `VALIDATION_EMAIL_INVALID` | 400 | Invalid email format | Email format wrong |
| `VALIDATION_PASSWORD_WEAK` | 400 | Password does not meet requirements | Weak password |
| `VALIDATION_REQUIRED_FIELD` | 400 | Required field missing | Missing required field |
| `VALIDATION_INVALID_FORMAT` | 400 | Invalid data format | Wrong data type |
| `VALIDATION_OUT_OF_RANGE` | 400 | Value out of acceptable range | Number too high/low |

### Resource Errors (3000-3099)

| Code | HTTP Status | Message | Cause |
|------|------------|---------|-------|
| `RESOURCE_NOT_FOUND` | 404 | Resource not found | Entity doesn't exist |
| `RESOURCE_ALREADY_EXISTS` | 409 | Resource already exists | Duplicate entry |
| `RESOURCE_CONFLICT` | 409 | Resource conflict | Constraint violation |
| `RESOURCE_GONE` | 410 | Resource has been deleted | Soft-deleted resource |

### Permission Errors (4000-4099)

| Code | HTTP Status | Message | Cause |
|------|------------|---------|-------|
| `PERMISSION_DENIED` | 403 | Permission denied | Insufficient permissions |
| `PERMISSION_OWNER_ONLY` | 403 | Only resource owner can perform this action | Not the owner |
| `PERMISSION_ADMIN_ONLY` | 403 | Admin access required | Admin-only endpoint |

### Rate Limit Errors (5000-5099)

| Code | HTTP Status | Message | Cause |
|------|------------|---------|-------|
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests | Rate limit hit |
| `RATE_LIMIT_LOGIN` | 429 | Too many login attempts | Login rate limit |
| `RATE_LIMIT_API` | 429 | API rate limit exceeded | General API limit |

### External Service Errors (6000-6099)

| Code | HTTP Status | Message | Cause |
|------|------------|---------|-------|
| `EXTERNAL_SERVICE_ERROR` | 502 | External service error | Third-party API failed |
| `EMAIL_SERVICE_ERROR` | 502 | Failed to send email | Email service down |
| `STORAGE_SERVICE_ERROR` | 502 | Storage service unavailable | S3/R2 error |
| `SEARCH_SERVICE_ERROR` | 502 | Search service unavailable | Meilisearch down |

### Server Errors (9000-9099)

| Code | HTTP Status | Message | Cause |
|------|------------|---------|-------|
| `INTERNAL_SERVER_ERROR` | 500 | An unexpected error occurred | Uncaught exception |
| `DATABASE_ERROR` | 500 | Database error | Database connection issue |
| `SERVICE_UNAVAILABLE` | 503 | Service temporarily unavailable | Maintenance mode |

---

## Backend Implementation

### NestJS Exception Filter

```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: any = {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    };

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      errorResponse.error = {
        ...(typeof exceptionResponse === 'object' ? exceptionResponse : {}),
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    } else if (exception instanceof Error) {
      // Log unexpected errors
      console.error('Unexpected error:', exception);

      if (process.env.NODE_ENV === 'development') {
        errorResponse.error.stack = exception.stack;
      }
    }

    response.status(status).json(errorResponse);
  }
}
```

### Custom Exception Classes

```typescript
// exceptions/custom.exception.ts
import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomException extends HttpException {
  constructor(code: string, message: string, status: HttpStatus, details?: any) {
    super(
      {
        code,
        message,
        details,
      },
      status,
    );
  }
}

// Specific exceptions
export class ValidationException extends CustomException {
  constructor(details: any[]) {
    super('VALIDATION_ERROR', 'Validation failed', HttpStatus.BAD_REQUEST, details);
  }
}

export class ResourceNotFoundException extends CustomException {
  constructor(resource: string, id: string) {
    super(
      'RESOURCE_NOT_FOUND',
      `${resource} with id ${id} not found`,
      HttpStatus.NOT_FOUND,
    );
  }
}

export class UnauthorizedException extends CustomException {
  constructor(message = 'Authentication required') {
    super('AUTH_UNAUTHORIZED', message, HttpStatus.UNAUTHORIZED);
  }
}

export class ForbiddenException extends CustomException {
  constructor(message = 'Permission denied') {
    super('PERMISSION_DENIED', message, HttpStatus.FORBIDDEN);
  }
}

export class ConflictException extends CustomException {
  constructor(message: string) {
    super('RESOURCE_CONFLICT', message, HttpStatus.CONFLICT);
  }
}
```

### Usage in Controllers

```typescript
import { Controller, Get, Param } from '@nestjs/common';
import { ResourceNotFoundException } from './exceptions/custom.exception';

@Controller('programs')
export class ProgramsController {
  @Get(':id')
  async getProgram(@Param('id') id: string) {
    const program = await this.programService.findOne(id);

    if (!program) {
      throw new ResourceNotFoundException('Program', id);
    }

    return {
      success: true,
      data: program,
    };
  }
}
```

### Validation Pipe

```typescript
import { ValidationPipe } from '@nestjs/common';

app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true, // Strip unknown properties
    forbidNonWhitelisted: true, // Throw error on unknown properties
    transform: true, // Auto-transform payloads
    exceptionFactory: (errors) => {
      const details = errors.map((error) => ({
        field: error.property,
        message: Object.values(error.constraints || {})[0],
      }));

      return new ValidationException(details);
    },
  }),
);
```

---

## Frontend Implementation

### API Client with Error Handling

```typescript
import axios, { AxiosError } from 'axios';

interface ApiError {
  code: string;
  message: string;
  details?: any[];
}

export class ApiClient {
  private client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
  });

  constructor() {
    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.response.use(
      (response) => response.data,
      (error: AxiosError<{ error: ApiError }>) => {
        return Promise.reject(this.handleError(error));
      },
    );
  }

  private handleError(error: AxiosError<{ error: ApiError }>) {
    if (error.response) {
      const apiError = error.response.data.error;

      // Log to error tracking service
      console.error('API Error:', apiError);

      return {
        code: apiError.code,
        message: apiError.message,
        details: apiError.details,
        status: error.response.status,
      };
    }

    // Network error
    return {
      code: 'NETWORK_ERROR',
      message: 'Network error. Please check your connection.',
      status: 0,
    };
  }

  async get<T>(url: string): Promise<T> {
    return this.client.get(url);
  }

  async post<T>(url: string, data: any): Promise<T> {
    return this.client.post(url, data);
  }

  // ... other methods
}
```

### Error Display Component

```typescript
// components/ErrorAlert.tsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ErrorAlertProps {
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export function ErrorAlert({ error }: ErrorAlertProps) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        {error.message}
        {error.details && (
          <ul className="mt-2 list-disc list-inside">
            {error.details.map((detail, index) => (
              <li key={index}>
                <strong>{detail.field}:</strong> {detail.message}
              </li>
            ))}
          </ul>
        )}
      </AlertDescription>
    </Alert>
  );
}
```

### Form Error Handling

```typescript
// hooks/useFormSubmit.ts
import { useState } from 'react';
import { apiClient } from '@/lib/api';

export function useFormSubmit<T>(
  submitFn: (data: T) => Promise<any>
) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<any>(null);

  const submit = async (data: T) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await submitFn(data);
      return result;
    } catch (err: any) {
      setError(err);

      // Show validation errors in form
      if (err.code === 'VALIDATION_ERROR' && err.details) {
        return { validationErrors: err.details };
      }

      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return { submit, isSubmitting, error };
}
```

---

## Error Monitoring

### Sentry Integration

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// In exception filter
if (status >= 500) {
  Sentry.captureException(exception, {
    extra: {
      url: request.url,
      method: request.method,
      body: request.body,
    },
  });
}
```

---

## Best Practices

### 1. Never Expose Internal Details

```typescript
// ❌ Bad - exposes database structure
throw new Error('SQLSTATE[23000]: Integrity constraint violation');

// ✅ Good - generic user message
throw new ConflictException('Email already registered');
```

### 2. Provide Actionable Error Messages

```typescript
// ❌ Bad - not helpful
throw new Error('Invalid input');

// ✅ Good - specific and actionable
throw new ValidationException([
  { field: 'password', message: 'Password must be at least 8 characters' }
]);
```

### 3. Log Errors Appropriately

```typescript
try {
  await externalService.call();
} catch (error) {
  // Log with context
  logger.error('External service failed', {
    service: 'university-api',
    error: error.message,
    requestId: req.id,
  });

  // Return generic error to client
  throw new ExternalServiceException();
}
```

### 4. Handle Async Errors

```typescript
// ❌ Bad - unhandled rejection
async function fetchData() {
  return fetch(url); // Can reject
}

// ✅ Good - wrapped in try-catch
async function fetchData() {
  try {
    return await fetch(url);
  } catch (error) {
    logger.error('Fetch failed', error);
    throw new ExternalServiceException();
  }
}
```

### 5. Validate Early

```typescript
// Validate at the boundary
@Post()
async create(@Body() dto: CreateProgramDto) {
  // ValidationPipe already validated dto
  return this.service.create(dto);
}
```

---

## Testing Error Handling

```typescript
describe('Error Handling', () => {
  it('should return 404 for non-existent resource', async () => {
    const response = await request(app)
      .get('/api/v1/programs/non-existent-id')
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: 'RESOURCE_NOT_FOUND',
        message: expect.stringContaining('not found'),
      },
    });
  });

  it('should return validation errors', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'invalid' })
      .expect(400);

    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toHaveLength(2); // email + password
  });
});
```

---

**Last Updated:** November 7, 2025
**Version:** 1.0
