# 🔙 Trello Board - Backend API

Node.js + Express + MongoDB backend for the Trello-like board application.

---

## 🛠️ Tech Stack

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

---

## 📁 Project Structure
```
backend/
├── app.js                     # Express server entry point
├── package.json               # Dependencies and scripts
├── .env                       # Environment variables (not in git)
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── config/
│   └── db.js                  # MongoDB connection configuration
├── models/
│   ├── Board.js               # Board schema
│   ├── List.js                # List schema
│   └── Card.js                # Card schema
├── controllers/
│   └── board.controller.js    # Request handlers (no classes)
├── routes/
│   └── board.routes.js        # API route definitions
└── scripts/
    └── seed.js                # Database seeding script
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16 or higher
- **npm** or **yarn**
- **MongoDB** (local installation or Atlas account)

### Installation

**1. Install dependencies**
```bash
cd backend
npm install
```

**2. Create `.env` file**

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/trello-board
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

**For MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/trello-board?retryWrites=true&w=majority
```

---

## 🗄️ Database Setup

### Local MongoDB

**1. Start MongoDB**
```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
mongod
```

**2. Seed the database**
```bash
npm run seed
```

Expected output:
```
Connected to MongoDB
Cleared existing data
Created board: 507f1f77bcf86cd799439011
Created 3 lists
Created 5 cards
✅ Database seeded successfully!
```

### MongoDB Atlas (Cloud)

**1. Create free cluster at** [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)

**2. Get connection string**
- Click "Connect" → "Connect your application"
- Copy connection string
- Replace `<password>` with your password
- Update `MONGODB_URI` in `.env`

**3. Seed the database**
```bash
npm run seed
```

---

## 🎮 Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Server will start on `http://localhost:5000`

Expected output:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:5000
📋 Board API: http://localhost:5000/api/board
🌍 Environment: development
✅ CORS enabled for: http://localhost:3000
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### **1. Health Check**
```http
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "message": "Server is running",
  "database": "MongoDB",
  "environment": "development"
}
```

---

#### **2. Get Board**

Fetch the complete board with all lists and cards.
```http
GET /api/board
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "board": {
      "id": "507f1f77bcf86cd799439011",
      "title": "Project Board"
    },
    "lists": [
      {
        "id": "507f191e810c19729de860ea",
        "title": "Todo",
        "position": 0,
        "cards": [
          {
            "id": "507f191e810c19729de860eb",
            "title": "Design landing page",
            "description": "Create mockups in Figma",
            "listId": "507f191e810c19729de860ea",
            "position": 0
          }
        ]
      }
    ]
  }
}
```

**Error Response (500):**
```json
{
  "success": false,
  "error": "Failed to fetch board data"
}
```

---

#### **3. Move Card**

Move a card within the same list or between different lists.
```http
POST /api/cards/move
```

**Request Body:**
```json
{
  "cardId": "507f191e810c19729de860eb",
  "sourceListId": "507f191e810c19729de860ea",
  "destinationListId": "507f191e810c19729de860ec",
  "newPosition": 0
}
```

**Parameters:**
- `cardId` (string, required) - MongoDB ObjectId of the card
- `sourceListId` (string, required) - Current list ID
- `destinationListId` (string, required) - Target list ID
- `newPosition` (number, required) - New position index (0-based)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "card": {
      "id": "507f191e810c19729de860eb",
      "title": "Design landing page",
      "description": "Create mockups in Figma",
      "listId": "507f191e810c19729de860ec",
      "position": 0
    },
    "affectedLists": [
      "507f191e810c19729de860ea",
      "507f191e810c19729de860ec"
    ]
  }
}
```

**Error Responses:**

**400 - Missing Fields:**
```json
{
  "success": false,
  "error": "Missing required fields: cardId, sourceListId, destinationListId, newPosition"
}
```

**404 - Card Not Found:**
```json
{
  "success": false,
  "error": "Card with id '507f...' not found"
}
```

**400 - Invalid Position:**
```json
{
  "success": false,
  "error": "Invalid position: must be between 0 and 3"
}
```

---

#### **4. Create Card**

Create a new card in a specified list.
```http
POST /api/cards
```

**Request Body:**
```json
{
  "title": "New feature request",
  "description": "Implement dark mode",
  "listId": "507f191e810c19729de860ea"
}
```

**Parameters:**
- `title` (string, required) - Card title (1-200 characters)
- `description` (string, optional) - Card description
- `listId` (string, required) - MongoDB ObjectId of the list

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "card": {
      "id": "507f191e810c19729de860ef",
      "title": "New feature request",
      "description": "Implement dark mode",
      "listId": "507f191e810c19729de860ea",
      "position": 2
    }
  }
}
```

**Error Responses:**

**400 - Missing Title:**
```json
{
  "success": false,
  "error": "Title is required"
}
```

**404 - List Not Found:**
```json
{
  "success": false,
  "error": "List with id '507f...' not found"
}
```

---

## 🗂️ Database Schema

### Board Collection
```javascript
{
  _id: ObjectId,
  title: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Example:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Project Board",
  "createdAt": "2024-12-01T10:00:00.000Z",
  "updatedAt": "2024-12-01T10:00:00.000Z"
}
```

---

