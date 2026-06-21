export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a]">
      <div className="relative w-16 h-16">
        {/* Outer ring */}
        <div
          className="absolute inset-0 rounded-full border-2 border-gold/20"
          style={{ animation: 'spin 2s linear infinite' }}
        />
        {/* Spinning arc */}
        <div
          className="absolute inset-1 rounded-full border-2 border-transparent"
          style={{
            borderTopColor: '#D4AF37',
            animation: 'spin 1s linear infinite',
          }}
        />
        {/* Centre D */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-serif text-[#D4AF37] font-bold text-lg leading-none">D</span>
        </div>
      </div>
      <p className="mt-5 text-[10px] tracking-[0.4em] uppercase text-white/30">
        Loading
      </p>
    </div>
  );
}
