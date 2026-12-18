const host = window.location.hostname || 'localhost';
const isLocalHost = host === 'localhost' || host === '127.0.0.1';
// Backend Render'da, frontend Cloudflare Workers'da joylashgan.
const PRODUCTION_API_BASE = 'https://samchat-uz-1.onrender.com';
// Dev rejimda backend 7777-portda ishlaydi.
// Production build lokal kompyuterda ochilsa (masalan localhost:7777), o'z serveriga murojaat qiladi.
// Production build boshqa domenda (Cloudflare Workers) ochilsa, Render manzili ishlatiladi.
const defaultBase = import.meta.env.DEV
  ? 'http://' + host + ':7777'
  : isLocalHost
    ? window.location.origin
    : PRODUCTION_API_BASE;
export const API_BASE = (import.meta.env.VITE_API_URL || defaultBase).replace(/\/$/, '');

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  let body = options.body;
  if (body && typeof body !== 'string' && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_BASE + path, {
      ...options,
      body,
      headers,
      credentials: 'include',
    });
  } catch (_error) {
    throw new Error('Server bilan bog‘lanib bo‘lmadi. Backend ishga tushganini tekshiring.');
  }

  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (_error) {
      data = { message: text };
    }
  }
  if (!response.ok) {
    const error = new Error(data.message || 'So‘rov bajarilmadi.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Rasm faylini tanlang.'));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      reject(new Error('Rasm hajmi 4 MB dan kichik bo‘lishi kerak.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi.'));
    reader.readAsDataURL(file);
  });
}
