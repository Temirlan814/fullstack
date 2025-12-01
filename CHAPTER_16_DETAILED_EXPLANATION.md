# 📚 Chapter 16 - Подробные объяснения

## 🔥 1. Компонент Login - Полная реализация

### Состояния компонента

```typescript
const [user, setUser] = useState({
  username: '',
  password: '',
});
const [error, setError] = useState<string | null>(null);
```

**Почему два отдельных состояния?**
- `user`: Данные формы (controlled inputs)
- `error`: Сообщения об ошибках (отдельно для лучшего UX)

### Handler handleChange

```typescript
const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = event.target;
  setUser((prev) => ({
    ...prev,
    [name]: value,
  }));
};
```

**Как работает:**
1. Извлекаем `name` (username/password) и `value` из input
2. Обновляем соответствующее поле в состоянии `user`
3. Используем функциональное обновление для безопасности

### Handler handleLogin

```typescript
const handleLogin = async (event: React.FormEvent) => {
  event.preventDefault();
  
  // Валидация
  if (!user.username.trim() || !user.password.trim()) {
    setError('Please enter both username and password');
    return;
  }

  try {
    await login({ username: user.username, password: user.password });
    toast.success('Login successful!');
    onLoginSuccess(); // Обновляем состояние в App
  } catch (err) {
    setError(err.message);
    toast.error(err.message);
  }
};
```

**Шаги:**
1. `preventDefault()` - предотвращаем перезагрузку страницы
2. Валидация полей
3. Вызов `authService.login()`
4. При успехе - callback для обновления App
5. При ошибке - показываем сообщение

---

## 🔥 2. Conditional Rendering - Логика

### Проверка авторизации

```typescript
const [isAuthenticated, setIsAuthenticated] = useState(false);

useEffect(() => {
  setIsAuthenticated(checkAuth()); // Проверяем при загрузке
}, []);
```

**Почему useEffect?**
- Проверяем токен при первой загрузке приложения
- Если токен есть (пользователь не закрыл вкладку) - остаемся авторизованными

### Условный рендеринг

```tsx
if (!isAuthenticated) {
  return <Login onLoginSuccess={handleLoginSuccess} />;
}

return (
  <Router>
    <Layout>
      <Routes>...</Routes>
    </Layout>
  </Router>
);
```

**Логика:**
- НЕ авторизован → показываем Login
- Авторизован → показываем защищенные страницы

---

## 🔥 3. Secure REST API запросы - Детали

### Получение JWT из sessionStorage

```typescript
function getAuthToken(): string | null {
  return sessionStorage.getItem('jwt');
}
```

**Почему функция, а не прямое обращение?**
- Централизованная логика
- Легко изменить источник токена (localStorage, cookie, etc.)

### Добавление заголовка Authorization

```typescript
const token = getAuthToken();
const headers: HeadersInit = {
  'Content-Type': 'application/json',
  ...options?.headers,
};

if (token) {
  headers['Authorization'] = token;
}
```

**Почему обязательно передавать токен:**
1. **Backend защищен Spring Security**
   - Все `/api/**` endpoints требуют аутентификации
   - Без токена → 403 Forbidden

2. **JWT доказывает авторизацию**
   - Токен содержит информацию о пользователе
   - Backend проверяет валидность токена

3. **Без токена нет доступа**
   - Пользователь не сможет получить список машин
   - Не сможет создавать/редактировать/удалять

**Почему header содержит сырой токен (без "Bearer "):**
- В книге Spring Security настроен так
- Backend ожидает: `Authorization: <token>`
- Если нужен формат "Bearer", добавьте: `headers['Authorization'] = `Bearer ${token}``

**Что произойдет, если не передать токен:**
```typescript
// Без токена
fetch('/api/cars') // → 403 Forbidden

// С токеном
fetch('/api/cars', {
  headers: { Authorization: token }
}) // → 200 OK с данными
```

---

