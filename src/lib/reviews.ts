import { products } from '../data/products';

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewInput {
  author: string;
  rating: number;
  comment: string;
}

const STORAGE_KEY = 'maktub_reviews_v1';
const MAX_REVIEWS_PER_PRODUCT = 50;
const AUTHOR_MIN = 2;
const AUTHOR_MAX = 40;
const COMMENT_MIN = 10;
const COMMENT_MAX = 600;

function cleanText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasValidLetters(value: string): boolean {
  return /[A-Za-zÁÉÍÓÚáéíóúÑñÜü]{2,}/.test(value);
}

function containsUrl(value: string): boolean {
  return /(https?:\/\/|www\.|\.(com|cl|net|org|io|ru|cn)\b)/i.test(value);
}

function isValidId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[a-z0-9-]{1,80}$/i.test(value) &&
    products.some((p) => p.id === value)
  );
}

/**
 * Reconstruye una reseña validando tipo, longitud y rango. Cualquier dato
 * manipulado en localStorage que no cumpla se descarta (no se confía en él).
 */
function parseReview(value: unknown): Review | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;

  if (typeof raw.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(raw.id)) return null;
  if (typeof raw.author !== 'string') return null;
  if (typeof raw.rating !== 'number' || !Number.isInteger(raw.rating)) return null;
  if (typeof raw.comment !== 'string') return null;
  if (typeof raw.createdAt !== 'string' || Number.isNaN(Date.parse(raw.createdAt))) return null;

  const author = cleanText(raw.author);
  const comment = cleanText(raw.comment);

  if (author.length < AUTHOR_MIN || author.length > AUTHOR_MAX || !hasValidLetters(author)) {
    return null;
  }
  if (raw.rating < 1 || raw.rating > 5) return null;
  if (comment.length < COMMENT_MIN || comment.length > COMMENT_MAX || containsUrl(comment)) {
    return null;
  }

  return {
    id: raw.id,
    author,
    rating: raw.rating,
    comment,
    createdAt: raw.createdAt,
  };
}

function readStore(): Record<string, Review[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const store: Record<string, Review[]> = {};
    for (const [productId, list] of Object.entries(parsed as Record<string, unknown>)) {
      if (!isValidId(productId) || !Array.isArray(list)) continue;
      store[productId] = list
        .map(parseReview)
        .filter((review): review is Review => review !== null)
        .slice(0, MAX_REVIEWS_PER_PRODUCT);
    }
    return store;
  } catch {
    return {};
  }
}

function writeStore(store: Record<string, Review[]>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Sin almacenamiento disponible (modo privado o cuota llena)
  }
}

export function loadReviews(productId: string): Review[] {
  if (!isValidId(productId)) return [];
  return readStore()[productId] ?? [];
}

export function getAverageRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return total / reviews.length;
}

export function submitReview(productId: string, input: ReviewInput): Review {
  if (!isValidId(productId)) {
    throw new Error('Producto inválido.');
  }

  const author = cleanText(input.author);
  const comment = cleanText(input.comment);

  if (author.length < AUTHOR_MIN || author.length > AUTHOR_MAX || !hasValidLetters(author)) {
    throw new Error(`Escribe un nombre válido (entre ${AUTHOR_MIN} y ${AUTHOR_MAX} caracteres con letras).`);
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error('Elige una calificación entre 1 y 5 estrellas.');
  }
  if (comment.length < COMMENT_MIN || comment.length > COMMENT_MAX) {
    throw new Error(`Tu reseña debe tener entre ${COMMENT_MIN} y ${COMMENT_MAX} caracteres.`);
  }
  if (containsUrl(author) || containsUrl(comment)) {
    throw new Error('Por seguridad, no se permiten enlaces en las reseñas.');
  }

  const review: Review = {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `r-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    author,
    rating: input.rating,
    comment,
    createdAt: new Date().toISOString(),
  };

  const store = readStore();
  store[productId] = [review, ...(store[productId] ?? [])].slice(0, MAX_REVIEWS_PER_PRODUCT);
  writeStore(store);

  return review;
}