### List Collection
```javascript
{
  _id: ObjectId,
  boardId: ObjectId (ref: 'Board'),
  title: String,
  position: Number,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `{ boardId: 1, position: 1 }` - Compound index for efficient queries

**Example:**
```json
{
  "_id": "507f191e810c19729de860ea",
  "boardId": "507f1f77bcf86cd799439011",
  "title": "Todo",
  "position": 0,
  "createdAt": "2024-12-01T10:00:00.000Z",
  "updatedAt": "2024-12-01T10:00:00.000Z"
}
```

---

### Card Collection
```javascript
{
  _id: ObjectId,
  listId: ObjectId (ref: 'List'),
  title: String,
  description: String,
  position: Number,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `{ listId: 1, position: 1 }` - Compound index for efficient queries

**Example:**
```json
{
  "_id": "507f191e810c19729de860eb",
  "listId": "507f191e810c19729de860ea",
  "title": "Design landing page",
  "description": "Create mockups in Figma",
  "position": 0,
  "createdAt": "2024-12-01T10:00:00.000Z",
  "updatedAt": "2024-12-01T10:00:00.000Z"
}
```

---

## 🧮 Move Logic Explained

### Scenario 1: Move Within Same List

**Initial State:**
```
List 1: [card-A(pos:0), card-B(pos:1), card-C(pos:2)]
```

**Action:** Move card-A to position 2

**Backend Operations:**
```javascript
// 1. Find cards between old and new position
Card.updateMany(
  { listId: 'list-1', position: { $gt: 0, $lte: 2 }},
  { $inc: { position: -1 }}
);
// card-B: position 1 → 0
// card-C: position 2 → 1

// 2. Update moved card
card-A.position = 2;
await card-A.save();
```

**Final State:**
```
List 1: [card-B(pos:0), card-C(pos:1), card-A(pos:2)]
```

---

### Scenario 2: Move Between Lists

**Initial State:**
```
List 1: [card-A(pos:0), card-B(pos:1)]
List 2: [card-C(pos:0), card-D(pos:1)]
```

**Action:** Move card-B from List 1 to List 2 at position 0

**Backend Operations:**
```javascript
// 1. Remove from source list - shift remaining cards
Card.updateMany(
  { listId: 'list-1', position: { $gt: 1 }},
  { $inc: { position: -1 }}
);

// 2. Make space in destination list
Card.updateMany(
  { listId: 'list-2', position: { $gte: 0 }},
  { $inc: { position: 1 }}
);
// card-C: position 0 → 1
// card-D: position 1 → 2

// 3. Update moved card
card-B.listId = 'list-2';
card-B.position = 0;
await card-B.save();
```

**Final State:**
```
List 1: [card-A(pos:0)]
List 2: [card-B(pos:0), card-C(pos:1), card-D(pos:2)]
```

---

## 🧪 Testing the API

### Using cURL

**Get Board:**
```bash
curl http://localhost:5000/api/board
```

**Move Card:**
```bash
curl -X POST http://localhost:5000/api/cards/move \
  -H "Content-Type: application/json" \
  -d '{
    "cardId": "YOUR_CARD_ID",
    "sourceListId": "YOUR_SOURCE_LIST_ID",
    "destinationListId": "YOUR_DEST_LIST_ID",
    "newPosition": 0
  }'
```

**Create Card:**
```bash
curl -X POST http://localhost:5000/api/cards \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Card",
    "description": "Created via API",
    "listId": "YOUR_LIST_ID"
  }'
```

### Using Postman

Import this collection:
```json
{
  "info": {
    "name": "Trello Board API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get Board",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:5000/api/board",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "board"]
        }
      }
    },
    {
      "name": "Move Card",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"cardId\": \"REPLACE_WITH_ID\",\n  \"sourceListId\": \"REPLACE_WITH_ID\",\n  \"destinationListId\": \"REPLACE_WITH_ID\",\n  \"newPosition\": 0\n}"
        },
        "url": {
          "raw": "http://localhost:5000/api/cards/move",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "cards", "move"]
        }
      }
    },
    {
      "name": "Create Card",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"title\": \"New Task\",\n  \"description\": \"Task description\",\n  \"listId\": \"REPLACE_WITH_LIST_ID\"\n}"
        },
        "url": {
          "raw": "http://localhost:5000/api/cards",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "cards"]
        }
      }
    }
  ]
}
```

---

## 🔧 Available Scripts
```bash
# Start server (production)
npm start

# Start with auto-reload (development)
npm run dev

# Seed database with sample data
npm run seed
```

---

## 🛡️ Error Handling

The API uses consistent error response format:
```json
{
  "success": false,
  "error": "Error message here"
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error, missing fields)
- `404` - Not Found (card/list doesn't exist)
- `500` - Internal Server Error

---

## 🔐 CORS Configuration

CORS is configured to accept requests from the frontend:
```javascript
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};
```

To change allowed origins, update `FRONTEND_URL` in `.env`.

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** 
- Start MongoDB: `brew services start mongodb-community` (macOS)
- Or use MongoDB Atlas connection string

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:**
- Change `PORT` in `.env`
- Or kill process: `lsof -ti:5000 | xargs kill -9`

### Seeding Fails
```
Error: Collection already exists
```
**Solution:**
- Script automatically clears data before seeding
- Check MongoDB connection string in `.env`

---

## 📝 Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/trello-board` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `NODE_ENV` | Environment | `development` or `production` |

### Example `.env` File
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/trello-board
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

---

## 🚀 Deployment

### Deploying to Heroku

**1. Create Heroku app**
```bash
heroku create your-app-name
```

**2. Add MongoDB Atlas**
- Use MongoDB Atlas (free tier)
- Set `MONGODB_URI` config var in Heroku

**3. Set environment variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set FRONTEND_URL=https://your-frontend.netlify.app
heroku config:set MONGODB_URI=your-atlas-connection-string
```

**4. Deploy**
```bash
git push heroku main
```

**5. Seed database**
```bash
heroku run npm run seed
```

---

## 📄 License

This project is for educational purposes.

---

