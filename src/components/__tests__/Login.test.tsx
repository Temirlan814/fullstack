import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Login } from '../Login';
import * as authService from '../../api/authService';
import '@testing-library/jest-dom';

// Mock authService
vi.mock('../../api/authService');
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Login Component', () => {
  const mockOnLoginSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * Тест: Рендеринг формы логина
   * AAA: Arrange - рендерим компонент, Act - проверяем наличие элементов, Assert - убеждаемся что все на месте
   */
  it('should render login form with username and password fields', () => {
    // Arrange
    render(<Login onLoginSuccess={mockOnLoginSuccess} />);

    // Act & Assert
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  /**
   * Тест: Успешный логин
   * AAA: Arrange - настраиваем мок, Act - заполняем форму и отправляем, Assert - проверяем вызовы
   */
  it('should call login service and onLoginSuccess on successful login', async () => {
    // Arrange
    const mockToken = 'mock-jwt-token';
    vi.mocked(authService.login).mockResolvedValue(mockToken);
    const user = userEvent.setup();

    render(<Login onLoginSuccess={mockOnLoginSuccess} />);

    // Act
    await user.type(screen.getByLabelText(/username/i), 'user');
    await user.type(screen.getByLabelText(/password/i), 'password');
    await user.click(screen.getByRole('button', { name: /login/i }));

    // Assert
    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        username: 'user',
        password: 'password',
      });
      expect(mockOnLoginSuccess).toHaveBeenCalled();
    });
  });

  /**
   * Тест: Ошибка при логине
   * AAA: Arrange - настраиваем мок для ошибки, Act - отправляем форму, Assert - проверяем отображение ошибки
   */
  it('should display error message on login failure', async () => {
    // Arrange
    const errorMessage = 'Invalid username or password';
    vi.mocked(authService.login).mockRejectedValue(new Error(errorMessage));
    const user = userEvent.setup();

    render(<Login onLoginSuccess={mockOnLoginSuccess} />);

    // Act
    await user.type(screen.getByLabelText(/username/i), 'wrong');
    await user.type(screen.getByLabelText(/password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /login/i }));

    // Assert
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(mockOnLoginSuccess).not.toHaveBeenCalled();
    });
  });

  /**
   * Тест: Валидация пустых полей
   * AAA: Arrange - рендерим компонент, Act - пытаемся отправить пустую форму, Assert - проверяем ошибку
   */
  it('should show error when fields are empty', async () => {
    // Arrange
    const user = userEvent.setup();
    render(<Login onLoginSuccess={mockOnLoginSuccess} />);

    // Act
    await user.click(screen.getByRole('button', { name: /login/i }));

    // Assert
    await waitFor(() => {
      expect(screen.getByText(/please enter both username and password/i)).toBeInTheDocument();
      expect(authService.login).not.toHaveBeenCalled();
    });
  });

  /**
   * Тест: Очистка ошибки при изменении полей
   * AAA: Arrange - показываем ошибку, Act - изменяем поле, Assert - ошибка исчезла
   */
  it('should clear error when user types in fields', async () => {
    // Arrange
    const user = userEvent.setup();
    render(<Login onLoginSuccess={mockOnLoginSuccess} />);

    // Act - показываем ошибку
    await user.click(screen.getByRole('button', { name: /login/i }));
    await waitFor(() => {
      expect(screen.getByText(/please enter both username and password/i)).toBeInTheDocument();
    });

    // Act - изменяем поле
    await user.type(screen.getByLabelText(/username/i), 'user');

    // Assert - ошибка должна исчезнуть
    await waitFor(() => {
      expect(screen.queryByText(/please enter both username and password/i)).not.toBeInTheDocument();
    });
  });
});

