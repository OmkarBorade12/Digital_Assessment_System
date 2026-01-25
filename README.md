# Digital Assessment System

A comprehensive web-based platform for managing and conducting digital assessments, simplified for Admins, Teachers, and Students.

## 🚀 Features

### 🎓 Student Panel
- **Dashboard**: View upcoming exams, recent results, and attendance stats.
- **My Exams**: Take active exams within a secure interface.
- **Results**: Detailed breakdown of performance in past assessments.
- **Profile**: Manage personal information.

### 👨‍🏫 Teacher Panel
- **Class Management**: Create and manage classes, view enrolled students.
- **Exam Management**: Create, edit, and schedule exams.
- **Question Bank**: Manage questions for exams.
- **Grading**: specific tools for manual grading if required, or automated scoring.

### 🛡️ Admin Panel
- **User Management**: Approve teacher registrations, manage student and teacher accounts.
- **System Overview**: Monitoring the platform's usage and statistics.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js (via Vite)
- **Styling**: Custom CSS (Responsive Design)
- **Routing**: React Router DOM (v7)
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **ORM**: Sequelize
- **Authentication**: JWT (JSON Web Tokens) & Bcrypt

## 📋 Prerequisites

Ensure you have the following installed on your local machine:
- **Node.js** (v16+)
- **npm** (Node Package Manager)
- **MySQL** Server

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/OmkarBorade12/Digital_Assessment_System.git
cd Digital_Assessment_System
```

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

**Environment Configuration:**
Create a `.env` file in the `backend` directory with the following variables:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=digital_assessment_db
JWT_SECRET=your_jwt_secret_key
```

**Database Setup:**
Run the database creation script:
```bash
npm run db:create
```

**Start the Server:**
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```
The backend server will run on `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory and install dependencies:
```bash
cd ../frontend
npm install
```

**Start the Application:**
```bash
npm run dev
```
The application will usually run on `http://localhost:5173`.

## 🤝 Contributing
Contributions are welcome! Please fork the repository and create a pull request.

## 📄 License
This project is licensed under the ISC License.
