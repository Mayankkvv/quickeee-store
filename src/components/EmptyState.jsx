export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="border-2 border-line bg-surface p-8 sm:p-12 shadow-[6px_6px_0px_#111111] max-w-lg mx-auto text-center">
      {Icon && (
        <div className="w-14 h-14 mx-auto mb-4 border-2 border-line bg-paper flex items-center justify-center">
          <Icon className="w-7 h-7 text-ink" aria-hidden="true" />
        </div>
      )}
      <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
      <p className="text-muted text-sm mt-2 leading-relaxed">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}