"use client";
export default function Error() {
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-[#0D1117] text-white p-4 text-center">
      <h2 className="text-xl font-bold mb-2">Connecting to Lounge...</h2>
      <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-pink-600 rounded-xl text-sm font-semibold">
        Reload Page
      </button>
    </div>
  );
}
