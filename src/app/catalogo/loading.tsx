export default function CatalogoLoading() {
  return (
    <div className="min-h-screen bg-[#071324] text-[#F7F3E8]">
      <div className="interior-header-glow border-b border-[#7DD3FC]/12">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 lg:px-8">
          <div className="h-3.5 w-40 rounded-[6px] bg-[#13294B]" />
          <div className="mt-3 h-9 w-72 max-w-full rounded-[10px] bg-[#13294B]" />
          <div className="mt-2.5 h-4 w-96 max-w-full rounded-[8px] bg-[#0F223E]" />
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="h-11 rounded-[10px] border border-[#7DD3FC]/16 bg-[#0D1C33] md:col-span-8" />
          <div className="h-11 rounded-[10px] border border-[#7DD3FC]/16 bg-[#0D1C33] md:col-span-4" />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-[14px] border border-[#7DD3FC]/16 bg-[#0D1C33]"
            >
              <div className="dither-placeholder-dark aspect-[16/10] w-full" />
              <div className="space-y-2.5 p-4">
                <div className="h-3 w-20 rounded-[6px] bg-[#142847]" />
                <div className="h-5 w-36 rounded-[6px] bg-[#173055]" />
                <div className="h-10 rounded-[8px] bg-[#09162A]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
