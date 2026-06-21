export default function AdminLoading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6 lg:p-10">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-white/30">Loading...</p>
      </div>
    </div>
  );
}
