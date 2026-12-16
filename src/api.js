// Адрес сервера. Если он поменяется, меняем только здесь.
// Локально (http://localhost) работает прямой http://server.vippo.ru.
// На GitHub Pages (https) прямые запросы заблокируются браузером, поэтому
// для production-сборки используется VITE_API_HOST — HTTPS-прокси (Cloudflare Worker).
export const HOST = import.meta.env.VITE_API_HOST || 'http://server.vippo.ru'
export const API = HOST + '/api'

// Заголовки для обычных запросов к API
export const HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json'
}

// В ответе сервера фото приходят с адресом "http://server/..." (иногда с https
// и с полным доменом). Заменяем на настоящий адрес сервера/прокси.
export function fixPhoto(url) {
  if (!url) return ''
  return url.replace(/^https?:\/\/server(?:\.vippo\.ru)?/, HOST)
}

// Токен входа храним в localStorage: он не пропадает при обновлении страницы
export function getToken() {
  return localStorage.getItem('token')
}

export function setToken(token) {
  localStorage.setItem('token', token)
}

export function removeToken() {
  localStorage.removeItem('token')
}

// Заголовки для запросов, где нужен вход (менеджер, админ)
export function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': 'Bearer ' + getToken()
  }
}

// Заголовки для загрузки файлов (FormData).
// Content-Type НЕ указываем — браузер сам выставит его с границей boundary,
// иначе сервер не сможет разобрать multipart-запрос (например, при добавлении менеджера).
export function authHeadersFile() {
  return {
    'Accept': 'application/json',
    'Authorization': 'Bearer ' + getToken()
  }
}