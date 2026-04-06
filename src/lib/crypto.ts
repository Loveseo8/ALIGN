const encoder = new TextEncoder();
const decoder = new TextDecoder();
const PBKDF2_ITERATIONS = 250_000;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function deriveKey(pin: string, saltBase64: string): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(pin),
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: PBKDF2_ITERATIONS,
      salt: toArrayBuffer(base64ToBytes(saltBase64)),
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function createSalt(): string {
  return bytesToBase64(crypto.getRandomValues(new Uint8Array(16)));
}

export async function createPinConfig(pin: string) {
  const salt = createSalt();
  const verifier = await encryptText("lifa-ready", pin, salt);

  return { salt, verifier };
}

export async function encryptText(
  plainText: string,
  pin: string,
  saltBase64: string,
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, saltBase64);
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(plainText),
  );

  return `${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(encryptedBuffer))}`;
}

export async function decryptText(
  cipherText: string,
  pin: string,
  saltBase64: string,
): Promise<string> {
  const [ivBase64, payloadBase64] = cipherText.split(".");

  if (!ivBase64 || !payloadBase64) {
    throw new Error("Invalid cipher text.");
  }

  const key = await deriveKey(pin, saltBase64);
  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: toArrayBuffer(base64ToBytes(ivBase64)) },
    key,
    toArrayBuffer(base64ToBytes(payloadBase64)),
  );

  return decoder.decode(decryptedBuffer);
}

export async function verifyPin(
  pin: string,
  saltBase64: string,
  verifier: string,
): Promise<boolean> {
  try {
    const result = await decryptText(verifier, pin, saltBase64);
    return result === "lifa-ready";
  } catch {
    return false;
  }
}