## 🔥 4. Session Storage - Подробное объяснение

### Чем отличается от localStorage

| Характеристика | sessionStorage | localStorage |
|----------------|----------------|--------------|
| **Время жизни** | До закрытия вкладки | До явного удаления |
| **Область видимости** | Только текущая вкладка | Все вкладки домена |
| **Безопасность** | Выше (автоочистка) | Ниже (сохраняется) |
| **Использование** | Временные данные | Постоянные данные |

### Почему книга использует sessionStorage

1. **Безопасность**
   - Токен автоматически удаляется при закрытии браузера
   - Меньше риск утечки при краже устройства

2. **UX**
   - Пользователь должен логиниться каждый раз
   - Свежий токен = свежая авторизация

3. **Простота**
   - Не нужно управлять expiration
   - Не нужно очищать старые токены

### Почему токен удаляется после закрытия вкладки

```typescript
// При закрытии вкладки
sessionStorage.clear(); // Автоматически
```

**Механизм:**
- `sessionStorage` привязан к сессии браузера
- Сессия = время жизни вкладки
- Закрыли вкладку → сессия закончилась → данные удалены

### Как переключить на localStorage для "Remember Me"

```typescript
// В authService.ts
export function login(credentials: LoginCredentials): Promise<string> {
  // ... логика логина ...
  
  // Вместо sessionStorage
  // sessionStorage.setItem('jwt', token);
  
  // Используем localStorage
  localStorage.setItem('jwt', token);
}

export function getToken(): string | null {
  return localStorage.getItem('jwt'); // Вместо sessionStorage
}

export function logout(): void {
  localStorage.removeItem('jwt'); // Вместо sessionStorage
}
```

**Когда использовать localStorage:**
- Функция "Remember Me" включена
- Нужна авторизация между сессиями
- Пользователь явно согласился

---

## 🔥 5. Logout - Полная реализация

### Кнопка Logout в Navigation

```tsx
<button onClick={handleLogout} className="logout-button">
  Logout
</button>
```

### Handler logout

```typescript
const handleLogout = () => {
  // 1. Очищаем sessionStorage
  sessionStorage.removeItem('jwt');
  
  // 2. Сбрасываем состояние в App
  setIsAuthenticated(false);
  
  // 3. App автоматически покажет Login (conditional rendering)
};
```

**Шаги:**
1. Удаляем токен из хранилища
2. Обновляем состояние `isAuthenticated = false`
3. App переключается на Login компонент

**Почему два шага:**
- Удаление токена → нет доступа к API
- Сброс состояния → UI обновляется

---

## 🔥 6. Ошибки и их решение

### 403 Forbidden (нет токена)

**Симптомы:**
```
GET /api/cars → 403 Forbidden
```

**Причина:**
- Backend не получил токен в заголовке `Authorization`
- Или токен невалидный/истекший

**Решение:**
```typescript
// Проверить client.ts
const token = getAuthToken();
if (token) {
  headers['Authorization'] = token; // Убедиться, что добавляется
}
```

### CORS при запросе /login

**Симптомы:**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Причина:**
- Backend не разрешает читать заголовок `Authorization`
- Нет `exposedHeaders: ['Authorization']`

**Решение:**
```java
// В WebConfig.java
registry.addMapping("/login")
    .exposedHeaders("Authorization") // ← Добавить это!
    .allowedHeaders("*");
```

### Неправильный URL VITE_API_URL

**Симптомы:**
```
Network error: Failed to fetch
```

**Причина:**
- `.env` файл не создан
- Или неправильный URL

**Решение:**
```env
# Создать frontend/.env
VITE_API_URL=http://localhost:8080
```

### "Cannot read properties of undefined (reading authorization)"

**Симптомы:**
```
TypeError: Cannot read properties of undefined (reading 'authorization')
```

**Причина:**
- `response.headers` undefined
- Используется `fetch` вместо `axios`

