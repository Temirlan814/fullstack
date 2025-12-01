import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  token?: string;
}

/**
 * Отправляет POST запрос на /login endpoint
 * Обрабатывает ответ и извлекает JWT токен из заголовка Authorization
 * Сохраняет токен в sessionStorage
 */
export async function login(credentials: LoginCredentials): Promise<string> {
  try {
    // Используем /login, так как VITE_API_URL уже содержит /api
    // Если VITE_API_URL=http://localhost:8080/api, то получится http://localhost:8080/api/login
    const response = await axios.post(
      `${API_URL}/login`,
      {
        username: credentials.username,
        password: credentials.password,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    // Извлекаем токен из заголовка Authorization
    // Формат: "Bearer <token>" или просто "<token>"
    const authHeader = response.headers.authorization;
    
    if (!authHeader) {
      throw new Error('No authorization header in response');
    }

    // Если токен приходит с префиксом "Bearer ", убираем его
    // В книге токен приходит без префикса, но на всякий случай обрабатываем оба варианта
    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : authHeader;

    // Сохраняем токен в sessionStorage
    sessionStorage.setItem('jwt', token);

    return token;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error('Invalid username or password');
      }
      if (error.response?.status === 403) {
        throw new Error('Access forbidden');
      }
      throw new Error(error.response?.data?.message || 'Login failed');
    }
    throw error;
  }
}

/**
 * Получает сохраненный JWT токен из sessionStorage
 */
export function getToken(): string | null {
  return sessionStorage.getItem('jwt');
}

/**
 * Проверяет, авторизован ли пользователь (есть ли токен)
 */
export function isAuthenticated(): boolean {
  return getToken() !== null;
}

/**
 * Удаляет токен из sessionStorage (logout)
 */
export function logout(): void {
  sessionStorage.removeItem('jwt');
}

