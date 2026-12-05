/** Five star icons, `value` of them filled. */
export function Stars({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <div className="stars" aria-label={`${value} out of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <img key={i} src={i < value ? '/assets/icon-star.svg' : '/assets/icon-star-empty.svg'} alt="" loading="lazy" decoding="async" />
      ))}
    </div>
  );
}
