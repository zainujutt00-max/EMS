# Fix: Login "Request Failed" Error

## Issue
When trying to login with `admin@nexus.com` and password `password`, the login page showed "Request failed" error.

## Root Cause
The Vite development server was not configured with a proxy to forward API requests to the backend server. This caused:
- API calls to `/api/auth/login` to fail
- CORS or network errors
- "Request failed" message on login

## Solution Implemented

### Added Vite Proxy Configuration
**File:** `vite.config.js`

Added proxy configuration to forward all `/api/*` requests to the backend server:

```javascript
server: {
  port: 3000,
  host: '0.0.0.0',
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
    }
  }
}
```

### How It Works

**Before Fix:**
- Frontend (port 3000) tries to call `/api/auth/login`
- No proxy configured
- Request fails (CORS or 404 error)
- User sees "Request failed"

**After Fix:**
- Frontend (port 3000) calls `/api/auth/login`
- Vite proxy intercepts the request
- Forwards to `http://localhost:5000/api/auth/login`
- Backend responds successfully
- User can login

## Admin Credentials

The admin user has been verified and updated in the database:

```
Email: admin@nexus.com
Password: password
Role: admin
```

## Testing

1. **Navigate to:** http://localhost:3000
2. **Enter credentials:**
   - Email: `admin@nexus.com`
   - Password: `password`
3. **Click "Sign In"**
4. ✅ **Result:** Successfully logged in and redirected to admin dashboard

## Additional Changes

Also updated the `VITE_API_BASE_URL` environment variable to use an empty string (defaults to relative URLs) so the proxy can handle all API requests:

```javascript
'process.env.VITE_API_BASE_URL': JSON.stringify(env.VITE_API_BASE_URL || '')
```

This ensures that in development, all API calls use relative URLs which are then proxied to the backend.

## Files Modified

1. ✅ `vite.config.js` - Added proxy configuration
2. ✅ Admin user verified/updated via `seedAdmin.js`

## Status

✅ **FIXED** - Login now works correctly
✅ **Vite server automatically restarted** with new configuration
✅ **Backend server running** on port 5000
✅ **Frontend server running** on port 3000 with proxy

## Note About Password Warning

If you see a Google Password Manager warning about the password being in a data breach, this is normal for the default "password" credential. This is just a browser security feature and doesn't prevent login. You can:
- Click "OK" to dismiss
- Use a stronger password like `SecurePass123!`
- Disable password breach alerts in Chrome settings (for development only)
