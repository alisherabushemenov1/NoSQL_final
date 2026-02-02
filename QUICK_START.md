# 🚀 Quick Start Guide

## Быстрый запуск за 5 минут

### Шаг 1: Установите MongoDB

**Вариант A - MongoDB Atlas (Рекомендуется, проще всего):**
1. Зайдите на https://www.mongodb.com/cloud/atlas
2. Создайте бесплатный аккаунт
3. Создайте бесплатный кластер
4. Скопируйте строку подключения

**Вариант B - Локальная установка:**
- Windows: Скачайте с https://www.mongodb.com/try/download/community
- macOS: `brew install mongodb-community@7.0`
- Linux: См. MONGODB_SETUP.md

### Шаг 2: Настройте Backend

```bash
cd backend
npm install
```

Создайте файл `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/online_course_platform
# Или для Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/online_course_platform
JWT_SECRET=my_secret_key_12345
NODE_ENV=development
```

Запустите backend:
```bash
npm run dev
```

Вы должны увидеть:
```
Server running on port 5000
MongoDB Connected: localhost
Database indexes created successfully
```

### Шаг 3: Настройте Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend запустится на http://localhost:3000

### Шаг 4: Используйте приложение

1. Откройте http://localhost:3000
2. Нажмите "Login"
3. Зарегистрируйте нового пользователя
4. Начните создавать курсы (как инструктор) или записываться на них (как студент)

## Тестовые данные

### Создайте тестового инструктора:
- Email: instructor@test.com
- Password: password123
- Role: Instructor

### Создайте тестового студента:
- Email: student@test.com
- Password: password123
- Role: Student

## Проверка работы

### Backend работает если:
- ✅ В консоли: "MongoDB Connected"
- ✅ http://localhost:5000/api/health возвращает {"success": true}

### Frontend работает если:
- ✅ Страница загружается на http://localhost:3000
- ✅ Вы видите навигацию и список курсов

## Структура проекта

```
online-course-platform/
├── backend/              # Node.js + Express API
│   ├── config/          # Database configuration
│   ├── controllers/     # Business logic
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & error handling
│   └── server.js        # Entry point
├── frontend/            # React application
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # 6 pages
│   │   ├── context/     # Auth state
│   │   └── services/    # API calls
│   └── index.html
├── docs/                # Documentation
├── README.md            # Full documentation
└── MONGODB_SETUP.md     # MongoDB guide
```

## Основные возможности

### Для студентов:
- 📚 Просмотр курсов
- 🎓 Запись на курсы
- 📊 Отслеживание прогресса
- ⭐ Оценка курсов

### Для инструкторов:
- ➕ Создание курсов
- 📝 Управление уроками
- 📈 Аналитика
- 💰 Отслеживание доходов

### Для администраторов:
- 👥 Управление пользователями
- 📊 Статистика платформы
- 🔧 Полный доступ

## API Endpoints (19 total)

### Authentication (3):
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

### Courses (7):
- GET /api/courses
- GET /api/courses/:id
- POST /api/courses
- PUT /api/courses/:id
- DELETE /api/courses/:id
- GET /api/courses/stats/overview
- GET /api/courses/stats/instructor/:id

### Enrollments (5):
- POST /api/enrollments
- GET /api/enrollments/my-courses
- PUT /api/enrollments/:id/progress
- PUT /api/enrollments/:id/rating
- DELETE /api/enrollments/:id

### Lessons (5):
- GET /api/lessons/course/:courseId
- GET /api/lessons/:id
- POST /api/lessons
- PUT /api/lessons/:id
- DELETE /api/lessons/:id

### Users (4):
- GET /api/users
- GET /api/users/:id
- PUT /api/users/:id
- DELETE /api/users/:id

## База данных MongoDB

### 4 коллекции:
1. **users** - Пользователи (студенты, инструкторы)
2. **courses** - Курсы
3. **lessons** - Уроки
4. **enrollments** - Записи на курсы

### 6 индексов:
- email (unique)
- title + category
- instructor + status
- user + course (unique)
- course + status
- course + order

### Продвинутые возможности:
- ✅ Встроенные документы (profile, metadata)
- ✅ Ссылки между коллекциями
- ✅ Агрегации ($match, $group, $lookup)
- ✅ Операторы обновления ($set, $push, $pull, $inc)

## Решение проблем

### Backend не запускается:
```bash
# Проверьте MongoDB
mongosh
# или для Atlas проверьте строку подключения
```

### Frontend не подключается к API:
- Проверьте, что backend работает на порту 5000
- Проверьте vite.config.js proxy настройки

### "Cannot find module":
```bash
npm install
```

### Ошибки базы данных:
- Проверьте .env файл
- Убедитесь что MongoDB запущен
- Проверьте строку подключения

## Полезные команды

### Backend:
```bash
npm run dev     # Development mode
npm start       # Production mode
```

### Frontend:
```bash
npm run dev     # Development
npm run build   # Production build
```

### MongoDB:
```bash
mongosh                          # Connect to MongoDB
use online_course_platform       # Switch database
show collections                 # Show collections
db.users.find()                  # View users
```

## Документация

- 📖 **README.md** - Полная документация проекта
- 🗄️ **MONGODB_SETUP.md** - Подробная инструкция по MongoDB
- 📊 **docs/PROJECT_REPORT.md** - Отчёт о проекте
- 🔌 **docs/API_ENDPOINTS.md** - Документация API

## Поддержка

При возникновении проблем:
1. Проверьте логи в консоли backend
2. Проверьте логи в консоли frontend
3. Убедитесь что MongoDB запущен
4. Проверьте .env файл

## Успехов! 🎉

Теперь у вас есть полноценная платформа онлайн-обучения с:
- 6 страницами frontend
- 19 API endpoints
- MongoDB с продвинутыми возможностями
- Аутентификацией и авторизацией
- Готовая к демонстрации и защите!
