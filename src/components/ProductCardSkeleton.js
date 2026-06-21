'use client';

export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Image area */}
      <div className="neumorph-lg rounded-2xl overflow-hidden mb-4">
        <div className="aspect-[3/4] bg-white/[0.04] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent shimmer-sweep" />
        </div>
      </div>
      {/* Title + price */}
      <div className="px-1 space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-4 w-36 bg-white/[0.06] rounded-lg" />
          <div className="h-4 w-16 bg-white/[0.06] rounded-lg" />
        </div>
        <div className="h-3 w-48 bg-white/[0.04] rounded-lg" />
        {/* Stars */}
        <div className="flex gap-1 mt-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-3 h-3 rounded-sm bg-white/[0.06]" />
          ))}
        </div>
      </div>
    </div>
  );
}
