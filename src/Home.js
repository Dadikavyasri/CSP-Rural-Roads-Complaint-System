import React from 'react';
import './Home.css'; 
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home-banner">
      <h1 className="h1">Bridging Rural Roads for a Better Tomorrow</h1>
      <p className="p">
        Join our community service project to improve rural road infrastructure and connect communities
      </p>
      <div>
        <button className="btn btn-success "><Link to="/UploadComplaint" className="btn btn-success">Report Road Issues</Link></button>
        <button className="btn btn-success"><Link to="/TrackComplaint" className="btn btn-success">Track Your Complaint</Link></button>
      </div>
    </div>
  );
}

export default Home;
