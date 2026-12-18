/**
 * Small deterministic RNG so a seed link always reproduces the same puzzle.
 * xmur3 hashes the seed string; mulberry32 generates the stream.
 */
export type Rng = () => number

function xmur3(str: string): () => number {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return (h ^= h >>> 16) >>> 0
  }
}

export function seededRng(seed: string): Rng {
  let a = xmur3(seed)()
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Fisher-Yates shuffle driven by `rng`; returns a new array. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const SEED_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

/** A short, friendly random seed for a fresh game. */
export function randomSeed(length = 8): string {
  const bytes = new Uint32Array(length)
  crypto.getRandomValues(bytes)
  return [...bytes].map((b) => SEED_ALPHABET[b % SEED_ALPHABET.length]).join('')
}
