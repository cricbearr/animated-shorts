/** the same "random" number 0..1 for the same i and k, every time */
export const hash = (i: number, k = 0) => { let h = (i * 374761393 + k * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
