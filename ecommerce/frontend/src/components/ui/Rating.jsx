export default function Rating({ value, numReviews, size = 'sm' }) {
  const stars = [1, 2, 3, 4, 5];
  const textSize = size === 'sm' ? 'text-sm' : 'text-base';
  return (
    <div className={`flex items-center gap-1 ${textSize}`}>
      {stars.map((star) => (
        <span key={star} className={value >= star ? 'text-yellow-400' : value >= star - 0.5 ? 'text-yellow-300' : 'text-gray-300'}>
          ★
        </span>
      ))}
      {numReviews !== undefined && (
        <span className="text-gray-500 text-xs ml-1">({numReviews})</span>
      )}
    </div>
  );
}
