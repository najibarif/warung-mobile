import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Auto-switch: Lokal saat testing (npx expo start), Domcloud saat jadi APK
const BASE_URL = __DEV__ 
    ? 'http://localhost:8000/api' 
    : 'https://backend-eight-blond-89.vercel.app/api';

export const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000, // 10 detik batas waktu
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

// Request interceptor to attach token
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);
