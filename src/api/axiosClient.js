import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'nhaminh_token';
export const USER_STORAGE_KEY = 'nhaminh_user';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5077/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const isAuthMe = error.config?.url?.includes('/auth/me');
    if (status === 401 || (status === 403 && isAuthMe)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('nhaminh:unauthorized'));
    }

    const problem = error.response?.data;
    const validationErrors = problem?.errors
      ? Object.values(problem.errors).flat().join(' ')
      : null;

    const detail = problem?.detail;
    const safeDetail = typeof detail === 'string' ? detail : detail ? JSON.stringify(detail) : null;
    error.friendlyMessage =
      safeDetail ||
      validationErrors ||
      problem?.title ||
      (error.code === 'ERR_NETWORK'
        ? 'Không thể kết nối đến máy chủ NhaMinh_API. Vui lòng kiểm tra backend đang chạy.'
        : 'Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.');

    return Promise.reject(error);
  }
);

export default axiosClient;
