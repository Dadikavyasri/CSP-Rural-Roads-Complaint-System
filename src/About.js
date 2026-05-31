import React from "react";
import "./App.css";
import back from "./image/csp.jpg";

function About() {
  return (
    <div
      style={{
        backgroundImage: `url(${back})`,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        color: "white",
        padding: "40px",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.6)", // same black transparent look
          padding: "40px",
          borderRadius: "15px",
          maxWidth: "850px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)",
        }}
      >
        <h2 style={{ fontSize: "32px", fontWeight: "700", marginBottom: "20px" }}>
          About Rural Roads
        </h2>

        <p style={{ fontSize: "18px", lineHeight: "1.7", marginBottom: "15px" }}>
          The <strong>Rural Roads Initiative</strong> is dedicated to improving
          road connectivity in rural areas, ensuring that every village is well
          connected to essential services like schools, hospitals, and markets.
        </p>

        <p style={{ fontSize: "18px", lineHeight: "1.7", marginBottom: "15px" }}>
          Our mission is to bridge the gap between remote communities and urban
          centers by reporting, repairing, and maintaining rural roads through
          the active participation of citizens and local authorities.
        </p>

        <p style={{ fontSize: "18px", lineHeight: "1.7" }}>
          Together, we aim to create a smoother, safer, and stronger path for
          rural development — empowering communities for a <strong>better tomorrow.</strong>
        </p>
      </div>
    </div>
  );
}

export default About;
