export default function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-line bg-ink text-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
        <p className="font-medium tracking-wide">
          Made with <span aria-label="love">❤️</span> by{' '}
          <span className="font-display font-bold text-white">Mayank Kumar</span>
        </p>
        <p className="font-mono text-[11px] text-paper/70 uppercase tracking-wider">
          TREAD. Demo Store · Payments Mocked · Prices in INR
        </p>
      </div>
    </footer>
  );
}