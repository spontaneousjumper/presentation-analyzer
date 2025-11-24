# Presentation Analyzer Client

Интерфейс для анализа презентаций. Проект написан на React + TypeScript и собирается через Vite.

## Требования

- Node.js 20+ (для локальной сборки без контейнера)
- Yarn 4 (менеджер пакетов управляется через Corepack)
- Docker 24+ и Docker Compose v2 — для контейнеризации и локального запуска

## Локальная разработка (без Docker)

```bash
yarn install
yarn dev
```

По умолчанию Vite поднимает dev-сервер на `http://localhost:5173`.

## Переменные окружения

Используйте `.env` файлы или переменные окружения. Основная переменная:

- `VITE_API_BASE_URL` — базовый URL backend API. Пример: `http://localhost:8000`.

## Docker

### Сборка production-образа

```bash
docker build -t presentation-analyzer-client .
```

Контейнер запускает nginx и отдает статический бандл на порту `80`:

```bash
docker run -p 8080:80 presentation-analyzer-client
```

### Локальный запуск в контейнере (docker compose)

```bash
docker compose up --build
```

- Приложение доступно на `http://localhost:5173`.
- Исходники монтируются в контейнер, hot-reload работает как обычно.
- Вы можете переопределить `VITE_API_BASE_URL` в `.env` или через `docker compose --env-file`.

Остановка:

```bash
docker compose down
```

## Полезные команды

- `yarn build` — production-сборка.
- `yarn preview` — предпросмотр собранного приложения.
- `yarn lint` — проверка ESLint.
