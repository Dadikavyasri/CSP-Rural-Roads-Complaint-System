import React from 'react';
import './App.css';
import img1 from './image/logo.jpg';
import { Link, Route, Routes } from 'react-router-dom';
import Login from './Login';
import Registration from './Registration';
import Home from './Home';
import UploadComplaint from './UploadComplaint'; 
import TrackComplaint from './TrackComplaint';
import SubmittedComplaints from './SubmittedComplaints';
import About from './About';
import Contact from './Contact';
import back from './image/csp.jpg';

function App() {
  return (
    <div
      style={{
        backgroundImage: `url(${back})`,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        minHeight: '100vh',
        margin: 0,
        padding: 0,
      }}
    >
      <nav className="navbar navbar-expand-lg bg-white shadow-sm px-4 py-2">
        <div className="container-fluid d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <img
              src={img1}
              alt="Logo"
              style={{ width: '70px', height: '50px', marginRight: '10px' }}
            />
            <div>
              <h5 className="mb-0 fw-bold">Rural Roads</h5>
              <small className="text-muted">for better tomorrow</small>
            </div>
          </div>

          <div className="d-none d-lg-flex">
            <ul className="navbar-nav mb-0">
              <li className="nav-item mx-2">
                <Link to="/home" className="nav-link">Home</Link>
              </li>
              <li className="nav-item mx-2">
                <Link to="/uploadcomplaint" className="nav-link">Complaints</Link>
              </li>
              <li className="nav-item mx-2">
                <Link to="/trackcomplaint" className="nav-link">Track Complaint</Link>
              </li>
              <li className="nav-item mx-2">
                <Link to="/submittedcomplaints" className="nav-link">Submitted Complaints</Link>
              </li>
              <li className="nav-item mx-2">
                <Link to="/about" className="nav-link">About</Link>
              </li>
              <li className="nav-item mx-2">
                <Link to="/contact" className="nav-link">Contact</Link>
              </li>
               <li className="nav-item mx-2">
                <Link to="/login" className="nav-link">Login</Link>
              </li>
               <li className="nav-item mx-2">
                <Link to="/registration" className="nav-link">Registration</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container mt-4">
        <Routes>
          <Route path="/home" element={<Home />} />
          <Route path="/" element={<Home />} />
          <Route path="/uploadcomplaint" element={<UploadComplaint />} />
          <Route path="/trackcomplaint" element={<TrackComplaint />} />
          <Route path="/submittedcomplaints" element={<SubmittedComplaints />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registration" element={<Registration />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
