export default function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="
        relative z-10 h-full w-full rounded-2xl border border-white/15
        bg-white/5 backdrop-blur-xl ring-1 ring-white/5 px-4 py-3
        shadow-[0_10px_40px_rgba(0,0,0,.35)]
        transform transition-transform duration-300 ease-out will-change-transform
        group-hover:scale-[1.05]
      "
    >
      {children}
    </div>
  );
}
