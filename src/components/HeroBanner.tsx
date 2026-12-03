import { BookOpen } from 'lucide-react';

interface HeroBannerProps {
  totalCount: number;
  novelsCount: number;
  booksCount: number;
  reviewsCount: number;
}

export function HeroBanner({
  totalCount,
  novelsCount,
  booksCount,
  reviewsCount,
}: HeroBannerProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#433329] text-[#F7F3EC] border-b border-[#5D483B]"
    >
      {/* Attached warm brown parchment & antique library backdrop */}
      <img
        src="/assets/aistudio/8daa4300-6f8d-4188-a834-cf7cf9818b1b_848a9558.jpeg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-45 pointer-events-none select-none"
      />

      {/* Soft warm cocoa scrim for relaxed reading contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#3D2E25]/82 via-[#49382E]/76 to-[#392B22]/88"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex flex-col items-start text-right max-w-2xl">
          {/* Literary emblem */}
          <div className="inline-flex items-center gap-2.5 text-[#DFCAA8] mb-4">
            <span className="w-10 h-10 rounded-lg bg-[#F7F3EC]/10 border border-[#D3BC9A]/35 flex items-center justify-center">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium tracking-wide text-[#EAE0D0]">
              فهرسنا الشخصي للكتب والروايات الدينية
            </span>
          </div>

          <h1
            className="font-serif font-bold text-[#F7F3EC] leading-tight mb-3"
            style={{
              fontSize: 'clamp(2.125rem, 4vw, 3.25rem)',
              textWrap: 'balance',
            }}
          >
            مكتبتنا المتنقلة
          </h1>

          <p className="text-base sm:text-lg text-[#EAE0D0] leading-relaxed mb-8">
            مساحتنا الهادئة لحفظ كل الكتب والروايات الدينية التي نقتنيها ونقرؤها. اضغط على
            أي كتاب أو رواية لتتعرف على فكرتها وتطّلع على المراجعة الخاصة بها.
          </p>

          {/* Dynamic 3-column library summary strip */}
          <div className="grid grid-cols-3 gap-6 sm:gap-10 pt-5 border-t border-[#D3BC9A]/25 w-full max-w-lg">
            <div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#F7F3EC]">
                {totalCount}
              </div>
              <div className="text-xs sm:text-sm text-[#DDD0BE] mt-0.5">
                إجمالي المكتبة
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#F7F3EC]">
                {novelsCount}
                <span className="text-base font-normal text-[#C6B59E] mx-1">/</span>
                {booksCount}
              </div>
              <div className="text-xs sm:text-sm text-[#DDD0BE] mt-0.5">
                رواية دينية · كتاب
              </div>
            </div>

            <div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#F7F3EC]">
                {reviewsCount}
              </div>
              <div className="text-xs sm:text-sm text-[#DDD0BE] mt-0.5">
                مراجعة مضافة
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
