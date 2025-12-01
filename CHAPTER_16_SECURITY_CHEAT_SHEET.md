# 📌 Chapter 16 Security - Cheat Sheet

## 🔐 Основные концепции безопасности

### 1. JWT (JSON Web Token)
- **Что это**: Токен для аутентификации, содержит информацию о пользователе
- **Где хранится**: `sessionStorage.setItem('jwt', token)`
- **Как передается**: В заголовке `Authorization: <token>`
- **Формат в книге**: Без префикса "Bearer " (просто токен)

### 2. Session Storage vs Local Storage
- **sessionStorage**: Удаляется при закрытии вкладки
- **localStorage**: Сохраняется до явного удаления
- **Почему sessionStorage**: Безопаснее - автоматическая очистка при закрытии браузера
- **Для "Remember Me"**: Используйте localStorage

### 3. Conditional Rendering
```tsx
isAuthenticated ? <CarList /> : <Login />
```
- Проверка: `sessionStorage.getItem('jwt') !== null`
- После логина: обновляем состояние `setIsAuthenticated(true)`

### 4. Secure API Requests
```typescript
// Получаем токен
const token = sessionStorage.getItem('jwt');

// Добавляем в заголовок
headers: {
  'Authorization': token
}
```
- **Обязательно передавать**: Backend требует токен для доступа
- **Без токена**: 403 Forbidden
- **С токеном**: Доступ к защищенным ресурсам

### 5. Login Flow
1. Пользователь вводит username/password
2. POST `/login` с credentials
3. Backend возвращает JWT в `response.headers.authorization`
4. Сохраняем: `sessionStorage.setItem('jwt', token)`
5. Обновляем состояние: `setIsAuthenticated(true)`

### 6. Logout Flow
1. Удаляем токен: `sessionStorage.removeItem('jwt')`
2. Сбрасываем состояние: `setIsAuthenticated(false)`
3. Показываем Login компонент

### 7. Обработка ошибок
- **401 Unauthorized**: Неверные credentials
- **403 Forbidden**: Нет токена или токен невалидный
- **CORS ошибки**: Проверить `exposedHeaders: ['Authorization']` в backend

### 8. Environment Variables
```env
VITE_API_URL=http://localhost:8080
```
- Использование: `import.meta.env.VITE_API_URL`
- **Почему не хардкодить**: Разные окружения (dev/prod), безопасность

### 9. CORS Configuration (Backend)
```java
.exposedHeaders("Authorization") // Важно для чтения заголовка
.allowedHeaders("*")
.allowedOrigins("http://localhost:5173")
```

### 10. Тестирование
- **Mock axios**: `vi.mock('axios')`
- **Mock sessionStorage**: `sessionStorage.setItem/getItem`
- **AAA подход**: Arrange → Act → Assert

---

## 🚨 Частые ошибки и решения

### 403 Forbidden
**Причина**: Нет токена в запросе
**Решение**: Проверить `client.ts` - добавляется ли `Authorization` header

### CORS при /login
**Причина**: Backend не разрешает читать `Authorization` header
**Решение**: Добавить `.exposedHeaders("Authorization")` в WebConfig

### "Cannot read properties of undefined (reading authorization)"
**Причина**: `response.headers` undefined
**Решение**: Проверить формат ответа backend, использовать `axios` вместо `fetch`

### Неправильный URL
**Причина**: `VITE_API_URL` не настроен
**Решение**: Создать `.env` файл с `VITE_API_URL=http://localhost:8080`

---

## 📁 Архитектура файлов

```
src/
├── components/
│   ├── Login.tsx          # Форма логина с MUI
│   └── Navigation.tsx     # Кнопка Logout
├── api/
│   ├── authService.ts     # login(), logout(), getToken()
│   ├── client.ts          # apiRequest() с JWT
│   └── carService.ts      # Использует client.ts
├── App.tsx                # Conditional rendering
└── .env                   # VITE_API_URL
```

---

## 🔑 Ключевые функции

```typescript
// Логин
await login({ username, password })

// Проверка авторизации
isAuthenticated() // true/false

// Получение токена
getToken() // string | null

// Logout
logout() // удаляет токен

// API запрос с токеном
apiRequest('/api/cars') // автоматически добавляет Authorization header
```

---

## ✅ Checklist реализации

- [x] Компонент Login с MUI
- [x] Состояние user { username, password }
- [x] Handler handleChange
- [x] Handler handleLogin
- [x] POST /login запрос
- [x] Обработка res.headers.authorization
- [x] Сохранение JWT в sessionStorage
- [x] Conditional rendering в App.tsx
- [x] JWT в заголовках API запросов
- [x] Logout функциональность
- [x] Backend /login endpoint
- [x] .env конфигурация
- [x] Тесты (Vitest + Testing Library)

