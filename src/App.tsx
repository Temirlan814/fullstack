import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Layout } from './components/Layout';
import { Login } from './components/Login';
import { CarListPage } from './pages/CarListPage';
import { CarFormPage } from './pages/CarFormPage';
import { isAuthenticated as checkAuth } from './api/authService';

/**
 * Главный компонент приложения с conditional rendering
 * 
 * Логика:
 * - Если пользователь НЕ авторизован (нет JWT) → показываем Login
 * - Если авторизован → показываем CarList и другие защищенные страницы
 * 
 * Состояние isAuthenticated проверяется:
 * 1. При загрузке приложения (useEffect)
 * 2. После успешного логина (handleLoginSuccess)
 * 3. После logout
 */
function App() {
  // Состояние авторизации
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Проверяем авторизацию при загрузке приложения
  useEffect(() => {
    setIsAuthenticated(checkAuth());
  }, []);

  /**
   * Callback после успешного логина
   * Обновляет состояние isAuthenticated, чтобы показать CarList
   */
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  /**
   * Обработчик logout
   * Очищает sessionStorage и сбрасывает состояние авторизации
   */
  const handleLogout = () => {
    sessionStorage.removeItem('jwt');
    setIsAuthenticated(false);
  };

  // Conditional rendering: если не авторизован, показываем Login
  if (!isAuthenticated) {
    return (
      <>
        <Login onLoginSuccess={handleLoginSuccess} />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
              padding: '16px',
              borderRadius: '8px',
            },
            success: {
              iconTheme: {
                primary: '#27ae60',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#e74c3c',
                secondary: '#fff',
              },
            },
          }}
        />
      </>
    );
  }

  // Если авторизован, показываем защищенные страницы
  return (
    <Router>
      <Layout onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<CarListPage />} />
          <Route path="/cars/new" element={<CarFormPage />} />
          <Route path="/cars/edit/:id" element={<CarFormPage />} />
        </Routes>
      </Layout>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
          success: {
            iconTheme: {
              primary: '#27ae60',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#e74c3c',
              secondary: '#fff',
            },
          },
        }}
      />
    </Router>
  );
}

export default App;
