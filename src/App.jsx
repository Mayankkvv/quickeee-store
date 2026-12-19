export default function App() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-paper text-ink">
      <div className="border-2 border-line bg-surface p-8 shadow-[6px_6px_0px_#111111] max-w-md w-full">
        <span className="inline-block bg-accent text-white font-mono text-xs font-bold px-2.5 py-1 uppercase tracking-widest">
          Step 1 Ready
        </span>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-4">
          TREAD<span className="text-accent">.</span>
        </h1>
        <p className="text-muted text-sm mt-2">
          Tailwind v4, custom fonts, and theme tokens are loaded correctly.
        </p>
        <p className="font-mono text-lg font-bold tabular-nums mt-4">₹12,499</p>
      </div>
    </div>
  );
}