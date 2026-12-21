import { createBrowserRouter, Navigate } from "react-router";

import Auth from "./features/auth/Auth";
import Protected from "./features/auth/components/Protected";
import Layout from "./components/Layout";

import Landing from "./features/Interview/pages/Landing";
import Home from "./features/Interview/pages/Home";
import History from "./features/Interview/pages/History";
import Interview from "./features/Interview/pages/Interview";

export const router = createBrowserRouter([
    // Full-screen auth page, no navbar
    { path: "/login", element: <Auth /> },
    { path: "/register", element: <Auth /> },

    // Everything below shows the navbar
    {
        element: <Layout />,
        children: [
            { path: "/", element: <Landing /> },
            { path: "/generate", element: <Protected><Home /></Protected> },
            { path: "/interview/history", element: <Protected><History /></Protected> },
            { path: "/interview/:InterviewId", element: <Protected><Interview /></Protected> }
        ]
    },

    // Any unknown URL goes to the landing page
    { path: "*", element: <Navigate to="/" replace /> }
]);
