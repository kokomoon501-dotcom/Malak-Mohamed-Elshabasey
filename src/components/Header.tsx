import { Plus } from 'lucide-react';

export type LibraryFilter = 'الكل' | 'رواية دينية' | 'كتاب' | 'بمراجعة';

interface HeaderProps {
  activeFilter: LibraryFilter;
  onSelectFilter: (filter: LibraryFilter) => void;
  onAddBook: () => void;
}

const NAV_ITEMS: { label: string; filter: LibraryFilter }[] = [
  { label: 'المكتبة', filter: 'الكل' },
  { label: 'الروايات الدينية', filter: 'رواية دينية' },
  { label: 'الكتب', filter: 'كتاب' },
  { label: 'المراجعات', filter: 'بمراجعة' },
];

export function Header({
  activeFilter,
  onSelectFilter,
  onAddBook,
}: HeaderProps) {
  const handleNavClick = (filter: LibraryFilter) => {
    onSelectFilter(filter);
    const catalog = document.getElementById('catalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="bg-[#3D2E25] text-[#F7F3EC] border-b border-[#584336]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#F7F3EC] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D3BC9A] rounded"
        >
          مكتبتنا المتنقلة
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="تصفح المكتبة"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#E4D9C8]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeFilter === item.filter;
            return (
              <button
                key={item.filter}
                type="button"
                onClick={() => handleNavClick(item.filter)}
                className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D3BC9A] ${
                  isActive
                    ? 'text-[#F7F3EC] border-[#D3BC9A]'
                    : 'text-[#D6C7B2] border-transparent hover:text-[#F7F3EC] hover:border-[#9E8468]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onAddBook}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#D3BC9A] text-[#35261D] hover:bg-[#DECAB0] active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F3EC]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>أضف كتاباً</span>
          </button>
        </div>
      </div>
    </header>
  );
}
