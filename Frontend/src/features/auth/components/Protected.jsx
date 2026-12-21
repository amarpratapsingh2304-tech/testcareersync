import {useAuth} from '../useAuth.js';
import {Navigate} from 'react-router';
import React from 'react'

const Protected = ({children}) => {
    const {loading, user} = useAuth();

    if (loading) {
        return <div className="loading-container">Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    
    }

    return <>{children}</>;
};

export default Protected;