import React from 'react';
import { Outlet } from 'react-router';
import Navbar from './Navbar';

// Navbar on top, the current page below it.
const Layout = () => (
    <>
        <Navbar />
        <Outlet />
    </>
);

export default Layout;
