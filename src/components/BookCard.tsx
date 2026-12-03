import { useState } from 'react';
import { BookOpen, Star } from 'lucide-react';
import type { BookItem } from '../types/book';

interface BookCardProps {
  book: BookItem;
  onSelect: (book: BookItem) => void;
}

export function BookCard({ book, onSelect }: BookCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showCoverImage = Boolean(book.coverImage) && !imageFailed;

  const metaParts: string[] = [book.category];
  if (book.summary.trim()) {
    metaParts.push('نبذة متاحة');
  }
  if (book.review.trim()) {
    metaParts.push('مراجعة');
  }

  return (
    <article className="bg-[#FCF9F3] border border-[#E4DDD1] rounded-2xl p-4 flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(61,46,37,0.08)]">
      {/* Book Cover Stage */}
      <button
        type="button"
        onClick={() => onSelect(book)}
        aria-label={`عرض تفاصيل ${book.title}`}
        className="group relative aspect-[3/4] w-full rounded-xl bg-[#EFE9DF] border border-[#E5DEC9]/70 overflow-hidden flex items-center justify-center p-5 mb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A4E3D]"
      >
        {showCoverImage ? (
          <div className="relative h-full max-w-full aspect-[3/4] rounded-md overflow-hidden shadow-[5px_8px_18px_rgba(56,42,33,0.18)] transition-transform duration-200 group-hover:scale-[1.02]">
            <img
              src={book.coverImage}
              alt={`غلاف ${book.title}`}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
            {/* Subtle book spine crease highlight */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-2.5 bg-gradient-to-l from-black/20 via-white/15 to-transparent pointer-events-none"
            />
          </div>
        ) : (
          <div className="relative h-full w-full max-w-[78%] rounded-md bg-gradient-to-br from-[#624838] via-[#4F392C] to-[#3E2C22] text-[#F7F3EC] border border-[#D3BC9A]/40 shadow-[5px_8px_18px_rgba(56,42,33,0.18)] p-4 flex flex-col items-center justify-center text-center transition-transform duration-200 group-hover:scale-[1.02]">
            <BookOpen
              className="w-7 h-7 text-[#D8C19F] mb-3 shrink-0"
              aria-hidden="true"
            />
            <span className="font-serif text-lg font-bold leading-snug line-clamp-4">
              {book.title}
            </span>
            {book.author ? (
              <span className="text-xs text-[#E2D4C0] mt-2 line-clamp-1">
                {book.author}
              </span>
            ) : null}
          </div>
        )}
      </button>

      {/* Unboxed typographic metadata */}
      <div className="flex items-center justify-between gap-2 text-xs text-[#796557] mb-1.5">
        <div className="flex items-center gap-1.5 truncate">
          {metaParts.map((part, idx) => (
            <span key={part} className="inline-flex items-center gap-1.5">
              {idx > 0 ? <span aria-hidden="true">·</span> : null}
              <span>{part}</span>
            </span>
          ))}
        </div>
        {book.rating ? (
          <span
            className="inline-flex items-center gap-1 text-[#7B5D38] font-semibold tabular-nums shrink-0"
            aria-label={`التقييم ${book.rating} من 5`}
          >
            <Star
              className="w-3.5 h-3.5 fill-[#C29B61] text-[#C29B61]"
              aria-hidden="true"
            />
            <span>{book.rating}</span>
          </span>
        ) : null}
      </div>

      {/* Book Title */}
      <h3 className="font-serif text-xl font-bold text-[#382A21] leading-snug line-clamp-2 min-h-[3.25rem]">
        {book.title}
      </h3>

      {/* Optional Author */}
      <p className="text-sm text-[#736053] truncate mt-1 mb-4 min-h-[1.25rem]">
        {book.author || '\u00A0'}
      </p>

      {/* Primary Action Button */}
      <button
        type="button"
        onClick={() => onSelect(book)}
        className="mt-auto w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#6A4E3D] text-[#F9F6F0] text-sm font-semibold hover:bg-[#573F31] active:translate-y-px transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A4E3D]"
      >
        <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>اقرأ التفاصيل</span>
      </button>
    </article>
  );
}
