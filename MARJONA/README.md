# MARJONA ❤️

Романтический сайт: вопрос → приветствие → Rizz Up → письмо → финальный сюрприз с добровольной анкетой.
Ответы приходят владельцу в Telegram через Cloudflare Worker.

```
MARJONA/
├── frontend/   index.html, style.css, script.js, assets/
├── backend/    worker.js, wrangler.toml
└── README.md
```

## Локальный просмотр
Просто откройте `frontend/index.html` в браузере (отправка ответов заработает после подключения Worker).

## Где редактировать
- Текст письма: `frontend/index.html`, блок `#letter-body` (отмечен комментарием).
- Фразы Rizz: `RIZZ` в `frontend/script.js`.
- Адрес backend: `CONFIG.API_URL` в `frontend/script.js`.

## Подключение Cloudflare (позже)
1. **Telegram-бот**: @BotFather → `/newbot` → получите токен. Напишите боту любое сообщение и узнайте свой `chat_id` (например, через @userinfobot).
2. **Worker** (из папки `backend`):
   ```powershell
   npx wrangler login
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   npx wrangler deploy
   ```
   Токены хранятся только как секреты Worker, во фронтенде их нет.
3. **Pages**: загрузите папку `frontend` (Cloudflare Dashboard → Workers & Pages → Create → Pages → Upload assets).
4. В `backend/wrangler.toml` укажите `ALLOWED_ORIGIN` = адрес вашего Pages-сайта и выполните `npx wrangler deploy` ещё раз.
5. В `frontend/script.js` укажите `CONFIG.API_URL` = `https://marjona-api.<ваш-поддомен>.workers.dev/api/submit` и перезагрузите Pages.

## Публикация на GitHub Pages
1. Создайте на GitHub **публичный** репозиторий `marjona` (бесплатный Pages не работает с приватными).
2. Загрузите проект:
   ```powershell
   git remote add origin https://github.com/ВАШ-ЛОГИН/marjona.git
   git push -u origin main
   ```
3. Репозиторий → Settings → Pages → Source: **GitHub Actions**. Workflow `.github/workflows/pages.yml` выложит папку `frontend`.
4. Сайт откроется на `https://ВАШ-ЛОГИН.github.io/marjona/`.
5. В Cloudflare у Worker `marjona-api` задайте переменную `ALLOWED_ORIGIN` = `https://ВАШ-ЛОГИН.github.io` (без `/marjona/` и без слеша в конце).

Секреты (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) хранятся только в Cloudflare и в репозиторий не попадают.

## Как получать ответы на телефоне
Ответы приходят сообщением от вашего бота в Telegram. Установите Telegram на телефон, войдите в тот же аккаунт, откройте своего бота и нажмите **Start** (без этого бот не сможет вам писать). Уведомления придут как обычные сообщения.

## Приватность
- Отправка только по кнопке и только с галочкой согласия.
- Собираются лишь ответы из формы; IP, устройство и т.п. не сохраняются.
- Worker проверяет origin, длину полей и отсекает ботов (honeypot).
