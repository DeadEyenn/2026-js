# Backend

Список задач привязан к пользователю. Данные живут в памяти процесса: после перезапуска сервера пользователи и задачи пропадают, после выхода и повторного входа — нет.

## Установка

* установка fnm: `curl -fsSL https://fnm.vercel.app/install | bash`
* после установки перезапустить терминал или выполнить `source ~/.bashrc` (или `~/.zshrc`)
* установка Node.js 20: `fnm install 20` и `fnm use 20`
* установка пакетов в каталоге репозитория: `npm install`

## Запуск

* `npm start` — сервер на http://localhost:5000
* `npm run dev` — то же с `--watch`

## Пользователи

* **POST** `/user/register` — регистрация
  * тело: `{ user: string, password: string }`
  * `201`: `{ id: string, user: string }`
  * `409`: `{ message: "User already exists" }`

* **POST** `/user/login` — вход
  * тело: `{ user: string, password: string }`
  * `201`: `{ id: string, user: string, token: string }`
  * `401`: `{ message: "Not authorized" }`

* **POST** `/user/logout` — выход
  * заголовок: `Authentication: Bearer: %token%`
  * тело: `{}`
  * `200`: `{ ok: true }`
  * `401`: `{ message: "Already logged out" }`

* **GET** `/user/current` — текущий пользователь
  * заголовок: `Authentication: Bearer: %token%`
  * `200`: `{ id: string, user: string }`
  * `401`: `{ message: "Not authorized" }`

## Задачи

Все запросы ниже требуют заголовок `Authentication: Bearer: %token%`. Без него или с чужим токеном — `401`. В ответе только задачи этого пользователя. Чужой `id` задачи даёт `404`.

* **GET** `/task` — список задач текущего пользователя
  * `200`: `[{ id, title, done, created_at }, ...]`

* **POST** `/task` — новая задача
  * тело: `{ title: string }`
  * `201`: `{ id, title, done: false, created_at }`

* **PUT** `/task/:id` — изменить задачу
  * тело: `{ title: string, done: boolean }`
  * `200`: `{ id, title, done, created_at }`

* **DELETE** `/task/:id` — удалить задачу
  * `200`: `{ ok: true }`
