import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Feather, Plus, Search, X } from 'lucide-react';
import { BookCard } from './components/BookCard';
import { BookDetailModal } from './components/BookDetailModal';
import { BookFormModal } from './components/BookFormModal';
import { Header } from './components/Header';
import type { LibraryFilter } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import type { BookItem, BookPayload } from './types/book';

export default function App() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeFilter, setActiveFilter] = useState<LibraryFilter>('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookItem | null>(null);

  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await fetch('/api/books');
      if (!response.ok) {
        throw new Error('تعذر تحميل الكتب من المكتبة.');
      }
      const data = (await response.json()) as BookItem[];
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء التحميل.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBooks();
  }, [fetchBooks]);

  const counts = useMemo(() => {
    const novels = books.filter((b) => b.category === 'رواية دينية').length;
    const onlyBooks = books.filter((b) => b.category === 'كتاب').length;
    const reviewed = books.filter((b) => b.review.trim().length > 0).length;
    return {
      all: books.length,
      novels,
      onlyBooks,
      reviewed,
    };
  }, [books]);

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      if (activeFilter === 'رواية دينية' && book.category !== 'رواية دينية') {
        return false;
      }
      if (activeFilter === 'كتاب' && book.category !== 'كتاب') return false;
      if (activeFilter === 'بمراجعة' && !book.review.trim()) return false;

      if (!query) return true;
      return (
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.summary.toLowerCase().includes(query)
      );
    });
  }, [books, activeFilter, searchQuery]);

  const handleOpenAdd = () => {
    setEditingBook(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (book: BookItem) => {
    setSelectedBook(null);
    setEditingBook(book);
    setIsFormOpen(true);
  };

  const handleSaveBook = async (payload: BookPayload, editingId?: string) => {
    const endpoint = editingId ? `/api/books/${editingId}` : '/api/books';
    const method = editingId ? 'PUT' : 'POST';

    const response = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || 'تعذر حفظ بيانات الكتاب.');
    }

    const saved = data as BookItem;
    setBooks((prev) => {
      if (editingId) {
        return prev.map((item) => (item.id === editingId ? saved : item));
      }
      return [saved, ...prev];
    });
  };

  const handleDeleteBook = async (id: string) => {
    const response = await fetch(`/api/books/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data?.error || 'تعذر حذف الكتاب.');
    }
    setBooks((prev) => prev.filter((item) => item.id !== id));
  };

  const filterTabs: { id: LibraryFilter; label: string; count: number }[] = [
    { id: 'الكل', label: 'الكل', count: counts.all },
    { id: 'رواية دينية', label: 'روايات دينية', count: counts.novels },
    { id: 'كتاب', label: 'كتب', count: counts.onlyBooks },
    { id: 'بمراجعة', label: 'لها مراجعة', count: counts.reviewed },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2EB] text-[#382A21]">
      <Header
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        onAddBook={handleOpenAdd}
      />

      <HeroBanner
        totalCount={counts.all}
        novelsCount={counts.novels}
        booksCount={counts.onlyBooks}
        reviewsCount={counts.reviewed}
      />

      <main
        id="catalog"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12"
      >
        {/* Catalog Header & Filter Toolbar */}
        <div className="flex flex-col gap-5 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#382A21]">
                اختر كتاباً أو رواية دينية
              </h2>
              <p className="text-sm text-[#736053] mt-1">
                اضغط على أي كتاب أو رواية لعرض نبذة عنها وقراءة المراجعة المضافة
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-[#736053] tabular-nums">
                {filteredBooks.length} من {books.length}
              </span>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6A4E3D] text-[#F9F6F0] text-sm font-semibold hover:bg-[#573F31] transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>إضافة كتاب</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E4DDD1]">
            {/* Segmented Filter Tabs */}
            <div
              className="flex items-center gap-1.5 p-1 rounded-xl bg-[#EDE6DA] border border-[#E0D7C8] overflow-x-auto"
              role="tablist"
              aria-label="تصفية المكتبة"
            >
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#6A4E3D] text-[#F9F6F0] shadow-sm'
                        : 'text-[#5E4A3C] hover:text-[#382A21] hover:bg-[#F6F2EB]/70'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? 'text-[#E6D5BA]' : 'text-[#847061]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search
                className="w-4 h-4 text-[#847061] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم الكتاب أو المؤلف..."
                aria-label="ابحث في المكتبة"
                className="w-full pr-10 pl-9 py-2 rounded-xl bg-[#FCF9F3] border border-[#DDD4C5] text-sm text-[#382A21] placeholder:text-[#9D8D7E] focus:outline-none focus:border-[#6A4E3D] focus:ring-2 focus:ring-[#C29B61]/25"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-[#847061] hover:text-[#382A21]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Content States */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-[#FCF9F3] border border-[#E4DDD1] rounded-2xl p-4 animate-pulse"
              >
                <div className="aspect-[3/4] w-full rounded-xl bg-[#EDE6DA] mb-4" />
                <div className="h-3 w-24 rounded bg-[#EDE6DA] mb-2" />
                <div className="h-6 w-3/4 rounded bg-[#E6DDD0] mb-4" />
                <div className="h-10 w-full rounded-xl bg-[#E6DDD0]" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="bg-[#FCF9F3] border border-[#E4DDD1] rounded-2xl p-8 text-center max-w-lg mx-auto">
            <p className="text-[#8F3A31] font-medium mb-4">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchBooks()}
              className="px-5 py-2.5 rounded-xl bg-[#6A4E3D] text-[#F9F6F0] text-sm font-semibold hover:bg-[#573F31] transition-colors"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="bg-[#FCF9F3] border border-[#E4DDD1] rounded-2xl px-6 py-12 sm:py-16 text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#EFE9DF] border border-[#E2D9CB] text-[#6A4E3D] flex items-center justify-center mx-auto mb-5">
              <Feather className="w-8 h-8" aria-hidden="true" />
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#382A21] mb-3">
              المكتبة بانتظار كتابك الأول
            </h3>
            <p className="text-base text-[#736053] leading-relaxed max-w-md mx-auto mb-7">
              لم تتم إضافة أي كتب أو روايات دينية بعد. أضف صورة الغلاف واسم الكتاب، ويمكنك
              اختيارياً كتابة نبذة عمّا يتحدث عنه الكتاب ومراجعتك الشخصية.
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6A4E3D] text-[#F9F6F0] text-base font-semibold hover:bg-[#573F31] transition-colors"
            >
              <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>أضف أول كتاب أو رواية دينية</span>
            </button>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bg-[#FCF9F3] border border-[#E4DDD1] rounded-2xl px-6 py-12 text-center max-w-lg mx-auto">
            <BookOpen
              className="w-10 h-10 text-[#8B7666] mx-auto mb-3"
              aria-hidden="true"
            />
            <h3 className="font-serif text-xl font-bold text-[#382A21] mb-2">
              لا توجد نتائج مطابقة
            </h3>
            <p className="text-sm text-[#736053] mb-5">
              جرّب تغيير كلمة البحث أو اختيار تصنيف آخر من الأعلى.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('الكل');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl border border-[#DDD4C5] text-sm font-medium text-[#5C4637] hover:bg-[#EFE9DF] transition-colors"
            >
              عرض كل المكتبة
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onSelect={(item) => setSelectedBook(item)}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-[#E4DDD1] bg-[#EFE9DF] text-[#736053]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="font-serif font-bold text-[#4A382C]">
            مكتبتنا المتنقلة
          </span>
          <span>فهرس شخصي للكتب والروايات الدينية والمراجعات</span>
        </div>
      </footer>

      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteBook}
      />

      <BookFormModal
        isOpen={isFormOpen}
        editingBook={editingBook}
        onClose={() => {
          setIsFormOpen(false);
          setEditingBook(null);
        }}
        onSave={handleSaveBook}
      />
    </div>
  );
}
