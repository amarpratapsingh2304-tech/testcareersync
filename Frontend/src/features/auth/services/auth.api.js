import axios from 'axios';
const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/auth`,
    withCredentials: true
});

export async function register({username, email, password}) {
    try {
        const response = await api.post('/register', {
            username,
            email,
            password
        });
        return response.data;
    } catch (error) {
        console.error('Error registering user:', error);
        throw error;
    }
}

export async function login({email, password}) {
    try {
        const response = await api.post('/login', {
            email,
            password
        });
        return response.data;
    } catch (error) {
        console.error('Error logging in user:', error);
        throw error;
    }
}

export async function logout() {
    try {
        const response = await api.get('/logout');
        return response.data;
    } catch (error) {
        console.error('Error logging out user:', error);
        throw error;
    }
}

export async function getCurrentUser() {
    try {
        const response = await api.get('/me');
        return response.data.user;
    } catch (error) {
        console.error('Error fetching current user:', error);
        throw error;
    }
}
