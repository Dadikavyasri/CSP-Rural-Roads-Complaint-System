# 🚧 Bridging Rural Roads for Better Tomorrow

## Community Service Project (CSP)

A web-based platform developed using **React.js** to simplify the process of reporting damaged rural roads. The application enables citizens to submit complaints with road details, upload supporting images, and track the status of their complaints. This project aims to improve communication between the public and local authorities while promoting safer transportation infrastructure.

---

## 📖 Project Overview

Poor road conditions in rural areas often lead to transportation difficulties and safety concerns. This project provides an easy-to-use digital platform where users can report road damage online, making it easier for responsible authorities to identify, monitor, and resolve issues efficiently.

---

## 🎯 Objectives

- Digitize the rural road complaint process.
- Enable users to report damaged roads easily.
- Allow image uploads as supporting evidence.
- Provide complaint tracking functionality.
- Improve transparency between citizens and authorities.

---

## ✨ Features

- 🏠 Responsive Home Page
- 👤 User Registration
- 🔐 Secure Login
- 📤 Upload Road Complaint
- 📍 Location Details
- 🖼️ Image Upload
- 📝 Complaint Description
- 📊 Track Complaint Status
- 📞 Contact Page
- 📱 Responsive User Interface

---

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript (ES6)
- HTML5
- CSS3

### Development Tools
- Visual Studio Code
- npm
- Git
- GitHub

## Development Configuration

- Copy `backend/.env.example` to `backend/.env` and set your MySQL connection values, backend port, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
- From `backend/`, run `npm.cmd run migrate` to safely apply pending numbered migrations to the `student` database.
- From `backend/`, run `npm.cmd run create-admin` to create or promote the configured administrator account.
- Start the backend from `backend/` with `npm.cmd start`.
- Start the React frontend from the project root with `npm.cmd start`. Set `REACT_APP_API_URL` when the backend is not at `http://localhost:8080`.

---

## 📂 Project Structure

```text
reactproject/
│
├── src/
│   ├── App.js
│   ├── App.css
│   ├── Home.js
│   ├── Home.css
│   ├── Login.js
│   ├── Login.css
│   ├── Registration.js
│   ├── Registration.css
│   ├── UploadComplaint.js
│   ├── UploadComplaint.css
│   ├── TrackComplaint.js
│   ├── TrackComplaint.css
│   ├── SubmittedComplaint.js
│   ├── SubmittedComplaint.css
│   ├── Contact.js
│   ├── Contact.css
│   ├── index.js
│   ├── index.css
│   ├── App.test.js
│   ├── reportWebVitals.js
│   ├── setupTests.js
│   └── logo.svg
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## 🚀 How the Application Works

1. User opens the application.
2. Creates a new account or logs in.
3. Navigates to the Upload Complaint page.
4. Enters road location details.
5. Uploads an image of the damaged road.
6. Adds a description of the issue.
7. Submits the complaint.
8. Tracks the complaint status through the Track Complaint page.

---

## 📸 Application Modules

- Home
- Registration
- Login
- Upload Complaint
- Submitted Complaints
- Track Complaint
- Contact

---

## 💡 Project Highlights

- Clean and responsive React UI
- Component-based architecture
- Easy navigation
- Complaint management workflow
- User-friendly interface
- Community-focused solution

---

## 🔮 Future Enhancements

- Backend Integration (Node.js + Express)
- Database Support (MySQL / MongoDB)
- Admin Dashboard
- Google Maps Integration
- Email Notifications
- Mobile Application
- Real-time Complaint Status Updates
- AI-based Road Damage Detection

---

## 👩‍💻 Developer

**Dadi Kavya Sri**

B.Tech Student | Web Developer | React.js Enthusiast

Linkedin Url : https://www.linkedin.com/posts/kavya-sri-dadi-257849325_communityserviceproject-webdevelopment-learningjourney-activity-7404507368291676160-AhkL?utm_source=social_share_send&utm_medium=member_desktop_web&rcm=ACoAAFIsMiMBpzm4WgZ6YoHnVVtNK3QmqcXYgQE

Github Url : https://github.com/Dadikavyasri/Rural-Road-Complaint-System.git

---

## 📌 Project Type

Community Service Project (CSP)

---

## ⭐ Support

If you like this project, consider giving it a ⭐ on GitHub.

Your feedback and suggestions are greatly appreciated.
