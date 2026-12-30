import React, { useState } from 'react';
import { submitAuth } from '../../auth';

export default function Login() {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function signIn(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setPending(true);
    try {
      await submitAuth('login', fields);
      window.location.assign('/');
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  }

  return (
    <main className="container py-4">
      <h1>Log in</h1>
      <form className="col-md-6 px-0" onSubmit={signIn}>
        <label htmlFor="username">Username</label>
        <input className="form-control mb-3" id="username" name="username" autoComplete="username" required />
        <label htmlFor="password">Password</label>
        <input className="form-control mb-3" id="password" name="password" type="password" autoComplete="current-password" required />
        <button className="btn btn-primary" disabled={pending}>Log in</button>
        {error && <p className="text-danger mt-3" role="alert">{error}</p>}
      </form>
    </main>
  );
}
