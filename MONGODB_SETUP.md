# MongoDB Setup and Connection Guide

## 📦 Installation Guide

### Option 1: Install MongoDB Locally

#### Windows
1. Download MongoDB Community Server from:
   ```
   https://www.mongodb.com/try/download/community
   ```
2. Run the installer (.msi file)
3. Choose "Complete" installation
4. Install as a Windows Service
5. Default installation path: `C:\Program Files\MongoDB\Server\{version}`

#### macOS
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community@7.0

# Start MongoDB
brew services start mongodb-community@7.0
```

#### Linux (Ubuntu/Debian)
```bash
# Import MongoDB GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -sc)/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Option 2: MongoDB Atlas (Cloud - Recommended for beginners)

1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Try Free"
3. Create account
4. Create a new cluster (Free tier available)
5. Wait for cluster to be created (2-5 minutes)
6. Click "Connect"
7. Add your IP address to whitelist (or allow from anywhere: 0.0.0.0/0)
8. Create database user with username and password
9. Copy connection string

Example connection string:
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/online_course_platform?retryWrites=true&w=majority
```

## 🔧 Configuration

### 1. Update Backend .env File

Create `.env` file in `backend/` folder:

#### For Local MongoDB:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/online_course_platform
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

#### For MongoDB Atlas:
```env
PORT=5000
MONGODB_URI=mongodb+srv://yourUsername:yourPassword@cluster0.xxxxx.mongodb.net/online_course_platform?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Important**: Replace:
- `yourUsername` with your MongoDB username
- `yourPassword` with your MongoDB password
- `cluster0.xxxxx.mongodb.net` with your actual cluster URL
- `your_super_secret_jwt_key_change_this_in_production` with a random secure string

### 2. Test MongoDB Connection

#### Check if MongoDB is Running (Local)

**Windows:**
```bash
# Open Command Prompt
net start MongoDB
# or
mongod --version
```

**macOS/Linux:**
```bash
# Check status
sudo systemctl status mongod
# or
brew services list | grep mongodb

# Test connection
mongosh
```

#### Connect with MongoDB Shell (mongosh)

**Local:**
```bash
mongosh
# or
mongosh "mongodb://localhost:27017"
```

**Atlas:**
```bash
mongosh "mongodb+srv://cluster0.xxxxx.mongodb.net/online_course_platform" --username yourUsername
```

### 3. Database Initialization

The application will automatically:
1. Create the database on first connection
2. Create collections when first document is inserted
3. Create indexes as defined in `config/db.js`

## 🗄️ Database Structure

### Collections Created Automatically:
1. **users** - User accounts and profiles
2. **courses** - Course information
3. **lessons** - Course lessons
4. **enrollments** - Student enrollments and progress

### Indexes Created Automatically:
```javascript
// users collection
{ email: 1 } - unique

// courses collection
{ title: 1, category: 1 }
{ instructor: 1, status: 1 }

// enrollments collection
{ user: 1, course: 1 } - unique
{ course: 1, status: 1 }

// lessons collection
{ course: 1, order: 1 }
```

## 🚀 Starting the Application

### 1. Start MongoDB (if using local installation)

**Windows:**
```bash
net start MongoDB
```

**macOS:**
```bash
brew services start mongodb-community@7.0
```

**Linux:**
```bash
sudo systemctl start mongod
```

### 2. Start Backend Server

```bash
cd backend
npm install
npm run dev
```

You should see:
```
Server running on port 5000
MongoDB Connected: localhost
Database indexes created successfully
```

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

## 🔍 Verify Database Connection

### Method 1: Check Backend Logs
When you start the backend, you should see:
```
MongoDB Connected: localhost (or your Atlas cluster URL)
Database indexes created successfully
```

### Method 2: Use MongoDB Compass (GUI Tool)

1. Download MongoDB Compass: https://www.mongodb.com/products/compass
2. Install and open
3. Connect using:
   - Local: `mongodb://localhost:27017`
   - Atlas: Your connection string from Atlas
4. You should see your database: `online_course_platform`

### Method 3: Use mongosh (Shell)

```bash
# Connect
mongosh "mongodb://localhost:27017"

# Show databases
show dbs

# Use your database
use online_course_platform

# Show collections
show collections

# Count documents
db.users.countDocuments()
db.courses.countDocuments()
```

