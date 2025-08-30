# MERN Notes Application

This is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** based Notes application.  
It includes authentication (Login/Signup), note management (Add, View, Delete), and persistence using both **localStorage** and **MongoDB**.

---

## 🚀 Features
- User Authentication (Signup & Login)
- Notes stored in **localStorage** (for offline availability)
- Notes synced with **MongoDB** (for persistence)
- Add, View, Delete Notes functionality
- Clean & Responsive UI with CSS
- Backend API with JWT Authentication

---

## 📂 Project Structure

```
mern-notes-app/
│
├── backend/                # Node.js + Express + MongoDB
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes (Auth & Notes)
│   ├── server.js           # Main backend entry
│   └── .env                # Environment variables
│
├── frontend/               # React App
│   ├── src/
│   │   ├── components/     # React components (Login, Notes, etc.)
│   │   ├── context/        # Auth Context API
│   │   ├── styles/         # CSS Files
│   │   └── App.js          # Main React App
│   ├── package.json
│
└── README.md               # Documentation
```

---

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/mern-notes-app.git
cd mern-notes-app
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Create `.env` file inside `backend/` with:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Run backend server:
```bash
npm start
```

### 3. Setup Frontend
```bash
cd frontend
npm install
npm start
```

---

## 🔑 API Endpoints

### Auth Routes
- `POST /api/auth/signup` → Register a new user
- `POST /api/auth/login` → Login & get JWT token

### Notes Routes (Protected)
- `POST /api/notes` → Create a new note
- `GET /api/notes` → Get all notes of logged-in user
- `DELETE /api/notes/:id` → Delete a note

---

## 📝 Usage
1. Signup or Login with your account
2. Add notes using the input field
3. Notes will be stored in **localStorage** & **MongoDB**
4. You can delete notes anytime

---

## 🛠️ Tech Stack
- **Frontend:** React, Context API, Axios, CSS
- **Backend:** Node.js, Express.js, JWT
- **Database:** MongoDB (Mongoose)
- **Authentication:** JWT Token

---

## 📌 Future Improvements
- Edit notes feature
- Search & filter notes
- Rich text editor for notes
- Deploy on Vercel (Frontend) & Render/Heroku (Backend)

---

## 👨‍💻 Author
Developed by **Amit Roy**
