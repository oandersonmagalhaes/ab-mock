import Link from 'next/link';

export default function CollectionCard({
  c,
}: {
  c: { name: string; slug: string; imageUrl?: string | null };
}) {
  return (
    <Link href={`/collections/${c.slug}`} className="honeycomb-item">
      <div className="honeycomb-hexagon group cursor-pointer">
        <div className="honeycomb-content">
          <div
            className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 
          to-emerald-600/10 backdrop-blur-md transition-all 
          duration-500 group-hover:border-emerald-400/60 
          group-hover:from-emerald-400/30 group-hover:to-emerald-700/20"
          ></div>
          <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 text-center">
            {c.imageUrl ? (
              <div className="mb-4 relative">
                <img
                  src={c.imageUrl}
                  alt={c.name}
                  className="w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-400/50 
                  group-hover:border-emerald-400 transition-all duration-300 group-hover:scale-110 object-cover"
                />
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">
                📦
              </div>
            )}

            <div className="text-center">
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-zinc-400">/{c.slug}</div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
