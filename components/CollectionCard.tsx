import Link from 'next/link';

export default function CollectionCard({
  collection,
}: {
  collection: { name: string; slug: string; imageUrl?: string | null };
}) {
  return (
    <Link href={`/collections/${collection.slug}`} className="flex">
      <div className="relative w-full">
        <div className="relative ml-4 w-[200px] h-[220px] group">
          <div
            className="
        absolute left-[-10px] group-hover:left-[20px] group-hover:bottom-[20px] bottom-[-10px] w-[120px] h-[120px] rounded-full
        bg-gradient-to-r from-emerald-800 to-emerald-900 opacity-30 blur-[5px]
        transition-all duration-500 will-change-transform
        group-hover:from-emerald-600 group-hover:to-emerald-700
        motion-safe:group-hover:animate-drift1
      "
          />
          <div
            className="
        absolute right-[-10px] group-hover:right-[20px] top-[-10px] w-[150px] h-[150px] rounded-full
        bg-gradient-to-r from-emerald-800 to-emerald-900 opacity-30 blur-[5px] group-hover:blur-[10px]
        transition-all duration-500 will-change-transform
        group-hover:from-emerald-600 group-hover:to-emerald-700
        motion-safe:group-hover:animate-drift2
      "
          />

          <div
            className="
        relative z-10 h-full rounded-2xl border border-white/15
        bg-white/5 backdrop-blur-xl ring-1 ring-white/5 p-6
        shadow-[0_10px_40px_rgba(0,0,0,.35)]
        transform transition-transform duration-300 ease-out will-change-transform
        group-hover:scale-[1.05]
      "
          >
            <div className="absolute top-0 left-0 w-full h-full rounded-2xl bg-gradient-to-b from-emerald-900/50 to-transparent" />
            <div className="flex flex-col items-center justify-center pt-6">
              {collection.imageUrl ? (
                <div className="mb-4 relative">
                  <img
                    src={collection.imageUrl}
                    alt={collection.name}
                    className="
                w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-400/50
                transition-all duration-300 object-cover
                group-hover:border-emerald-400
              "
                  />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl pt-4 pb-4">
                  📦
                </div>
              )}

              <div className="text-center">
                <div className="font-medium">{collection.name}</div>
                <div className="text-xs text-zinc-100">{collection.slug}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
