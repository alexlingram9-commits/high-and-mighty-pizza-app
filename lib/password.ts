import * as Crypto from "expo-crypto";

/**
 * Mock account lock. The hash stays in AsyncStorage on this phone.
 * It is not a substitute for a real login server.
 *
 * expo-crypto uses the web SubtleCrypto API, which browsers block on plain
 * http (except localhost). If that happens we fall back to a local hash so
 * the demo still signs in. Expo Go on a phone uses the native hasher.
 */
export async function hashPassword(salt: string, password: string): Promise<string> {
  const value = `${salt}:${password}`;
  try {
    return await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value);
  } catch {
    return fallbackHash(value);
  }
}

function fallbackHash(value: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193);
    h2 = Math.imul(h2 ^ code, 0x85ebca6b);
  }
  return `local-${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}
