import React, { useState } from 'react';
import './TrackComplaint.css';

function TrackComplaint() {
  const [complaintId, setComplaintId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async () => {
    if (!complaintId) {
      setError("Please enter Complaint ID");
      return;
    }
    try {
      const res = await fetch(`http://localhost:8080/complaint/${complaintId}`);
      const data = await res.json();

      if (res.ok) {
        setComplaint(data);
        setError('');
      } else {
        setComplaint(null);
        setError(data.message || "Complaint not found");
      }
    } catch (err) {
      setError("Error fetching complaint");
      setComplaint(null);
    }
  };

  return (
    <div className="track-container">
      <div className="track-overlay">
        <div className="track-card">
          <h2>Track Your Complaint</h2>
          <p>Enter your Complaint ID to check the status.</p>

          <input
            type="text"
            placeholder="Enter Complaint ID"
            className="track-input"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
          />
          <button className="track-btn" onClick={handleTrack}>
            Check Status
          </button>

          {error && <p style={{ color: 'red' }}>{error}</p>}

          {complaint && (
            <div className="complaint-details">
              <h3>Complaint Details</h3>
              <p><strong>ID:</strong> {complaint.id}</p>
              <p><strong>Name:</strong> {complaint.name}</p>
              <p><strong>Location:</strong> {complaint.location}</p>
              <p><strong>Description:</strong> {complaint.description}</p>
              <p><strong>Date:</strong> {complaint.created_at}</p>
              <p><strong>Status:</strong> {complaint.status}</p>
              {complaint.image && (
                <img
                  src={`http://localhost:8080/uploads/${complaint.image}`}
                  alt="Complaint"
                  style={{ width: "200px", marginTop: "10px" }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrackComplaint;
