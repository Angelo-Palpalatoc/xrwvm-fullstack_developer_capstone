import React from 'react';
import Login from './components/Login/Login';
import Register from './components/Register/Register';

export default function App() {
  const registration = /^\/register\/?$/.test(window.location.pathname);
  return (
    <>
      <nav className="navbar navbar-light bg-light px-4" aria-label="Main navigation">
        <a className="navbar-brand" href="/">Best Cars</a>
        <div>
          <a className="mr-3" href="/login/">Log in</a>
          <a href="/register/">Sign up</a>
        </div>
      </nav>
      {registration ? <Register /> : <Login />}
    </>
  );
}
