# Online Proctored Exam System

## 📘 Project Overview
The **Online Proctored Exam System** is a secure web-based platform designed to conduct online examinations while ensuring academic integrity. It integrates real-time proctoring controls, authentication, and monitoring mechanisms to prevent malpractice during exams.

The system enforces restrictions such as fullscreen mode, blocked keyboard shortcuts, session validation, and activity tracking to create a controlled exam environment for candidates.

---

## 🎯 Key Features
- Secure user authentication (JWT-based)
- Fullscreen enforced exam mode
- Keyboard and shortcut blocking (DevTools, refresh, exit keys, etc.)
- Exam session validation
- Real-time exam monitoring support
- Automated exam submission on violations or timeout
- Admin controls for exam and user management
- Scalable client–server architecture

---

## 🛠️ Tech Stack
### Frontend
- React.js
- HTML, CSS, JavaScript
- Axios

### Backend
- Node.js
- Express.js
- JWT Authentication

### Database
- MongoDB

---

## 🧩 Project Structure
```
root/
│
├── frontend/
│   ├── node_modules/
│   ├── package.json
│   |── src/
│   └── .env
│
├── backend/
│   ├── node_modules/
│   ├── package.json
│   |── routes/
│   └── .env
│
|── README.md
|── Admin Credentials.txt
|── package.json
└── .gitignore
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16+ recommended)
- MongoDB
- Git

### Clone the Repository
```
git clone https://github.com/your-username/online-proctored-exam.git
cd online-proctored-exam
```

### Root Directory
```
npm install
```

### Frontend Setup
```
cd frontend
npm install
npm start
```

### Backend Setup
```
cd backend
npm install
nodemon server.js
```

---

## 🔐 Create .env inside Frontend and Backend

### Backend/.env (Use your Own Values as per your Setup):

```
MONGO_URI=mongodb://localhost:27017/
PORT=5000
NODE_ENV=production
SERVER_IP=0.0.0.0
JWT_SECRET=49b08a09fb95229e5f1f6d2799418dea
```

### Frontend/.env (Use your Own Values as per your Setup):
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🔐 Security & Proctoring Controls
- JWT-based authentication for protected routes
- Browser-level restrictions to prevent cheating
- Session monitoring and validation
- Automatic logout or exam submission on violations

---

## 📌 Use Cases
- Online university examinations
- Recruitment and aptitude tests
- Certification assessments
- Remote academic evaluations

---

## 👥 Authors
- **Author 1** – Abhishek B  

- **Author 2** – K Jhansi  
---

## 📬 Contact
For queries or improvements, feel free to raise an issue.