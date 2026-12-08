import crypto from 'crypto';

const algorithm = 'aes-256-gcm';
const key = crypto
  .createHash('sha256')
  .update(
    process.env.JWT_SECRET ||
      'clave-secreta-de-desarrollo-cambiar-en-produccion',
  )
  .digest();
const ivLength = 12;
const tagLength = 16;

export function encryptToken(token) {
  const iv = crypto.randomBytes(ivLength);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(token, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptToken(encryptedToken) {
  const data = Buffer.from(encryptedToken, 'base64');
  const iv = data.subarray(0, ivLength);
  const tag = data.subarray(ivLength, ivLength + tagLength);
  const encrypted = data.subarray(ivLength + tagLength);
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString('utf8');
}
