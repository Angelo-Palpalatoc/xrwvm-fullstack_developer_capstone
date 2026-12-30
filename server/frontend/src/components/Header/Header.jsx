import React, { useEffect, useState } from 'react';
import { getSession, submitAuth } from '../../auth';

export default function Header() {
  const [username, setUsername] = useState(sessionStorage.getItem('username') || '');
  const [error, setError] = useState('');

  useEffect(() => {
    getSession().then(({ userName }) => setUsername(userName)).catch(() => {
      setError('Could not check your sign-in session.');
    });
  }, []);

  async function signOut() {
    try {
      await submitAuth('logout');
      window.location.assign('/dealers');
    } catch (failure) {
      setError(failure.message);
    }
  }

  return (
    <header>
      <nav className="navbar navbar-light bg-light px-4" aria-label="Main navigation">
        <a className="navbar-brand" href="/">Best Cars</a>
        <div className="nav mr-auto">
          <a className="nav-link" href="/dealers">Dealers</a>
          <a className="nav-link" href="/about">About Us</a>
          <a className="nav-link" href="/contact">Contact Us</a>
        </div>
        {username ? (
          <div>{username}<button className="btn btn-outline-secondary ml-2" onClick={signOut}>Log out</button></div>
        ) : (
          <div className="nav">
            <a className="nav-link" href="/login/">Log in</a>
            <a className="nav-link" href="/register/">Sign up</a>
          </div>
        )}
      </nav>
      {error && <p className="text-danger px-4" role="alert">{error}</p>}
    </header>
  );
}
