import React, { useEffect, useState } from 'react';
import './SubmittedComplaints.css';

function SubmittedComplaints() {

  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8080/complaints')
      .then((res) => res.json())
      .then((data) => setComplaints(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="submitted-container">
      <div className="submitted-overlay">

        <h2>Submitted Complaints</h2>

        <p>
          Review the status of complaints.
        </p>

        <div className="complaint-list">

          {complaints.map((complaint) => (

            <div
              className="complaint-card"
              key={complaint.id}
            >

              <h4>{complaint.location}</h4>

              <p>
                <strong>ID:</strong>
                {complaint.id}
              </p>

              <p>
                <strong>Name:</strong>
                {complaint.name}
              </p>

              <p>
                <strong>Status:</strong>

                <span
                  className={`status ${complaint.status.toLowerCase()}`}
                >
                  {complaint.status}
                </span>
              </p>

              <p>
                <strong>Date:</strong>
                {complaint.created_at}
              </p>

            </div>

          ))}

        </div>

      </div>
    </div>
  );
}

export default SubmittedComplaints;