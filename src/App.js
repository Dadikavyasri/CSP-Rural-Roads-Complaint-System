import React, { useState } from 'react';
import './App.css';
import img1 from './image/logo.jpg';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Login from './Login';
import Registration from './Registration';
import Home from './Home';
import UploadComplaint from './UploadComplaint'; 
import TrackComplaint from './TrackComplaint';
import SubmittedComplaints from './SubmittedComplaints';
import About from './About';
import Contact from './Contact';
import back from './image/csp.jpg';
import { useAuth } from './AuthContext';
import AdminDashboard from './AdminDashboard';
import MapPage from './MapPage';
import { useTranslation } from 'react-i18next';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isAdmin = Boolean(user && user.role === 'admin');

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/home');
  };

  const changeLanguage = (event) => {
    const language = event.target.value;
    i18n.changeLanguage(language);
    try {
      localStorage.setItem('language', language);
    } catch (error) {
      console.error('Unable to save language preference:', error);
    }
  };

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
      <nav className={`navbar navbar-expand-lg bg-white shadow-sm px-4 py-2${isAdmin ? ' admin-navbar' : ''}`}>
        <div className="container-fluid">
          <Link
            to={isAdmin ? '/admin' : '/'}
            className="navbar-brand-link d-flex align-items-center text-decoration-none text-reset"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src={img1}
              alt={t('brand.title')}
              style={{ width: '70px', height: '50px', marginRight: '10px' }}
            />
            <div>
              <h5 className="mb-0 fw-bold">{t('brand.title')}</h5>
              <small className="text-muted">{t('brand.tagline')}</small>
            </div>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="mainNavbar"
            aria-expanded={menuOpen}
            aria-label={t('nav.toggle')}
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="mainNavbar">
            <ul className={`navbar-nav mb-0 ms-auto${isAdmin ? ' admin-navbar-links' : ''}`}>
              {isAdmin ? (
                <>
                  <li className="nav-item mx-2">
                    <Link to="/admin" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.admin')}</Link>
                  </li>
                  <li className="nav-item mx-2">
                    <Link to="/map" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.map')}</Link>
                  </li>
                  <li className="nav-item mx-2">
                    <button type="button" className="nav-link" onClick={handleLogout}>{t('nav.logout')}</button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item mx-2">
                    <Link to="/home" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.home')}</Link>
                  </li>
                  <li className="nav-item mx-2">
                    <Link to="/uploadcomplaint" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.complaints')}</Link>
                  </li>
                  <li className="nav-item mx-2">
                    <Link to="/trackcomplaint" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.track')}</Link>
                  </li>
                  <li className="nav-item mx-2">
                    <Link to="/map" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.map')}</Link>
                  </li>
                  <li className="nav-item mx-2">
                    <Link to="/submittedcomplaints" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.submitted')}</Link>
                  </li>
                  {user && (
                    <li className="nav-item mx-2">
                      <Link to="/mycomplaints" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.myComplaints')}</Link>
                    </li>
                  )}
                  <li className="nav-item mx-2">
                    <Link to="/about" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.about')}</Link>
                  </li>
                  <li className="nav-item mx-2">
                    <Link to="/contact" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.contact')}</Link>
                  </li>
                  {user ? (
                    <li className="nav-item mx-2">
                      <button type="button" className="nav-link" onClick={handleLogout}>{t('nav.logout')}</button>
                    </li>
                  ) : (
                    <>
                      <li className="nav-item mx-2">
                        <Link to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.login')}</Link>
                      </li>
                      <li className="nav-item mx-2">
                        <Link to="/registration" className="nav-link" onClick={() => setMenuOpen(false)}>{t('nav.registration')}</Link>
                      </li>
                    </>
                  )}
                </>
              )}
            </ul>
            <label className="navbar-text ms-lg-2 me-2" htmlFor="language-select">{t('language.label')}</label>
            <select
              id="language-select"
              className="form-select form-select-sm w-auto"
              aria-label={t('language.label')}
              value={i18n.language.startsWith('te') ? 'te' : 'en'}
              onChange={changeLanguage}
            >
              <option value="en">{t('language.english')}</option>
              <option value="te">{t('language.telugu')}</option>
            </select>
          </div>
        </div>
      </nav>

      <div className="container mt-4">
        <Routes>
          <Route path="/home" element={<Home />} />
          <Route path="/" element={<Home />} />
          <Route path="/uploadcomplaint" element={user ? <UploadComplaint /> : <Navigate to="/login" replace />} />
          <Route path="/trackcomplaint" element={<TrackComplaint />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/submittedcomplaints" element={<SubmittedComplaints />} />
          <Route path="/mycomplaints" element={user ? <SubmittedComplaints mine /> : <Navigate to="/login" replace />} />
          <Route
            path="/admin"
            element={user && user.role === 'admin'
              ? <AdminDashboard />
              : <Navigate to={user ? '/home' : '/login'} replace />}
          />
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
