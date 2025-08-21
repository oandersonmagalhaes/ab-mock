import Link from 'next/link';
import Card from './Card';

export default function CollectionCard({
  children,
  href,
  onClick,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={`${href || '#'}`} className="flex" onClick={onClick}>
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

          <Card>{children}</Card>
          <div className="absolute top-0 left-0 w-full h-full rounded-2xl bg-gradient-to-b from-emerald-900/50 to-transparent" />
        </div>
      </div>
    </Link>
  );
}
