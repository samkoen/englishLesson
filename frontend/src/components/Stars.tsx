const MAX_STARS = 3;

export function Stars({ count, large = false }: { count: number; large?: boolean }) {
  return (
    <span className={large ? 'stars stars-large' : 'stars'} aria-label={`${count} / ${MAX_STARS}`}>
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <span key={i} className={i < count ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  );
}
