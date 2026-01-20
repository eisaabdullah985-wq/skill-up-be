# 📚 Learning Management System (LMS) – Backend

A scalable backend for a **Learning Management System (LMS)** that connects **students and tutors** for online lessons.  
This system supports **authentication, tutor discovery, lesson scheduling, video meetings, payments, recordings, reviews, and admin management**.

---

## 🚀 Features Overview

### 👩‍🎓 Student Features
- Secure registration & login (JWT authentication)
- Profile creation and management
- Search and filter tutors by subject, availability, rating, and price
- Book, reschedule, or cancel lessons
- Join online video lessons
- Secure payment for lessons
- View payment history
- Access lesson recordings
- Rate tutors and leave feedback

---

### 👨‍🏫 Tutor Features
- Secure registration & login
- Tutor profile with qualifications and expertise
- Set availability and manage lesson schedules
- Conduct online video lessons
- Upload and manage lesson recordings
- Track earnings and payment history
- View student reviews and ratings

---

### 🛡️ Admin Features
- View and manage all users (students and tutors)
- Activate / deactivate user accounts
- Approve or reject tutor profiles
- Monitor lessons, payments, and platform activity

---

## 🛠️ Tech Stack

- **Node.js**
- **Express.js**
- **MongoDB & Mongoose**
- **JWT Authentication**
- **bcrypt**
- **MERN Stack**
- **TailwindCSS** (frontend)
- **Video Meet Integration (Jitsi)**
- **Payment Gateway (Razorpay)**
- **Cloud Storage (Cloudinary)**

---

## 🔐 Authentication & Authorization

- JWT-based authentication
- Role-based access control:
  - `student`
  - `tutor`
  - `admin`
- Protected routes using middleware

---

## 💳 Payment Flow

1. Student books a lesson
2. Payment order is created
3. Payment verified using webhook
4. Payment details stored in database
5. Tutor earnings updated

---

## 🎥 Video Meeting Integration

- Secure video rooms using Jitsi / WebRTC
- Token-based access
- Only authorized students and tutors can join sessions

---

## 📹 Lesson Recordings

- Tutors can upload lesson recordings
- Recordings stored securely in cloud storage
- Access restricted to:
  - Enrolled students
  - Tutors
  - Admins

---

## ⭐ Reviews & Feedback

- Students can leave ratings and feedback after lessons
- Average ratings calculated dynamically
- Reviews displayed on tutor profiles

---