import axios from "axios";
import { useNavigate } from "react-router-dom";

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  withCredentials: true,
});

// axios共通処理
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      alert("セッションの有効期限が切れています。再度ログインしてください。");
      window.location.href = "/pws/login";
    }
    return Promise.reject(error);
  }
);

export default apiClient;
