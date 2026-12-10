export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-40 bg-black/60 flex items-center justify-center p-3">
      <div role="dialog" aria-label={title} className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-2xl px-2">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
