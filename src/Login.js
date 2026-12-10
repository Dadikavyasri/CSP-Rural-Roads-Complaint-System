import React, { useState } from 'react';
import './Login.css';
import API_URL from './api';
import { useAuth } from './AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/student`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        login(data.token, data.user);
        setMessage(t('auth.loginSuccess'));
        navigate('/home');
      } else {
        setMessage(t('auth.loginFailed'));
      }
    } catch (err) {
      console.error(err);
      setMessage(t('auth.loginFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <h2>{t('auth.loginTitle')}</h2>
      {message && <p role="status">{message}</p>}
      <form onSubmit={handleSubmit}>
        <label>{t('auth.email')}</label>
        <input type="email" name="email" value={formData.email} onChange={handleChange} required /><br />

        <label>{t('auth.password')}</label>
        <input type="password" name="password" value={formData.password} onChange={handleChange} required /><br />

        <button type="submit" disabled={submitting}>{submitting ? t('complaints.submitting') : t('auth.loginButton')}</button>
      </form>
    </div>
  );
}

export default Login;
