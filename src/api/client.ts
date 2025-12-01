const API_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Получает JWT токен из sessionStorage
 * Используется для добавления токена в заголовок Authorization всех API запросов
 */
function getAuthToken(): string | null {
  return sessionStorage.getItem('jwt');
}

/**
 * Универсальная функция для выполнения API запросов
 * Автоматически добавляет JWT токен в заголовок Authorization, если он есть
 * 
 * Почему обязательно передавать токен:
 * - Backend защищен Spring Security и требует JWT для доступа к /api/cars
 * - Без токена получим 403 Forbidden
 * - Токен доказывает, что пользователь авторизован
 * 
 * Почему header содержит сырой токен (без "Bearer "):
 * - В книге Spring Security настроен так, что ожидает просто токен
 * - Если backend ожидает "Bearer <token>", нужно добавить префикс
 * - Здесь используем формат как в книге: просто токен
 * 
 * Что произойдет, если не передать токен:
 * - Backend вернет 403 Forbidden
 * - Пользователь не сможет получить доступ к защищенным ресурсам
 */
export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  // Получаем JWT токен из sessionStorage
  const token = getAuthToken();
  
  // Формируем заголовки
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options?.headers,
  };
  
  // Добавляем Authorization header с JWT токеном, если он есть
  // В книге используется формат без "Bearer " префикса
  if (token) {
    headers['Authorization'] = token;
  }
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new ApiError(
        response.status,
        response.statusText,
        errorText || `Request failed with status ${response.status}`
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Network error or other fetch errors
    console.error('API Request failed:', error);
    throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

