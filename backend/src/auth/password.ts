import { createHash } from 'node:crypto';
import bcrypt from 'bcrypt';

const ROUNDS = 10;

// bcrypt бере до уваги лише перші 72 байти, а 64 літери кирилицею - це 128.
// SHA-256 спершу стискає будь-який пароль до однакової довжини
const shorten = (password: string) =>
  createHash('sha256').update(password).digest('base64');

export const hashPassword = (password: string) =>
  bcrypt.hash(shorten(password), ROUNDS);

const unknownUserHash = hashPassword('no such user');

// для невідомого email теж рахуємо хеш, щоб відповідь не була помітно швидшою
export const verifyPassword = async (password: string, hash?: string) =>
  bcrypt.compare(shorten(password), hash ?? (await unknownUserHash));
