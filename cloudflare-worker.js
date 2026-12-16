/**
 * Бесплатный HTTPS-прокси для HOTEL API.
 *
 * Зачем: у https://server.vippo.ru сертификат выдан на vippo.ru,
 * поэтому браузер блокирует запросы. По http сервер работает,
 * но GitHub Pages — https, и браузер блокирует смешанное содержимое.
 * Этот воркер принимает https-запросы с сайта и пересылает их
 * на http://server.vippo.ru, добавляя заголовки CORS.
 *
 * Как установить:
 * 1. Зарегистрироваться на https://dash.cloudflare.com (бесплатно)
 * 2. Workers & Pages → Create → Create Worker → Deploy
 * 3. Заменить код воркера на этот файл → Deploy
 * 4. Скопировать адрес вида https://hotel-api.<твой-аккаунт>.workers.dev
 *    в файл .env.github (переменная VITE_API_HOST)
 */

const ORIGIN = 'http://server.vippo.ru'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization,Accept',
  'Access-Control-Max-Age': '86400'
}

export default {
  async fetch(request) {
    // Предварительный запрос браузера — отвечаем сразу
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS })
    }

    const url = new URL(request.url)
    const target = ORIGIN + url.pathname + url.search

    const headers = new Headers(request.headers)
    headers.delete('host')
    headers.delete('origin')
    headers.delete('referer')

    try {
      const response = await fetch(target, {
        method: request.method,
        headers,
        body: request.method === 'GET' || request.method === 'HEAD'
          ? undefined
          : request.body,
        redirect: 'manual'
      })

      const out = new Headers(response.headers)
      for (const [key, value] of Object.entries(CORS)) out.set(key, value)
      // Эти заголовки могут conflictовать после пересылки тела
      out.delete('content-encoding')
      out.delete('content-length')

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: out
      })
    } catch (error) {
      return new Response(JSON.stringify({ error: { message: String(error) } }), {
        status: 502,
        headers: { ...CORS, 'Content-Type': 'application/json' }
      })
    }
  }
}
