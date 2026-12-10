import React from "react";
import "./About.css";
import back from "./image/csp.jpg";
import { useTranslation } from 'react-i18next';

function About() {
  const { t } = useTranslation();
  return (
    <div
      className="about-page"
      style={{
        backgroundImage: `url(${back})`,
      }}
    >
      <div className="about-copy">
        <h2>
          {t('pages.aboutTitle')}
        </h2>

        <p>
          {t('pages.aboutOne')}
        </p>

        <p>
          {t('pages.aboutTwo')}
        </p>

        <p>
          {t('pages.aboutThree')}
        </p>
      </div>
    </div>
  );
}

export default About;
