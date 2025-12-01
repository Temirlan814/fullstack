import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

interface NavigationProps {
  onLogout?: () => void;
}

/**
 * Компонент навигации с кнопкой Logout
 * 
 * Logout функциональность:
 * - Очищает sessionStorage (удаляет JWT токен)
 * - Сбрасывает состояние isAuthenticated в App
 * - Перенаправляет пользователя на страницу логина
 */
export function Navigation({ onLogout }: NavigationProps) {
  const location = useLocation();

  const handleLogout = () => {
    // Очищаем sessionStorage
    sessionStorage.removeItem('jwt');
    
    // Вызываем callback из App для обновления состояния
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <nav className="navigation">
      <div className="container">
        <div className="nav-content">
          <Link to="/" className="nav-brand">
            🚗 Car Management
          </Link>
          <div className="nav-links">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Cars List
            </Link>
            <Link 
              to="/cars/new" 
              className={`nav-link ${location.pathname === '/cars/new' ? 'active' : ''}`}
            >
              Add Car
            </Link>
            <button 
              onClick={handleLogout}
              className="nav-link logout-button"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'inherit',
                fontSize: 'inherit',
                fontFamily: 'inherit',
                padding: '0.5rem 1rem',
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

