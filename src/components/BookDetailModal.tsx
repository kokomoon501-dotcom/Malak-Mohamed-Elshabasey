import { useEffect, useState } from 'react';
import { BookOpen, Pencil, Star, Trash2, X } from 'lucide-react';
import type { BookItem } from '../types/book';

interface BookDetailModalProps {
  book: BookItem | null;
  onClose: () => void;
  onEdit: (book: BookItem) => void;
  onDelete: (id: string) => Promise<void>;
}

export function BookDetailModal({
  book,
  onClose,
  onEdit,
  onDelete,
}: BookDetailModalProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setConfirmingDelete(false);
    setIsDeleting(false);
    setDeleteError('');
    setImageFailed(false);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) {
    return null;
  }

  const showCoverImage = Boolean(book.coverImage) && !imageFailed;

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await onDelete(book.id);
      onClose();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'تعذر حذف الكتاب. حاول مرة أخرى.'
      );
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2B201A]/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FCF9F3] border border-[#DDD4C5] rounded-2xl shadow-[0_20px_50px_rgba(43,32,26,0.22)] p-5 sm:p-8 text-[#382A21]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة التفاصيل"
          className="absolute top-4 left-4 w-10 h-10 rounded-lg border border-[#E2D9CB] bg-[#F4EFE6] text-[#5C4637] hover:bg-[#EAE2D4] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A4E3D]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-6 sm:gap-8 items-start pt-2">
          {/* Cover Display */}
          <div className="flex flex-col items-center">
            <div className="w-48 md:w-full aspect-[3/4] rounded-xl bg-[#EFE9DF] border border-[#E2D9CB] p-3 flex items-center justify-center">
              {showCoverImage ? (
                <img
                  src={book.coverImage}
                  alt={`غلاف ${book.title}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover rounded-md shadow-[5px_8px_18px_rgba(56,42,33,0.18)]"
                />
              ) : (
                <div className="w-full h-full rounded-md bg-gradient-to-br from-[#624838] via-[#4F392C] to-[#3E2C22] text-[#F7F3EC] border border-[#D3BC9A]/40 p-4 flex flex-col items-center justify-center text-center">
                  <BookOpen
                    className="w-8 h-8 text-[#D8C19F] mb-3"
                    aria-hidden="true"
                  />
                  <span className="font-serif text-lg font-bold leading-snug">
                    {book.title}
                  </span>
                </div>
              )}
            </div>

            {book.rating ? (
              <div
                className="mt-4 flex items-center gap-1"
                aria-label={`التقييم ${book.rating} من 5`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= (book.rating ?? 0)
                        ? 'fill-[#C29B61] text-[#C29B61]'
                        : 'text-[#DDD3C3]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
            ) : null}
          </div>

          {/* Reading Details */}
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm text-[#796557] mb-1.5">
              <span>{book.category}</span>
              {book.author ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{book.author}</span>
                </>
              ) : null}
            </div>

            <h2
              id="book-detail-title"
              className="font-serif text-2xl sm:text-3xl font-bold text-[#382A21] leading-tight pl-10"
            >
              {book.title}
            </h2>

            <hr className="my-5 border-[#E6DED0]" />

            {/* Summary */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-[#6A4E3D] mb-2">
                عن الكتاب / الرواية
              </h3>
              {book.summary.trim() ? (
                <p className="text-base text-[#46362B] leading-relaxed whitespace-pre-line max-w-prose">
                  {book.summary}
                </p>
              ) : (
                <p className="text-sm text-[#867365]">
                  لم يُضف ملخص بعد — يمكنك إضافة نبذة عن المحتوى من زر التعديل.
                </p>
              )}
            </section>

            {/* Optional Review */}
            {book.review.trim() ? (
              <section className="mb-6 bg-[#F4EFE6] border border-[#E4DDD1] rounded-xl p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-[#6A4E3D] mb-2">
                  المراجعة والانطباع
                </h3>
                <p className="text-base text-[#46362B] leading-relaxed whitespace-pre-line max-w-prose">
                  {book.review}
                </p>
              </section>
            ) : null}

            {deleteError ? (
              <p className="text-sm text-[#9B3B31] bg-[#FBF0EE] border border-[#EBCBC6] rounded-lg px-3 py-2 mb-4">
                {deleteError}
              </p>
            ) : null}

            {/* Owner Management Actions */}
            <div className="pt-4 border-t border-[#E6DED0] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onEdit(book)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A4E3D] text-[#F9F6F0] text-sm font-semibold hover:bg-[#573F31] transition-colors whitespace-nowrap"
              >
                <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>تعديل البيانات</span>
              </button>

              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E0C9C2] text-[#8F3A31] hover:bg-[#F9EFECEB] text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>حذف من المكتبة</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#8F3A31] font-medium">
                    تأكيد الحذف؟
                  </span>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={handleConfirmDelete}
                    className="px-3.5 py-2 rounded-lg bg-[#9B3B31] text-white text-xs font-semibold hover:bg-[#822F27] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isDeleting ? 'جارٍ الحذف...' : 'نعم، احذف'}
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmingDelete(false)}
                    className="px-3.5 py-2 rounded-lg border border-[#DDD4C5] text-[#5C4637] hover:bg-[#EFE9DF] text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    إلغاء
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
