export default function ProductSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-2 border-line bg-surface shadow-[4px_4px_0px_#111111] flex flex-col overflow-hidden animate-pulse"
    >
      <div className="aspect-[4/3] bg-[#e2ddd1] border-b-2 border-line" />
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="h-3 w-16 bg-[#e2ddd1]" />
        <div className="h-5 w-3/4 bg-[#e2ddd1]" />
        <div className="flex items-center gap-2">
          <div className="h-5 w-20 bg-[#e2ddd1]" />
          <div className="h-4 w-14 bg-[#e2ddd1]" />
        </div>
        <div className="flex gap-1.5 pt-2">
          <div className="h-8 w-14 bg-[#e2ddd1]" />
          <div className="h-8 w-14 bg-[#e2ddd1]" />
          <div className="h-8 w-14 bg-[#e2ddd1]" />
        </div>
        <div className="mt-auto pt-3">
          <div className="h-11 w-full bg-[#e2ddd1]" />
        </div>
      </div>
    </div>
  );
}