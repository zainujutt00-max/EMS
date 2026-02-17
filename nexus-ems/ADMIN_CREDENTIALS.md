# Admin Login Credentials

## Default Admin Account

Your root/admin account has been set up with the following credentials:

```
Email:    admin@nexus.com
Password: password
Role:     admin
```

## How to Login

1. **Start the backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the frontend server:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Navigate to the login page:**
   - Open browser: `http://localhost:5173/login`
   - Or: `http://localhost:5173` (will redirect to login)

4. **Enter credentials:**
   - Email: `admin@nexus.com`
   - Password: `password`

5. **Click "Sign in"**

You will be redirected to the dashboard and logged in as an admin user.

## Re-seeding Admin User

If you need to reset or recreate the admin user, run:

```bash
cd backend
npm run seed:admin
```

Or directly:
```bash
node backend/seedAdmin.js
```

This will:
- Create the admin user if it doesn't exist
- Update the password to "password" if the user already exists
- Ensure the role is set to "admin"

## Security Note

⚠️ **Important:** Change the admin password after first login in production!

The default password "password" is only for development/testing purposes.

## Verify in MongoDB Compass

1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `nexus-ems`
4. Open collection: `users`
5. Find document with email: `admin@nexus.com`

You should see:
- `name`: "Admin User"
- `email`: "admin@nexus.com"
- `password`: Hashed (starts with `$2a$10$`)
- `role`: "admin"
