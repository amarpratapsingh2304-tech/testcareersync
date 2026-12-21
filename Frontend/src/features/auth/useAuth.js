import { useContext, useEffect } from 'react';
import { AuthContext } from './auth.context.jsx'; 
import { login, register, logout, getCurrentUser } from './services/auth.api.js'; 

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const { user, setUser, loading, setLoading } = context;

  // 1. The Initial Auth Check (Moved from Context)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (error) {
        // 401 error means no valid cookie. User stays null.
        console.log("No active session found.");
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, [setUser, setLoading]); // Dependencies included to satisfy React linter

  // 2. Login Logic
  const handleLogin = async ({ email, password }) => {
    try {
      setLoading(true);
      const userData = await login({ email, password });
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 3. Register Logic
  const handleRegister = async ({ username, email, password }) => {
    try {
      setLoading(true);
      const userData = await register({ username, email, password });
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 4. Logout Logic
const handleLogout = async () => {
  try {
    setLoading(true);
    await logout();
  } catch (error) {
    console.error('Logout failed:', error);
  } finally {
    setUser(null);      // always clear locally, even if the request failed
    setLoading(false);
  }
};

  return { 
    user, 
    handleLogin, 
    handleRegister, 
    handleLogout, 
    loading 
  };
};
