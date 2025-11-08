# API Authentication

## Overview

The AI Admissions Platform uses **JWT (JSON Web Tokens)** for authentication with a dual-token approach:
- **Access Token**: Short-lived (15 minutes) for API requests
- **Refresh Token**: Long-lived (7 days) for obtaining new access tokens

## Authentication Flow

### 1. User Registration

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "emailVerified": false,
      "status": "active",
      "createdAt": "2025-11-08T21:15:42.476Z",
      "updatedAt": "2025-11-08T21:15:42.476Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": "15m"
  }
}
```

### 2. User Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:** Same as registration

### 3. Token Refresh

```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 900
  }
}
```

### 4. Logout

```http
POST /api/v1/auth/logout
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Making Authenticated Requests

All protected endpoints require the `Authorization` header:

```http
GET /api/v1/me/profile
Authorization: Bearer {accessToken}
```

## Token Structure

### Access Token Payload
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "iat": 1699360000,
  "exp": 1699360900
}
```

### Refresh Token Payload
```json
{
  "sub": "user-uuid",
  "type": "refresh",
  "iat": 1699360000,
  "exp": 1699965600
}
```

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token"
  }
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Insufficient permissions"
  }
}
```

## Security Best Practices

### Backend Implementation

1. **Password Hashing**
   - Use bcrypt with cost factor 12
   - Never store plain-text passwords

```typescript
import * as bcrypt from 'bcrypt';

const saltRounds = 12;
const hashedPassword = await bcrypt.hash(password, saltRounds);
```

2. **Token Generation**
   - Use strong secret keys (min 32 characters)
   - Rotate secrets regularly
   - Use different secrets for access and refresh tokens

```typescript
import { JwtService } from '@nestjs/jwt';

const accessToken = this.jwtService.sign(
  { sub: user.id, email: user.email },
  { secret: process.env.JWT_SECRET, expiresIn: '15m' }
);
```

3. **Token Validation**
   - Verify token signature
   - Check expiration
   - Validate user still exists

```typescript
@UseGuards(JwtAuthGuard)
@Get('profile')
async getProfile(@Request() req) {
  return req.user;
}
```

### Frontend Implementation

1. **Token Storage**
   - Store tokens in httpOnly cookies (recommended)
   - Or use sessionStorage (less secure but simpler)
   - Never use localStorage for sensitive tokens

2. **Automatic Token Refresh**

```typescript
// axios interceptor
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { data } = await axios.post('/auth/refresh', {
          refreshToken: getRefreshToken()
        });

        setAccessToken(data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

        return axios(originalRequest);
      } catch (refreshError) {
        // Redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
```

3. **Logout Handling**
   - Clear all tokens
   - Clear user state
   - Redirect to login page

```typescript
const logout = async () => {
  try {
    await axios.post('/auth/logout');
  } finally {
    clearTokens();
    clearUserState();
    router.push('/login');
  }
};
```

## Rate Limiting

Authentication endpoints are rate-limited to prevent brute-force attacks:

- **Login**: 5 attempts per 15 minutes per IP
- **Register**: 3 attempts per hour per IP
- **Refresh**: 10 attempts per hour per user

## Email Verification Flow

1. User registers → Email sent with verification token
2. User clicks link → `GET /auth/verify-email/:token`
3. Token validated → User marked as verified

```http
GET /api/v1/auth/verify-email/abc123...
```

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

## Password Reset Flow

1. User requests reset → `POST /auth/forgot-password`
2. Email sent with reset token
3. User submits new password → `POST /auth/reset-password`

```http
POST /api/v1/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

```http
POST /api/v1/auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-123",
  "password": "NewSecurePassword123!"
}
```

## OAuth Integration (Future)

Planned support for:
- Google OAuth 2.0
- LinkedIn OAuth 2.0
- GitHub OAuth 2.0

## Testing Authentication

### Using curl

```bash
# Register
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'

# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'

# Access protected route
curl -X GET http://localhost:3001/api/v1/me/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Using Postman

1. Create environment with variables:
   - `baseUrl`: `http://localhost:3001/api/v1`
   - `accessToken`: (set after login)
   - `refreshToken`: (set after login)

2. Set Authorization header automatically:
   - Type: Bearer Token
   - Token: `{{accessToken}}`

## Troubleshooting

### "Invalid or expired token"
- Check if token is expired
- Verify token format (should start with `eyJ`)
- Ensure correct secret is being used

### "User not found or inactive"
- User may have been deleted
- User account may be deactivated
- Token may be from old session
- Clear tokens and re-authenticate

### "Maximum login attempts exceeded"
- Wait 15 minutes before trying again
- Check if correct password is being used
- Contact support if issue persists

## Security Checklist

- [ ] Strong JWT secrets configured
- [ ] HTTPS enabled in production
- [ ] Rate limiting configured
- [ ] Password strength requirements enforced
- [ ] Email verification enabled
- [ ] Refresh token rotation implemented
- [ ] Token blacklist for logout (optional)
- [ ] CORS properly configured
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (use ORM)
- [ ] XSS prevention (sanitize inputs)

## Recent Updates (v1.1 - November 8, 2025)

### JWT Authentication Fixes

**Issues Resolved:**
1. ✅ Fixed circular dependency between AuthModule and UsersModule
2. ✅ Removed debug console logs from JwtStrategy
3. ✅ Improved error handling with proper NestJS exceptions
4. ✅ Added clearer error messages for authentication failures

**Changes Made:**

- **`users.module.ts`**: Added `forwardRef` to prevent circular dependencies
- **`jwt.strategy.ts`**: Cleaned up validation logic and error messages
- **`users.controller.ts`**: Replaced generic `Error` with `ForbiddenException` for proper HTTP status codes

**Testing Status:**
- ✅ Registration endpoint working
- ✅ Login endpoint working
- ✅ Protected routes (JWT validation) working
- ✅ Refresh token endpoint working
- ✅ Unauthorized access properly returns 401
- ✅ Forbidden access properly returns 403

**Example Protected Endpoint:**
```http
GET /api/v1/users/me
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "emailVerified": false,
  "phoneVerified": false,
  "status": "active",
  "createdAt": "2025-11-08T21:03:17.978Z",
  "updatedAt": "2025-11-08T21:03:17.978Z",
  "lastLoginAt": "2025-11-08T21:03:17.978Z",
  "profile": null
}
```

---

**Last Updated:** November 8, 2025
**Version:** 1.1
