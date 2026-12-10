import React, { useState } from 'react';
import "./Registration.css";
import API_URL from './api';
import { useTranslation } from 'react-i18next';

export default function Registration() {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirm: ""
  });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirm) {
      setMessage(t('auth.passwordMismatch'));
      return;
    }

    setSubmitting(true);
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const text = await res.text();

      if (res.ok) {
        setMessage(t('auth.registrationSuccess'));
        setFormData({ name: "", email: "", password: "", confirm: "" });
      } else {
        setMessage(text.includes('User already exists')
          ? t('auth.userExists')
          : t('auth.registrationFailed'));
      }
    } catch (err) {
      console.error(err);
      setMessage(t('auth.registrationFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <h2>{t('auth.registrationTitle')}</h2>
      {message && <p role="status">{message}</p>}
      <form onSubmit={handleSubmit}>
        <label>{t('auth.name')}</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} required /><br />

        <label>{t('auth.email')}</label>
        <input type="email" name="email" value={formData.email} onChange={handleChange} required /><br />

        <label>{t('auth.password')}</label>
        <input type="password" name="password" value={formData.password} onChange={handleChange} required /><br />

        <label>{t('auth.confirmPassword')}</label>
        <input type="password" name="confirm" value={formData.confirm} onChange={handleChange} required /><br />

        <button type="submit" disabled={submitting}>{submitting ? t('complaints.submitting') : t('auth.registerButton')}</button>
      </form>
    </div>
  );
}
