import api from '../services/api';

const apiBase = api.defaults.baseURL || '/api';
// '' when the API is same-origin, otherwise the host part of the API URL
const apiOrigin = /^https?:\/\//i.test(apiBase) ? apiBase.replace(/\/api$/, '') : '';

export function getProductImageUrl(image) {
  if (!image) return '';
  if (/^https?:\/\//i.test(image) || image.startsWith('data:')) return image;
  // /api/images/<id> (stored in MongoDB) and old /uploads/... paths both live on the API host
  if (image.startsWith('/')) return `${apiOrigin}${image}`;
  return image;
}
