import React, { useState } from 'react';
import { submitAuth } from '../../auth';

export default function Register() {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function register(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try {
      await submitAuth('registration', fields);
      window.location.assign('/');
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  }

  return (
    <main className="container py-4">
      <h1>Sign up</h1>
      <form onSubmit={register} className="col-md-6 px-0">
        <label htmlFor="username">Username</label>
        <input className="form-control mb-3" id="username" name="username" autoComplete="username" required />
        <label htmlFor="firstName">First Name</label>
        <input className="form-control mb-3" id="firstName" name="firstName" autoComplete="given-name" required />
        <label htmlFor="lastName">Last Name</label>
        <input className="form-control mb-3" id="lastName" name="lastName" autoComplete="family-name" required />
        <label htmlFor="email">Email</label>
        <input className="form-control mb-3" id="email" name="email" type="email" autoComplete="email" required />
        <label htmlFor="password">Password</label>
        <input className="form-control mb-3" id="password" name="password" type="password" autoComplete="new-password" required />
        <button className="btn btn-primary" disabled={pending}>Register</button>
        {error && <p className="text-danger mt-3" role="alert">{error}</p>}
      </form>
    </main>
  );
}
