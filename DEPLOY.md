# Публикация на GitHub Pages

Репозиторий: https://github.com/Santa-Clauss/HOTEL-API
Итоговая ссылка: https://santa-clauss.github.io/HOTEL-API/#/

## Почему нужен прокси

- Локально приложение обращается к `http://server.vippo.ru` — это работает.
- GitHub Pages отдаёт страницу по **https**. Браузер запрещает обращаться к **http**-API со страницы https (смешанное содержимое).
- `https://server.vippo.ru` тоже не подходит: сертификат выдан на `vippo.ru`, браузер его отвергает.

Поэтому между сайтом и API ставится бесплатный Cloudflare Worker — он принимает https-запросы и пересылает их на http-сервер.

## Шаг 1. Cloudflare Worker (один раз)

1. Зайди на https://dash.cloudflare.com → зарегистрируйся (бесплатно, карта не нужна).
2. **Workers & Pages → Create → Create Worker**, назови например `hotel-api`, нажми **Deploy**.
3. Нажми **Edit code**, удали всё и вставь содержимое файла `cloudflare-worker.js` из этого репозитория. **Deploy**.
4. Скопируй адрес воркера вида `https://hotel-api.<твой-логин>.workers.dev`.
5. В файле `.env.github` замени строку:

```
VITE_API_HOST=https://YOUR_WORKER_SUBDOMAIN.workers.dev
```

на свой адрес воркера (без суффикса `/api` — `/api` добавляется в `api.js`).

## Шаг 2. Сборка

В папке проекта:

```powershell
npm install
npm run build:gh
```

В папке `dist` должны появиться `index.html`, `assets/`, `.nojekyll`.

## Шаг 3. Загрузка на GitHub

Так как `dist` находится в `.gitignore`, добавляем его принудительно:

```powershell
git init
git add .
git add -f dist
git commit -m "Deploy hotel app to GitHub Pages"
git branch -M main
git remote add origin https://github.com/Santa-Clauss/HOTEL-API.git
git push -u origin main
```

Если репозиторий уже инициализирован — пропусти `git init` и `git remote add`, просто:

```powershell
git add .
git add -f dist
git commit -m "Deploy hotel app to GitHub Pages"
git push
```

⚠️ При пуше GitHub спросит не пароль, а **Personal Access Token**:
GitHub → аватар → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token → галочка `repo` → скопировать и вставить вместо пароля.

## Шаг 4. Включить Pages

В репозитории: **Settings → Pages → Build and deployment**:
- Source: **Deploy from a branch**
- Branch: **main**, folder: **/(root)** → Save

Через 1–2 минуты сайт будет доступен по адресу:

**https://santa-clauss.github.io/HOTEL-API/#/**

Войди как `admin / admin`, дальше — `/#/manage`.

## Обновление сайта после изменений в коде

```powershell
npm run build:gh
git add .
git add -f dist
git commit -m "Update site"
git push
```

GitHub сам переопубликует Pages.

## Проверка, если не работает

1. Открой консоль браузера (F12) на сайте — там будет видно, куда именно идут запросы и какая ошибка.
2. Убедись, что в `.env.github` указан адрес воркера, а не заглушка `YOUR_WORKER_SUBDOMAIN`.
3. Проверь воркер отдельно: открой `https://<твой-воркер>/api/category` — должен вернуться JSON с категориями.
