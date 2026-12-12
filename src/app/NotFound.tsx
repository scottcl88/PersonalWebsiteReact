import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="page">
      <div className="container">
        <span className="eyebrow">404</span>
        <h1>Page not found</h1>
        <p className="lead">That page does not exist or has moved. Try one of these instead.</p>
        <div className="hero-ctas">
          <Link className="btn btn-primary" to="/">Home</Link>
          <Link className="btn btn-outline" to="/portfolio">Work</Link>
          <Link className="btn btn-ghost" to="/contact">Contact</Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
