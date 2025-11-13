# iRail Backend - Setup & Run Guide

## Prerequisites

Before running the backend, make sure you have:

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (cloud)

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the `backend` directory:

```bash
# Copy the example file
cp .env.example .env
```

Or create `.env` manually with:

```env
MONGO_URI=mongodb://localhost:27017/irail
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Important**: 
- Change `JWT_SECRET` to a random secure string in production
- If using MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string

### 3. Start MongoDB

**Option A: Local MongoDB**
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
mongod
```

**Option B: MongoDB Atlas (Cloud)**
- No local setup needed, just use your Atlas connection string in `.env`

### 4. Run the Server

**Development Mode (with auto-reload):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
📡 Environment: development
```

## API Endpoints

Once running, the API will be available at:
- **Base URL**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/api/health`

### Test the Server

Open your browser or use curl:

```bash
# Health check
curl http://localhost:5000/api/health

# Or visit in browser
http://localhost:5000/api/health
```

You should get:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Common Issues & Solutions

### Issue: MongoDB Connection Error

**Error**: `❌ MongoDB Error: connect ECONNREFUSED`

**Solution**:
1. Make sure MongoDB is running
2. Check your `MONGO_URI` in `.env`
3. For local MongoDB, try: `mongodb://127.0.0.1:27017/irail`

### Issue: Port Already in Use

**Error**: `Port 5000 is already in use`

**Solution**:
1. Change `PORT` in `.env` to a different port (e.g., `5001`)
2. Or stop the process using port 5000

### Issue: Module Not Found

**Error**: `Cannot find module 'express'`

**Solution**:
```bash
cd backend
npm install
```

## Project Structure

```
backend/
├── controllers/     # Business logic
├── middleware/      # Auth, validation, error handling
├── models/          # MongoDB schemas
├── routes/          # API routes
├── utils/           # Helper functions
├── server.js        # Main server file
├── .env             # Environment variables (create this)
└── package.json     # Dependencies
```

## Next Steps

1. **Test the API**: Use Postman, Thunder Client, or curl
2. **Check Documentation**: See `API_DOCUMENTATION.md` for all endpoints
3. **Seed Sample Data**:
   ```bash
   npm run seed:trains
   ```
   This inserts popular stations (Delhi, Mumbai, Chennai, Bengaluru, etc.) and three fully-configured trains with Tatkal quotas.
4. **Create Test Accounts**:
   - Register a user: `POST /api/auth/register`
   - Login: `POST /api/auth/login`

## Development Tips

- Use `npm run dev` for auto-reload during development
- Check `API_DOCUMENTATION.md` for complete API reference
- All routes are documented with examples
- Use Postman collection for easier testing

## Production Deployment

Before deploying to production:

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Use MongoDB Atlas or a managed MongoDB service
4. Set up proper CORS configuration
5. Add rate limiting
6. Set up error logging (Winston, Morgan)
7. Use HTTPS
8. Set up database backups

## Support

For API documentation, see:
- `API_DOCUMENTATION.md` - Complete API reference
- `BACKEND_IMPROVEMENTS.md` - Feature documentation

