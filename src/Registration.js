import React, { useState } from 'react';
import "./Registration.css";

export default function Registration() {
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
      alert("Passwords do not match!");
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const text = await res.text();
      alert(text);

      if (res.ok) {
        setFormData({ name: "", email: "", password: "", confirm: "" });
      }
    } catch (err) {
      console.error(err);
      alert("Registration failed");
    }
  };

  return (
    <div className="form-container">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} required /><br />

        <label>Email</label>
        <input type="email" name="email" value={formData.email} onChange={handleChange} required /><br />

        <label>Password</label>
        <input type="password" name="password" value={formData.password} onChange={handleChange} required /><br />

        <label>Confirm Password</label>
        <input type="password" name="confirm" value={formData.confirm} onChange={handleChange} required /><br />

        <button type="submit">Register</button>
      </form>
    </div>
  );
}