## 📝 Sample Data Insertion (Optional)

### Create Sample Users via API

```bash
# Register Student
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Student",
    "email": "student@test.com",
    "password": "password123",
    "role": "student"
  }'

# Register Instructor
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Instructor",
    "email": "instructor@test.com",
    "password": "password123",
    "role": "instructor"
  }'
```

Or use the frontend at http://localhost:3000/login

## 🐛 Troubleshooting

### Problem: Cannot connect to MongoDB

**Solution 1 - Local MongoDB:**
```bash
# Check if MongoDB is running
# Windows
net start MongoDB

# macOS
brew services start mongodb-community@7.0

# Linux
sudo systemctl start mongod
sudo systemctl status mongod
```

**Solution 2 - MongoDB Atlas:**
- Check IP whitelist (add 0.0.0.0/0 for testing)
- Verify username and password
- Check connection string format
- Ensure network access is configured

### Problem: Authentication failed

**Solution:**
```bash
# For local MongoDB, you may need to disable authentication
mongod --noauth

# Or create admin user:
mongosh
use admin
db.createUser({
  user: "admin",
  pwd: "password",
  roles: ["root"]
})
```

### Problem: Database indexes not created

**Solution:**
```bash
# Manually create indexes in mongosh
use online_course_platform

db.users.createIndex({ email: 1 }, { unique: true })
db.courses.createIndex({ title: 1, category: 1 })
db.courses.createIndex({ instructor: 1, status: 1 })
db.enrollments.createIndex({ user: 1, course: 1 }, { unique: true })
db.lessons.createIndex({ course: 1, order: 1 })
```

### Problem: Port 27017 already in use

**Solution:**
```bash
# Find process using port 27017
# Windows
netstat -ano | findstr :27017
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :27017
kill -9 <PID>
```

## 📊 MongoDB Monitoring

### View Database Statistics

```javascript
// In mongosh
use online_course_platform

// Database stats
db.stats()

// Collection stats
db.users.stats()
db.courses.stats()

// Index information
db.users.getIndexes()
db.courses.getIndexes()
```

### Monitor Queries (Performance)

```javascript
// Enable profiling
db.setProfilingLevel(2)

// View slow queries
db.system.profile.find().sort({ ts: -1 }).limit(5).pretty()

// Explain query
db.courses.find({ category: "programming" }).explain("executionStats")
```

## 🔒 Security Best Practices

### For Production:

1. **Never use default passwords**
2. **Enable authentication**
3. **Use environment variables for credentials**
4. **Restrict IP access**
5. **Use SSL/TLS connections**
6. **Regular backups**

### MongoDB Atlas Security:
- Enable IP whitelist
- Use strong passwords
- Enable 2FA for Atlas account
- Use database-specific users
- Monitor access logs

## 📚 Useful MongoDB Commands

```javascript
// Database operations
show dbs                              // List all databases
use online_course_platform            // Switch to database
db.dropDatabase()                     // Delete database

// Collection operations
show collections                      // List collections
db.users.find()                       // Find all documents
db.users.findOne({ email: "test@example.com" })  // Find one
db.users.insertOne({ name: "Test" })  // Insert
db.users.updateOne({...}, {$set:...}) // Update
db.users.deleteOne({ _id: ObjectId("...") })     // Delete
db.users.countDocuments()             // Count

// Aggregation
db.courses.aggregate([
  { $match: { status: "published" } },
  { $group: { _id: "$category", count: { $sum: 1 } } }
])
```

## 🎯 Connection String Format

### Local MongoDB:
```
mongodb://[username:password@]host[:port][/database][?options]

Examples:
mongodb://localhost:27017
mongodb://localhost:27017/online_course_platform
mongodb://admin:password@localhost:27017/online_course_platform?authSource=admin
```

### MongoDB Atlas:
```
mongodb+srv://[username:password@]cluster.mongodb.net[/database][?options]

Example:
mongodb+srv://myUser:myPassword@cluster0.xxxxx.mongodb.net/online_course_platform?retryWrites=true&w=majority
```

## 📞 Support Resources

- MongoDB Documentation: https://docs.mongodb.com/
- MongoDB University (Free courses): https://university.mongodb.com/
- MongoDB Community Forums: https://community.mongodb.com/
- Stack Overflow: https://stackoverflow.com/questions/tagged/mongodb
