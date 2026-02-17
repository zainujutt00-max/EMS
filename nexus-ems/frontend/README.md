# Frontend - Nexus EMS

React frontend application for the Nexus Employee Management System.

## Features

- ✅ User Registration
- ✅ User Login
- ✅ Protected Routes
- ✅ JWT Authentication
- ✅ Axios API Integration
- ✅ Responsive Design
- ✅ Error Handling
- ✅ Form Validation

## Setup

### Install Dependencies

```bash
npm install
```

### Environment Variables

Set `VITE_API_BASE_URL` (optional):

- In development, if you don't set it, the app defaults to `http://localhost:5000`.
- In production, if you don't set it, the app uses **same-origin** requests (so your frontend must be served from the same domain as the backend, or you must set `VITE_API_BASE_URL` to your backend server URL).

Example (development):

```bash
setx VITE_API_BASE_URL "http://localhost:5000"
```

Example (production build):

```bash
setx VITE_API_BASE_URL "https://your-server-domain.com"
```

### Run Development Server

```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

### Build for Production

```bash
npm run build
```

Build output will be in `dist/` directory.

## Project Structure

```
frontend/
├── src/
│   ├── pages/          # React pages
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── Dashboard.jsx
│   ├── context/        # React Context
│   │   └── AuthContext.jsx
│   ├── services/       # API services
│   │   └── api.js
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── index.html
├── vite.config.js
└── package.json
```

## API Integration

The frontend uses Axios to communicate with the backend API. All API calls are handled through the `api.js` service file.

### Authentication Flow

1. User registers/logs in
2. Backend returns JWT token
3. Token is stored in localStorage
4. Token is automatically added to all API requests
5. Protected routes check for authentication

## Technologies

- **React 18** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Vite** - Build tool
- **Tailwind CSS** - Styling (via CDN)

## Pages

### Login (`/login`)
- Email and password authentication
- Redirects to dashboard on success

### Register (`/register`)
- User registration form
- Password confirmation
- Redirects to login on success

### Dashboard (`/dashboard`)
- Protected route
- Displays user information
- Logout functionality

