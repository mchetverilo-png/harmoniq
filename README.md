# Harmoniq

Платформа, де люди публікують і читають статті. Гість може гортати стрічку, відкривати статті й профілі авторів. Після реєстрації можна писати свої статті й зберігати чужі в закладки.

**Яку проблему вирішує:** цікаві тексти губляться в соцмережах між фото й відео. Тут лише статті, їхні автори й закладки, щоб повернутись до прочитаного.

> Статус: у розробці. Посилання на сайт і документацію API додам після деплою.

## Команда і ролі

За технічним завданням проєкт розрахований на двох. Люди, з якими я мав працювати, не відповідають, тому я почав робити сам, щоб закрити проєкт. Усі ролі на мені:

| Роль | Хто |
|---|---|
| Архітектура, backend, база даних | Четверило Максим |
| Frontend | Четверило Максим |
| DevOps, тести, QA | Четверило Максим |
| Планування і трекінг задач | Четверило Максим |

## Як іде робота

- Кожна задача - це issue на дошці, окрема гілка `task/TASK-NN-назва` і pull request.
- Прямі пуші в `main` заблоковані.
- За умовами курсу PR має апрувити тіммейт. Я працюю сам, а GitHub не дає схвалити власний PR. Тому замість апруву зробив обов'язковими pull request і зелені перевірки CI, а перед мерджем сам переглядаю зміни й лишаю коментар з рев'ю.

## Стек

**Frontend:** React, TypeScript, Vite.
**Backend:** NestJS, PostgreSQL, TypeORM, Swagger.
**Інфраструктура:** GitHub Actions, Vercel.

Чому саме так - у [docs/TECH.md](docs/TECH.md). Що я вирішив там, де ТЗ неоднозначне, - у [docs/DECISIONS.md](docs/DECISIONS.md).

## Структура

```
frontend/   клієнт на React
backend/    REST API на NestJS
docs/       технології і рішення
```

## Запуск

Потрібні Node.js 24 і Docker, у ньому працює локальна база.

### Backend

```bash
cd backend
npm install
cp .env.example .env
docker compose up -d
```

У `.env` заповни:

```
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgres://postgres:postgres@localhost:5433/harmoniq
```

Потім створи таблиці, наповни їх тестовими даними й запускай:

```bash
npm run migration:run
npm run seed
npm run start:dev
```

`PORT` і `SESSION_TTL_DAYS` можна лишити порожніми, тоді буде порт 3000, а вхід діятиме 30 днів. Без `BLOB_READ_WRITE_TOKEN` фото зберігаються в папку `backend/uploads`, на розгорнутому сайті токен обов'язковий. Якщо чогось бракує, сервер не запуститься і напише, чого саме.

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs

Перевірки: `npm run lint`, `npm test`, `npm run build`. Тести створюють собі окрему базу `harmoniq_test`, твої дані вони не чіпають.

### Frontend

В іншому терміналі, поки працює backend:

```bash
cd frontend
npm install
npm run dev
```

Сайт відкриється на http://localhost:5173. Запити на `/api` він пересилає на `http://localhost:3000`. Якщо backend на іншій адресі, скопіюй `.env.example` у `.env` і впиши її у `VITE_API_URL`.

Перевірки ті самі: `npm run lint`, `npm test`, `npm run build`.
