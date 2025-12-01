import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { login, getToken, isAuthenticated, logout } from '../authService';
import '@testing-library/jest-dom';

// Mock axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios);

// Mock environment variable
// VITE_API_URL должен содержать /api, так как endpoints в carService.ts используют /cars, а не /api/cars
vi.stubEnv('VITE_API_URL', 'http://localhost:8080/api');

describe('authService', () => {
  beforeEach(() => {
    // Очищаем sessionStorage перед каждым тестом
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  /**
   * Тест: Успешный логин
   * AAA: Arrange - настраиваем мок ответа, Act - вызываем login, Assert - проверяем сохранение токена
   */
  it('should login and save token to sessionStorage', async () => {
    // Arrange
    const mockToken = 'test-jwt-token-123';
    const mockResponse = {
      headers: {
        authorization: mockToken,
      },
      data: {},
    };
    mockedAxios.post.mockResolvedValue(mockResponse);

    // Act
    const token = await login({ username: 'user', password: 'password' });

    // Assert
    expect(token).toBe(mockToken);
    expect(sessionStorage.getItem('jwt')).toBe(mockToken);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:8080/api/login',
      { username: 'user', password: 'password' },
      expect.objectContaining({
        headers: { 'Content-Type': 'application/json' },
      })
    );
  });

  /**
   * Тест: Логин с токеном в формате "Bearer <token>"
   * AAA: Arrange - токен с префиксом, Act - логин, Assert - префикс удален
   */
  it('should handle Bearer token format and remove prefix', async () => {
    // Arrange
    const mockToken = 'test-jwt-token-123';
    const mockResponse = {
      headers: {
        authorization: `Bearer ${mockToken}`,
      },
      data: {},
    };
    mockedAxios.post.mockResolvedValue(mockResponse);

    // Act
    const token = await login({ username: 'user', password: 'password' });

    // Assert
    expect(token).toBe(mockToken);
    expect(sessionStorage.getItem('jwt')).toBe(mockToken);
  });

  /**
   * Тест: Ошибка 401 (неверные credentials)
   * AAA: Arrange - мок ошибки 401, Act - логин, Assert - выбрасывается правильная ошибка
   */
  it('should throw error on 401 Unauthorized', async () => {
    // Arrange
    const mockError = {
      response: {
        status: 401,
        data: { message: 'Invalid credentials' },
      },
      isAxiosError: true,
    };
    mockedAxios.isAxiosError = vi.fn(() => true);
    mockedAxios.post.mockRejectedValue(mockError);

    // Act & Assert
    await expect(login({ username: 'wrong', password: 'wrong' })).rejects.toThrow(
      'Invalid username or password'
    );
    expect(sessionStorage.getItem('jwt')).toBeNull();
  });

  /**
   * Тест: Ошибка при отсутствии Authorization header
   * AAA: Arrange - ответ без заголовка, Act - логин, Assert - выбрасывается ошибка
   */
  it('should throw error when Authorization header is missing', async () => {
    // Arrange
    const mockResponse = {
      headers: {},
      data: {},
    };
    mockedAxios.post.mockResolvedValue(mockResponse);

    // Act & Assert
    await expect(login({ username: 'user', password: 'password' })).rejects.toThrow(
      'No authorization header in response'
    );
  });

  /**
   * Тест: getToken возвращает сохраненный токен
   * AAA: Arrange - сохраняем токен, Act - получаем токен, Assert - токен совпадает
   */
  it('should get token from sessionStorage', () => {
    // Arrange
    const testToken = 'test-token-123';
    sessionStorage.setItem('jwt', testToken);

    // Act
    const token = getToken();

    // Assert
    expect(token).toBe(testToken);
  });

  /**
   * Тест: isAuthenticated проверяет наличие токена
   * AAA: Arrange - с токеном и без, Act - проверяем, Assert - правильные значения
   */
  it('should check if user is authenticated', () => {
    // Arrange & Act & Assert - без токена
    expect(isAuthenticated()).toBe(false);

    // Arrange
    sessionStorage.setItem('jwt', 'token');

    // Act & Assert - с токеном
    expect(isAuthenticated()).toBe(true);
  });

  /**
   * Тест: logout удаляет токен
   * AAA: Arrange - сохраняем токен, Act - logout, Assert - токен удален
   */
  it('should remove token from sessionStorage on logout', () => {
    // Arrange
    sessionStorage.setItem('jwt', 'test-token');

    // Act
    logout();

    // Assert
    expect(sessionStorage.getItem('jwt')).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });
});

