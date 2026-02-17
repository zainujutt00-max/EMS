# 🔐 All User Credentials - Nexus EMS

## Available Users in Database

### 1. Admin Account (Full Access)
```
Email:    admin@nexus.com
Password: password
Role:     admin
```
**Access:** Full system access, can manage all users, departments, leaves, etc.

---

### 2. John Doe (Employee)
```
Email:    john@nexus.com
Password: password
Role:     employee
```
**Access:** Employee dashboard, view own attendance, leaves, tasks

---

### 3. Zainab Fyaz (Employee)
```
Email:    zainab@gmail.com
Password: [Unknown - needs reset]
Role:     employee
```

---

### 4. Amna Zara (Employee)
```
Email:    zara@gmail.com
Password: [Unknown - needs reset]
Role:     employee
```

---

### 5. Khadija Baji (Employee)
```
Email:    khadija@nexus.com
Password: [Unknown - needs reset]
Role:     employee
```

---

### 6. Adnan Ahmad (Manager)
```
Email:    adnan@gamil.com
Password: [Unknown - needs reset]
Role:     manager
```

---

## 🔧 How to Reset Any User's Password

If you need to reset a password for any user, run:

```powershell
node backend/resetUserPassword.js <email> <new-password>
```

**Examples:**
```powershell
# Reset admin password
node backend/resetUserPassword.js admin@nexus.com newpassword123

# Reset employee password
node backend/resetUserPassword.js zainab@gmail.com password123

# Reset manager password
node backend/resetUserPassword.js adnan@gamil.com manager123
```

---

## ✅ Verified Working Credentials

These credentials have been verified and are ready to use:

1. **Admin:** `admin@nexus.com` / `password`
2. **John (Employee):** `john@nexus.com` / `password`

---

## 🚀 Quick Login Test

1. Open: http://localhost:3000
2. Use any of the verified credentials above
3. Click "Sign In"
4. You should be logged in successfully!

---

## 📝 Notes

- All passwords are case-sensitive
- Emails are stored in lowercase in the database
- Admin has full access to all features
- Employees have limited access to their own data
- Managers have access to team management features

---

## 🐛 Troubleshooting Login Issues

### "Invalid email or password" error:

1. **Check email spelling** - Make sure it matches exactly
2. **Check password** - Passwords are case-sensitive
3. **Reset password** - Use the resetUserPassword.js script
4. **Verify user exists** - Run: `node backend/listUsers.js`

### "Request failed" error:

1. **Check backend is running** - Should see "Server running on port 5000"
2. **Check MongoDB is connected** - Should see "MongoDB connected successfully"
3. **Restart servers** - Use `.\start-both-servers.ps1`

---

## 🔒 Security Reminder

**For Production:**
- Change all default passwords
- Use strong, unique passwords
- Enable password complexity requirements
- Implement password expiration policies
- Enable two-factor authentication (if available)
