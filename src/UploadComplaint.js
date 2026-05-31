import React, { useState } from 'react';
import './UploadComplaint.css';

const UploadComplaint = () => {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
    image: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const complaintData = {
      name: formData.name,
      location: formData.location,
      description: formData.description,
      image: formData.image ? formData.image.name : null,
    };

    try {
      const res = await fetch('http://localhost:8080/complaint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(complaintData),
      });

      const data = await res.json();

      if (res.ok) {
        alert(
`Complaint Submitted Successfully

Complaint ID: ${data.complaintId}

Status: ${data.status}`
        );

        setFormData({
          name: '',
          location: '',
          description: '',
          image: null,
        });
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Error submitting complaint');
    }
  };

  return (
    <div className="upload-container">
      <form className="upload-form" onSubmit={handleSubmit}>

        <h2>Report a Road Issue</h2>

        <input
          type="text"
          name="name"
          placeholder="Your Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="location"
          placeholder="Road Location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Describe the issue"
          rows="5"
          value={formData.description}
          onChange={handleChange}
          required
        ></textarea>

        <input
          type="file"
          name="image"
          accept="image/*"
          onChange={handleChange}
        />

        <button type="submit">
          Submit Complaint
        </button>

      </form>
    </div>
  );
};

export default UploadComplaint;