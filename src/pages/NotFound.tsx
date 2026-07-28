import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="text-center space-y-6 py-20">
      <h1 className="font-display text-display-xl text-primary leading-none">404</h1>
      <p className="font-display text-display-sm text-white">LOST IN SPACE</p>
      <p className="text-on-surface-variant max-w-md mx-auto">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="inline-block px-8 py-4 bg-primary text-on-primary rounded-xl font-semibold hover:brightness-110 transition shadow-lg">
        Go to Home
      </Link>
    </div>
  );
};

export default NotFound;
