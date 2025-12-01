import { useState } from 'react';
import {
  TextField,
  Button,
  Stack,
  Typography,
  Alert,
  Box,
  Paper,
} from '@mui/material';
import { login } from '../api/authService';
import toast from 'react-hot-toast';

interface LoginProps {
  onLoginSuccess: () => void;
}

/**
 * Компонент Login для аутентификации пользователя
 * 
 * Состояния:
 * - user: { username, password } - данные формы
 * - error: string | null - сообщение об ошибке
 * 
 * Handlers:
 * - handleChange: обновляет состояние при изменении полей формы
 * - handleLogin: отправляет POST /login и обрабатывает ответ
 */
export function Login({ onLoginSuccess }: LoginProps) {
  // Состояние для данных формы
  const [user, setUser] = useState({
    username: '',
    password: '',
  });

  // Состояние для ошибок
  const [error, setError] = useState<string | null>(null);

  /**
   * Обработчик изменения полей формы
   * Обновляет соответствующее поле в состоянии user
   */
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Очищаем ошибку при изменении полей
    if (error) {
      setError(null);
    }
  };

  /**
   * Обработчик отправки формы логина
   * 1. Отправляет POST /login с credentials
   * 2. Получает JWT из заголовка Authorization
   * 3. Сохраняет токен в sessionStorage
   * 4. Вызывает onLoginSuccess для обновления состояния в App
   */
  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    // Валидация
    if (!user.username.trim() || !user.password.trim()) {
      setError('Please enter both username and password');
      return;
    }

    try {
      // Отправляем POST /login
      await login({
        username: user.username,
        password: user.password,
      });

      // Успешный логин
      toast.success('Login successful!');
      
      // Вызываем callback для обновления состояния в App
      onLoginSuccess();
    } catch (err) {
      // Обработка ошибок
      const errorMessage =
        err instanceof Error ? err.message : 'Login failed. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          padding: 4,
          width: '100%',
          maxWidth: 400,
        }}
      >
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Car Management
        </Typography>
        <Typography variant="subtitle1" gutterBottom align="center" color="text.secondary" sx={{ mb: 3 }}>
          Please sign in
        </Typography>

        <form onSubmit={handleLogin}>
          <Stack spacing={3}>
            {/* Поле для username */}
            <TextField
              name="username"
              label="Username"
              type="text"
              value={user.username}
              onChange={handleChange}
              fullWidth
              required
              autoFocus
            />

            {/* Поле для password */}
            <TextField
              name="password"
              label="Password"
              type="password"
              value={user.password}
              onChange={handleChange}
              fullWidth
              required
            />

            {/* Отображение ошибок */}
            {error && (
              <Alert severity="error">{error}</Alert>
            )}

            {/* Кнопка Login */}
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              size="large"
            >
              Login
            </Button>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}

