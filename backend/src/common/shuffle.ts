/** Returns a shuffled copy. When possible, the result differs from the input order. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let attempt = 0; attempt < 5; attempt++) {
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    if (!sameOrder(result, items)) break;
  }
  return result;
}

function sameOrder<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length < 2 || a.every((value, index) => value === b[index]);
}