**Решение:**
```typescript
// Использовать axios (как в authService.ts)
const response = await axios.post('/login', credentials);
const token = response.headers.authorization; // Работает с axios
```

---

## 🔥 7. Архитектура папок

```
frontend/src/
├── components/
│   ├── Login.tsx              # Форма логина
│   ├── Navigation.tsx         # Навигация + Logout
│   ├── Layout.tsx            # Обертка с Navigation
│   └── ...
├── api/
│   ├── authService.ts         # login(), logout(), getToken()
│   ├── client.ts              # apiRequest() с JWT
│   └── carService.ts          # Использует client.ts
├── pages/
│   ├── CarListPage.tsx        # Защищенная страница
│   └── ...
├── App.tsx                    # Conditional rendering
└── main.tsx                   # Entry point

backend/src/main/java/.../
├── controller/
│   ├── LoginController.java   # POST /login
│   └── CarController.java     # Защищенные endpoints
└── config/
    └── WebConfig.java         # CORS настройки
```

---

## 🔥 8. .env файл - Детали

### Создание файла

```env
# frontend/.env
VITE_API_URL=http://localhost:8080
```

### Использование в коде

```typescript
// В client.ts и authService.ts
const API_URL = import.meta.env.VITE_API_URL;
```

**Почему `VITE_` префикс?**
- Vite требует префикс для переменных окружения
- Только переменные с `VITE_` доступны в клиентском коде

### Почему нельзя хардкодить URL

**Проблемы хардкода:**
```typescript
// ❌ Плохо
const API_URL = 'http://localhost:8080';
```

1. **Разные окружения**
   - Dev: `http://localhost:8080`
   - Staging: `https://api-staging.example.com`
   - Production: `https://api.example.com`

2. **Безопасность**
   - Production URL не должен быть в коде
   - Легко случайно закоммитить

3. **Гибкость**
   - Меняем только `.env`, не трогаем код
   - Разные разработчики могут использовать разные URL

**Правильный подход:**
```typescript
// ✅ Хорошо
const API_URL = import.meta.env.VITE_API_URL;
```

---

## 🔥 9. Тестирование - AAA подход

### Структура теста

```typescript
it('should login successfully', async () => {
  // Arrange - Подготовка данных
  const mockToken = 'test-token';
  vi.mocked(authService.login).mockResolvedValue(mockToken);
  
  // Act - Выполнение действия
  await user.type(screen.getByLabelText(/username/i), 'user');
  await user.click(screen.getByRole('button', { name: /login/i }));
  
  // Assert - Проверка результата
  expect(authService.login).toHaveBeenCalledWith({
    username: 'user',
    password: 'password',
  });
});
```

### Типы тестов

1. **Unit тесты** (`authService.test.ts`)
   - Тестируем отдельные функции
   - Mock внешние зависимости (axios)

2. **Component тесты** (`Login.test.ts`)
   - Тестируем UI компоненты
   - Проверяем взаимодействие пользователя

3. **Integration тесты** (`client.test.ts`)
   - Тестируем взаимодействие компонентов
   - Проверяем полный flow

---

## 🔥 10. Итоговая шпаргалка

См. `CHAPTER_16_SECURITY_CHEAT_SHEET.md`

---

## 📝 Дополнительные заметки

### Backend Security (для полной реализации)

Для production нужно добавить:

1. **Spring Security**
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
```

2. **JWT библиотека**
```xml
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
</dependency>
```

3. **SecurityConfig**
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    // Настройка JWT фильтров
    // Защита endpoints
}
```

### Best Practices

1. **Токены должны быть короткоживущими**
   - 15-30 минут для access token
   - Refresh token для обновления

2. **HTTPS в production**
   - Токены передаются по сети
   - HTTPS защищает от перехвата

3. **Валидация токенов на backend**
   - Проверка подписи
   - Проверка expiration
   - Проверка blacklist (для logout)

4. **Обработка истекших токенов**
   - Автоматический refresh
   - Редирект на login при 401

