import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import { ImagePlus, Link as LinkIcon, Star, Trash2, Upload, X } from 'lucide-react';
import type { BookCategory, BookItem, BookPayload } from '../types/book';
import { compressBookCover } from '../utils/imageCompress';

interface BookFormModalProps {
  isOpen: boolean;
  editingBook: BookItem | null;
  onClose: () => void;
  onSave: (payload: BookPayload, editingId?: string) => Promise<void>;
}

const CATEGORIES: BookCategory[] = ['رواية دينية', 'كتاب', 'أخرى'];

export function BookFormModal({
  isOpen,
  editingBook,
  onClose,
  onSave,
}: BookFormModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<BookCategory>('رواية دينية');
  const [coverImage, setCoverImage] = useState('');
  const [summary, setSummary] = useState('');
  const [review, setReview] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [coverMode, setCoverMode] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingBook) {
      setTitle(editingBook.title);
      setAuthor(editingBook.author);
      setCategory(editingBook.category);
      setCoverImage(editingBook.coverImage);
      setSummary(editingBook.summary);
      setReview(editingBook.review);
      setRating(editingBook.rating);
      const isExternal =
        editingBook.coverImage.startsWith('http://') ||
        editingBook.coverImage.startsWith('https://');
      setCoverMode(isExternal ? 'url' : 'upload');
      setUrlInput(isExternal ? editingBook.coverImage : '');
    } else {
      setTitle('');
      setAuthor('');
      setCategory('رواية دينية');
      setCoverImage('');
      setSummary('');
      setReview('');
      setRating(null);
      setCoverMode('upload');
      setUrlInput('');
    }
    setErrorMessage('');
    setIsSaving(false);
    setIsCompressing(false);
  }, [isOpen, editingBook]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const processFile = async (file: File) => {
    setErrorMessage('');
    setIsCompressing(true);
    try {
      const compressed = await compressBookCover(file);
      setCoverImage(compressed);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'تعذرت معالجة الصورة المختارة.'
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage('يرجى كتابة اسم الكتاب أو الرواية.');
      return;
    }

    const finalCover =
      coverMode === 'url' ? urlInput.trim() : coverImage.trim();

    setIsSaving(true);
    try {
      await onSave(
        {
          title: cleanTitle,
          author: author.trim(),
          category,
          coverImage: finalCover,
          summary: summary.trim(),
          review: review.trim(),
          rating,
        },
        editingBook?.id
      );
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'تعذر حفظ الكتاب. حاول مرة أخرى.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const previewCover =
    coverMode === 'url' ? urlInput.trim() : coverImage.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2B201A]/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-form-title"
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#FCF9F3] border border-[#DDD4C5] rounded-2xl shadow-[0_20px_50px_rgba(43,32,26,0.22)] p-5 sm:p-8 text-[#382A21]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#E6DED0]">
          <h2
            id="book-form-title"
            className="font-serif text-2xl font-bold text-[#382A21]"
          >
            {editingBook ? 'تعديل بيانات الكتاب' : 'إضافة كتاب أو رواية دينية'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="w-10 h-10 rounded-lg border border-[#E2D9CB] bg-[#F4EFE6] text-[#5C4637] hover:bg-[#EAE2D4] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-end">
            <div>
              <label
                htmlFor="book-title-input"
                className="block text-sm font-semibold text-[#4A382C] mb-1.5"
              >
                اسم الكتاب أو الرواية <span className="text-[#9B3B31]">*</span>
              </label>
              <input
                id="book-title-input"
                type="text"
                required
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: في قلبي أنثى عبرية، أو الرحيق المختوم..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD4C5] text-[#382A21] placeholder:text-[#A49486] focus:outline-none focus:border-[#6A4E3D] focus:ring-2 focus:ring-[#C29B61]/25"
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#4A382C] mb-1.5">
                التصنيف
              </span>
              <div
                className="inline-flex p-1 rounded-xl bg-[#EFE9DF] border border-[#E2D9CB]"
                role="group"
                aria-label="تصنيف الكتاب"
              >
                {CATEGORIES.map((item) => {
                  const active = category === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#6A4E3D] text-[#F9F6F0]'
                          : 'text-[#665244] hover:text-[#382A21]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Author (Optional) */}
          <div>
            <label
              htmlFor="book-author-input"
              className="block text-sm font-semibold text-[#4A382C] mb-1.5"
            >
              اسم المؤلف{' '}
              <span className="text-xs font-normal text-[#796557]">
                (اختياري)
              </span>
            </label>
            <input
              id="book-author-input"
              type="text"
              maxLength={100}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="اسم الكاتب أو المؤلف"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD4C5] text-[#382A21] placeholder:text-[#A49486] focus:outline-none focus:border-[#6A4E3D] focus:ring-2 focus:ring-[#C29B61]/25"
            />
          </div>

          {/* Book Cover Upload or URL */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-sm font-semibold text-[#4A382C]">
                صورة الغلاف
              </span>
              <div className="inline-flex p-0.5 rounded-lg bg-[#EFE9DF] border border-[#E2D9CB] text-xs">
                <button
                  type="button"
                  onClick={() => setCoverMode('upload')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors ${
                    coverMode === 'upload'
                      ? 'bg-[#6A4E3D] text-[#F9F6F0]'
                      : 'text-[#665244]'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>رفع صورة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCoverMode('url')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors ${
                    coverMode === 'url'
                      ? 'bg-[#6A4E3D] text-[#F9F6F0]'
                      : 'text-[#665244]'
                  }`}
                >
                  <LinkIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>رابط صورة</span>
                </button>
              </div>
            </div>

            {coverMode === 'upload' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
                  isDragging
                    ? 'border-[#6A4E3D] bg-[#EFE9DF]'
                    : 'border-[#DDD4C5] bg-[#F4EFE6]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {previewCover ? (
                  <div className="flex items-center gap-4">
                    <img
                      src={previewCover}
                      alt="معاينة غلاف الكتاب"
                      referrerPolicy="no-referrer"
                      className="w-20 h-28 object-cover rounded-lg border border-[#DDD4C5] shadow-sm shrink-0"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isCompressing}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-lg bg-[#6A4E3D] text-[#F9F6F0] text-xs font-semibold hover:bg-[#573F31] transition-colors"
                      >
                        تغيير الصورة
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoverImage('')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#DDD4C5] text-[#8F3A31] hover:bg-[#FBF0EE] text-xs font-medium transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>إزالة</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isCompressing}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-5 flex flex-col items-center justify-center text-center gap-2 text-[#5C4637] hover:text-[#382A21]"
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#FCF9F3] border border-[#DDD4C5] flex items-center justify-center text-[#6A4E3D]">
                      <ImagePlus className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold">
                      {isCompressing
                        ? 'جارٍ تجهيز الصورة...'
                        : 'اضغط هنا لاختيار صورة الغلاف من جهازك'}
                    </span>
                    <span className="text-xs text-[#796557]">
                      أو اسحب الصورة وأفلتها هنا (JPG, PNG, WebP)
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/book-cover.jpg"
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD4C5] text-[#382A21] placeholder:text-[#A49486] focus:outline-none focus:border-[#6A4E3D] focus:ring-2 focus:ring-[#C29B61]/25"
                />
                {urlInput.trim() ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={urlInput.trim()}
                      alt="معاينة رابط الغلاف"
                      referrerPolicy="no-referrer"
                      className="w-16 h-22 object-cover rounded-lg border border-[#DDD4C5]"
                    />
                    <span className="text-xs text-[#796557]">
                      معاينة الغلاف من الرابط
                    </span>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Optional Summary */}
          <div>
            <label
              htmlFor="book-summary-input"
              className="block text-sm font-semibold text-[#4A382C] mb-1.5"
            >
              الكتاب / الرواية بتتكلم عن إيه؟{' '}
              <span className="text-xs font-normal text-[#796557]">
                (اختياري)
              </span>
            </label>
            <textarea
              id="book-summary-input"
              rows={3}
              maxLength={4000}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="اكتب نبذة مختصرة عن القصة أو موضوع الكتاب..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD4C5] text-[#382A21] placeholder:text-[#A49486] leading-relaxed focus:outline-none focus:border-[#6A4E3D] focus:ring-2 focus:ring-[#C29B61]/25"
            />
          </div>

          {/* Optional Review */}
          <div>
            <label
              htmlFor="book-review-input"
              className="block text-sm font-semibold text-[#4A382C] mb-1.5"
            >
              المراجعة والانطباع{' '}
              <span className="text-xs font-normal text-[#796557]">
                (اختياري)
              </span>
            </label>
            <textarea
              id="book-review-input"
              rows={3}
              maxLength={4000}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="اكتب رأيك في الكتاب أو اقتباساً أعجبك..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD4C5] text-[#382A21] placeholder:text-[#A49486] leading-relaxed focus:outline-none focus:border-[#6A4E3D] focus:ring-2 focus:ring-[#C29B61]/25"
            />
          </div>

          {/* Optional Rating */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#4A382C]">
                التقييم{' '}
                <span className="text-xs font-normal text-[#796557]">
                  (اختياري)
                </span>
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = (rating ?? 0) >= value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-label={`تقييم ${value} من 5`}
                      onClick={() =>
                        setRating((prev) => (prev === value ? null : value))
                      }
                      className="p-1 rounded hover:bg-[#EFE9DF] transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          active
                            ? 'fill-[#C29B61] text-[#C29B61]'
                            : 'text-[#CFC3B2]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {rating ? (
              <button
                type="button"
                onClick={() => setRating(null)}
                className="text-xs text-[#796557] hover:text-[#382A21] underline"
              >
                مسح التقييم
              </button>
            ) : null}
          </div>

          {errorMessage ? (
            <p className="text-sm text-[#9B3B31] bg-[#FBF0EE] border border-[#EBCBC6] rounded-xl px-3.5 py-2.5">
              {errorMessage}
            </p>
          ) : null}

          <div className="pt-4 border-t border-[#E6DED0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#DDD4C5] text-[#5C4637] hover:bg-[#EFE9DF] text-sm font-medium transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSaving || isCompressing}
              className="px-6 py-2.5 rounded-xl bg-[#6A4E3D] text-[#F9F6F0] hover:bg-[#573F31] disabled:opacity-60 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {isSaving
                ? 'جارٍ الحفظ...'
                : editingBook
                  ? 'حفظ التعديلات'
                  : 'إضافة للمكتبة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
