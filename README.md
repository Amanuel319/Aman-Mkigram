# Social Media App - Full Stack

A complete social media application with React frontend and Node.js/Express backend.

## Features

- ✅ User Authentication (Register, Login, Logout)
- ✅ Create Posts (Text + Images)
- ✅ Like/Unlike Posts
- ✅ Comment on Posts
- ✅ Follow/Unfollow Users
- ✅ User Profiles
- ✅ Edit Profile
- ✅ Feed (All Posts / Following)
- ✅ Image Upload

## Tech Stack

### Frontend
- React 18
- Vite
- React Router
- Axios
- TailwindCSS
- Lucide React (Icons)

### Backend
- Node.js
- Express
- MongoDB (Mongoose)
- JWT Authentication
- Multer (File Uploads)
- bcryptjs (Password Hashing)

## Project Structure

```
social-media-app/
├── frontend/
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── components/   # Reusable components
│   │   ├── context/       # React Context (Auth)
│   │   ├── api/          # API client
│   │   └── utils/        # Utility functions
│   └── package.json
│
└── backend/
    ├── routes/           # API routes
    ├── models/           # MongoDB models
    ├── middleware/       # Auth middleware
    ├── uploads/          # Uploaded images
    └── server.js
```

## Setup Instructions

### 1. Install MongoDB

Download and install MongoDB from https://www.mongodb.com/try/download/community

Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/socialmedia
JWT_SECRET=your-super-secret-jwt-key
PORT=5000
```

Start backend:
```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Start frontend:
```bash
npm run dev
```

Frontend runs on: `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/following` - Get posts from following
- `POST /api/posts` - Create post
- `POST /api/posts/:id/like` - Like/unlike post
- `DELETE /api/posts/:id` - Delete post

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update profile
- `POST /api/users/:id/follow` - Follow/unfollow user

### Comments
- `POST /api/comments/posts/:postId/comments` - Add comment
- `GET /api/comments/posts/:postId/comments` - Get comments
- `DELETE /api/comments/:id` - Delete comment

## Usage

1. Register a new account
2. Login
3. Create posts with text and images
4. Like and comment on posts
5. Follow other users
6. Edit your profile
7. View your feed (all posts or following only)

## Notes

- Images are stored in `backend/uploads/` folder
- JWT tokens are stored in localStorage
- Protected routes require authentication
- Password is hashed using bcryptjs

