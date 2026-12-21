import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../features/auth/useAuth';   // adjust path if needed
import './Navbar.scss';

// Shared top bar.
// Logged in  -> Home, Generate Report, My Reports, Logout
// Logged out -> Home, Sign in
const Navbar = () => {
    const navigate = useNavigate();
    const { user, loading, handleLogout } = useAuth();
    const [open, setOpen] = useState(false);

    const closeMenu = () => setOpen(false);

    const onLogout = async () => {
        closeMenu();
        await handleLogout();
        navigate('/');
    };

    const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`;

    return (
        <header className="cs-nav">
            <div className="cs-nav-inner">
                <NavLink to="/" className="cs-logo" onClick={closeMenu}>
                    CareerSync
                </NavLink>

                <button
                    type="button"
                    className="cs-burger"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <X size={22} /> : <Menu size={22} />}
                </button>

                <nav className={`cs-links ${open ? 'open' : ''}`}>
                    <NavLink to="/" end className={linkClass} onClick={closeMenu}>
                        Home
                    </NavLink>

                    {/* While /me is loading, show no auth links so the wrong ones never flash */}
                    {!loading && user && (
                        <>
                            <NavLink to="/generate" className={linkClass} onClick={closeMenu}>
                                Generate Report
                            </NavLink>
                            <NavLink to="/interview/history" className={linkClass} onClick={closeMenu}>
                                My Reports
                            </NavLink>
                            <button type="button" className="nav-btn logout" onClick={onLogout}>
                                Logout
                            </button>
                        </>
                    )}

                    {!loading && !user && (
                        <button
                            type="button"
                            className="nav-btn signin"
                            onClick={() => { closeMenu(); navigate('/login'); }}
                        >
                            Sign in
                        </button>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
