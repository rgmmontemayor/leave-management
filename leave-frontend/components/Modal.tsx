"use client";

export default function Modal({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-900/30 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="relative bg-white w-full max-w-2xl p-6 border border-gray-300 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 text-sm hover:text-gray-800"
        >
          ✕
        </button>

        {children}
      </div>
    </div>
  );
}