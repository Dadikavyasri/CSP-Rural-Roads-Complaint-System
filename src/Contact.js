import React from 'react';
import './Contact.css';
import { useTranslation } from 'react-i18next';

const Contact = () => {
  const { t } = useTranslation();
  return (
    <div className="contact-container">
      <div className="contact-form">
        <h1>{t('pages.contactTitle')}</h1>
        <form>
          <input type="text" placeholder={t('pages.contactName')} aria-label={t('pages.contactName')} required />
          <input type="email" placeholder={t('pages.contactEmail')} aria-label={t('pages.contactEmail')} required />
          <textarea rows="5" placeholder={t('pages.contactMessage')} aria-label={t('pages.contactMessage')} required></textarea>
          <button type="submit">{t('pages.sendMessage')}</button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
