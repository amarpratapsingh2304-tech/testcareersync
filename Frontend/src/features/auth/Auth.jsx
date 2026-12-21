import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from './useAuth.js';
import './Auth.scss';

// One page for both Login and Register.
// /login and /register both render this component; the toggle only swaps the form.
const Auth = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { user, handleLogin, handleRegister } = useAuth();

    const isRegister = pathname === '/register';

    const [form, setForm] = useState({ username: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Already signed in (or just signed in) -> go to the generate page
    if (user) return <Navigate to="/generate" replace />;

    const updateField = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const switchMode = (mode) => {
        if ((mode === 'register') === isRegister) return;
        setError('');
        navigate(mode === 'register' ? '/register' : '/login', { replace: true });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        setSubmitting(true);
        setError('');

        try {
            if (isRegister) {
                await handleRegister({
                    username: form.username,
                    email: form.email,
                    password: form.password
                });
            } else {
                await handleLogin({
                    email: form.email,
                    password: form.password
                });
            }
            // On success `user` is set, and the <Navigate> above takes over.
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Something went wrong. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-glow auth-glow-1" />
            <div className="auth-glow auth-glow-2" />

            <div className="auth-card">
                <button
                    type="button"
                    className="auth-logo"
                    onClick={() => navigate('/')}
                >
                    Interview Prep
                </button>

                {/* Login / Register toggle */}
                <div
                    className={`auth-toggle ${isRegister ? 'is-register' : ''}`}
                    role="tablist"
                >
                    <span className="auth-toggle-thumb" />
                    <button
                        type="button"
                        role="tab"
                        aria-selected={!isRegister}
                        className={!isRegister ? 'active' : ''}
                        onClick={() => switchMode('login')}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={isRegister}
                        className={isRegister ? 'active' : ''}
                        onClick={() => switchMode('register')}
                    >
                        Register
                    </button>
                </div>

                <div className="auth-heading">
                    <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
                    <p>
                        {isRegister
                            ? 'Start preparing for your next interview.'
                            : 'Sign in to continue to your reports.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    {/* Username only appears in register mode (animated open/close) */}
                    <div className={`auth-extra ${isRegister ? 'open' : ''}`}>
                        <div className="auth-extra-inner">
                            <div className="auth-field">
                                <label htmlFor="username">Username</label>
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    autoComplete="username"
                                    value={form.username}
                                    onChange={updateField}
                                    required={isRegister}
                                    disabled={submitting || !isRegister}
                                    tabIndex={isRegister ? 0 : -1}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="email">Email address</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={updateField}
                            required
                            disabled={submitting}
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            value={form.password}
                            onChange={updateField}
                            required
                            disabled={submitting}
                        />
                    </div>

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button className="auth-submit" type="submit" disabled={submitting}>
                        {submitting ? (
                            <>
                                <span className="auth-spinner" />
                                {isRegister ? 'Creating account...' : 'Signing in...'}
                            </>
                        ) : isRegister ? (
                            'Create account'
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>
            </div>
        </main>
    );
};

export default Auth;
