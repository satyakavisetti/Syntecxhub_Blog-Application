# MERN Blog Application

A full-stack blog platform built with the MERN stack, featuring authentication, blog publishing, rich-text editing, comments, likes, profile management, an admin dashboard, and deployment-ready production settings.

## Features

- User authentication and protected routes
- Create, read, update, and delete blog posts
- Rich-text content editing with React Quill
- Image uploads for posts and avatars
- Comments and likes on posts
- Search and category filtering
- Responsive layout for mobile and desktop
- Admin dashboard for managing users and blogs
- Secure API configuration and deployment support

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Axios
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, Multer
- Deployment: Render, Vercel

## Project Structure

- client/: React frontend application
- client/src/components/: Reusable UI components
- client/src/pages/: Route-level views
- client/src/context/: Auth and theme state
- server/: Express backend application
- server/controllers/: Request handlers
- server/models/: Mongoose schemas
- server/routes/: API routes
- server/middleware/: Auth, upload, and error middleware

## Setup Instructions

### 1. Clone the repository

```bash
git clone <repository-url>
cd Syntecxhub_Blog Application
```

### 2. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Configure environment variables

Create a file named .env in the server directory using the values from server/.env.example.

Example:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/blogapp
JWT_SECRET=your_jwt_secret_here
CLIENT_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173
ADMIN_EMAIL=admin@example.com
```

Create a file named .env in the client directory using client/.env.example.

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run the application

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend:

```bash
cd client
npm run dev
```

The frontend will run at http://localhost:5173 and the backend at http://localhost:5000.

## Environment Variables

### Server
- PORT: Server port
- NODE_ENV: Application environment
- MONGO_URI: MongoDB connection string
- JWT_SECRET: Secret for JWT signing
- CLIENT_URL: Allowed frontend origin
- CORS_ORIGIN: Comma-separated allowed origins
- ADMIN_EMAIL: Optional admin email that receives admin role on registration

### Client
- VITE_API_URL: Backend API base URL

## MongoDB Atlas Setup

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Allow access from 0.0.0.0/0 for development.
4. Copy the connection string into MONGO_URI.

## Deployment Guide

### Render (Backend)

1. Create a new Web Service on Render.
2. Connect the repository.
3. Set the root directory to server.
4. Use the build command: npm install
5. Use the start command: npm start
6. Add the environment variables from the server .env example.

### Vercel (Frontend)

1. Import the client folder into Vercel.
2. Set the build command to npm run build.
3. Set the output directory to dist.
4. Add VITE_API_URL pointing to your deployed backend URL.

## Production Notes

The backend is configured with:
- Helmet security headers
- Compression middleware
- Secure CORS configuration
- Static file serving for the built React app
- API documentation at /api/docs

## API Documentation

The API documentation overview is available at:

```text
/api/docs
```

### Main endpoints

- Auth: /api/auth/register, /api/auth/login, /api/auth/me
- Posts: /api/posts, /api/posts/:id, /api/posts/:id/comments, /api/posts/:id/like
- Profile: /api/profile, /api/profile/change-password
- Admin: /api/admin/dashboard, /api/admin/users, /api/admin/blogs

## Screenshots

Add screenshots of the home page, blog detail page, profile page, and admin dashboard to the screenshots/ directory and reference them below.

### Home Page

![Home Page](screenshots/home.png)

### Blog Details

![Blog Details](screenshots/blog-details.png)

### Profile Page

![Profile Page](screenshots/profile.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

## Review Summary

### Code Quality
- Shared UI helpers reduce duplicate logic.
- Server and client files follow a clear separation of concerns.
- Comments were added to the main backend entry points and admin logic.

### Security
- JWT authentication is used for protected routes.
- Role-based access is enforced for admin functionality.
- Helmet and secure CORS settings are enabled for production.

### Performance
- Search requests are debounced on the home page.
- Image upload validation is stricter and safer.
- Compression is enabled for server responses.

### Accessibility and Responsive Design
- Labels were added to the major search and filter inputs.
- The app layout is responsive and uses accessible color contrast and semantic structure.

## Future Improvements

- Add unit and integration tests
- Add image optimization and CDN support
- Introduce pagination on the backend for large datasets
- Expand admin analytics and audit logs
