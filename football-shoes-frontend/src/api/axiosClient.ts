import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:3001', // Cổng Backend của bạn
  headers: { 'Content-Type': 'application/json' }
});

// Tự động đính kèm Token nếu có (để gọi các hàm cần @UseGuards)
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default axiosClient;