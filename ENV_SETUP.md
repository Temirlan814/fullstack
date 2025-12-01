# Настройка .env файла

## Создание .env файла

Создайте файл `frontend/.env` со следующим содержимым:

```env
VITE_API_URL=http://localhost:8080/api
```

**Важно**: URL должен содержать `/api`, так как endpoints в коде используют относительные пути:
- `carService.ts` использует `/cars` (не `/api/cars`)
- `authService.ts` использует `/login` (не `/api/login`)
- Поэтому `VITE_API_URL` должен быть `http://localhost:8080/api`

## Почему нужен .env файл

1. **Разные окружения**: dev, staging, production имеют разные URL
2. **Безопасность**: не коммитим production URL в код
3. **Гибкость**: легко переключаться между окружениями

## Использование в коде

Переменные с префиксом `VITE_` доступны в коде через:

```typescript
const API_URL = import.meta.env.VITE_API_URL;
```

## Важно

- Файл `.env` должен быть в папке `frontend/`
- Префикс `VITE_` обязателен для Vite
- Не коммитьте `.env` в git (добавьте в `.gitignore`)

