import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { apiRequest, ApiError } from '../client';
import '@testing-library/jest-dom';

// Mock fetch
global.fetch = vi.fn();

// Mock environment variable
vi.stubEnv('VITE_API_URL', 'http://localhost:8080');

describe('apiRequest with JWT', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  /**
   * Тест: API запрос с JWT токеном
   * AAA: Arrange - сохраняем токен, настраиваем мок, Act - делаем запрос, Assert - проверяем заголовок
   */
  it('should include JWT token in Authorization header', async () => {
    // Arrange
    const mockToken = 'test-jwt-token-123';
    sessionStorage.setItem('jwt', mockToken);

    const mockResponse = {
      ok: true,
      status: 200,
      json: async () => ({ data: 'test' }),
    };

    vi.mocked(fetch).mockResolvedValue(mockResponse as Response);

    // Act
    await apiRequest('/api/cars');

    // Assert
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/cars',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: mockToken,
          'Content-Type': 'application/json',
        }),
      })
    );
  });

  /**
   * Тест: API запрос без JWT токена
   * AAA: Arrange - нет токена, Act - запрос, Assert - нет Authorization header
   */
  it('should not include Authorization header when token is missing', async () => {
    // Arrange
    const mockResponse = {
      ok: true,
      status: 200,
      json: async () => ({ data: 'test' }),
    };

    vi.mocked(fetch).mockResolvedValue(mockResponse as Response);

    // Act
    await apiRequest('/api/cars');

    // Assert
    const callArgs = vi.mocked(fetch).mock.calls[0][1];
    expect(callArgs?.headers).not.toHaveProperty('Authorization');
  });

  /**
   * Тест: Ошибка 403 Forbidden (нет токена)
   * AAA: Arrange - мок 403, Act - запрос, Assert - выбрасывается ApiError
   */
  it('should throw ApiError on 403 Forbidden', async () => {
    // Arrange
    const mockResponse = {
      ok: false,
      status: 403,
      statusText: 'Forbidden',
      text: async () => 'Access denied',
    };

    vi.mocked(fetch).mockResolvedValue(mockResponse as Response);

    // Act & Assert
    await expect(apiRequest('/api/cars')).rejects.toThrow(ApiError);
    await expect(apiRequest('/api/cars')).rejects.toThrow('Access denied');
  });

  /**
   * Тест: Успешный запрос с данными
   * AAA: Arrange - мок успешного ответа, Act - запрос, Assert - возвращаются данные
   */
  it('should return data on successful request', async () => {
    // Arrange
    const mockData = [{ id: 1, brand: 'Toyota' }];
    const mockResponse = {
      ok: true,
      status: 200,
      json: async () => mockData,
    };

    vi.mocked(fetch).mockResolvedValue(mockResponse as Response);

    // Act
    const result = await apiRequest('/api/cars');

    // Assert
    expect(result).toEqual(mockData);
  });
});

