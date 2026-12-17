// Локально (http://localhost) работает прямой http://server.vippo.ru.
export const HOST = import.meta.env.VITE_API_HOST || 'https://server.vippo.ru'
export const API = HOST + '/api'

export const HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json'
}

//вв ответе сервера фото приходят с адресом "http://server/..." (иногда с https
//и с полным доменом). замена на настоящий адрес сервера/прокси.
export function fixPhoto(url) {
  if (!url) return ''
  return url.replace('https://server/', HOST + '/')
}


//токен входа храним в localStorage: он не пропадает при обновлении страницы
export function getToken() {
  return localStorage.getItem('token')
}

export function setToken(token) {
  localStorage.setItem('token', token)
}

export function removeToken() {
  localStorage.removeItem('token')
}

// заголовки для запросов, где нужен вход менеджер и админ 
export function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': 'Bearer ' + getToken()
  }
}

//Content-Type НЕ указывать иначе сервер не сможет разобрать multipart-запрос например при добавлении менеджера
export function authHeadersFile() {
  return {
    'Accept': 'application/json',
    'Authorization': 'Bearer ' + getToken()
  }
}
