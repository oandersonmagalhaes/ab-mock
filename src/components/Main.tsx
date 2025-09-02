'use client';
import { FiAlertOctagon } from 'react-icons/fi';
import { UserMenu } from './UserMenu';
import { usePathname } from 'next/navigation';

export default function Main({
  session,
  children,
}: {
  session: any;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return session ? (
    <>
      <header className="fixed z-50 w-screen border-b border-zinc-800 bg-zinc-800/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between text-zinc-100">
          <a href="/">
            <div className="flex flex-row items-center">
              <img src="/logo.png" alt="AB" className="h-10" />
              <h1 className="text-lg font-semibold text-emerald-300">Mock</h1>
            </div>
          </a>
          <UserMenu session={session} />
        </div>
      </header>
      <div className="pt-16"></div>
      {children}
    </>
  ) : pathname.startsWith('/auth/sign') ? (
    <>{children}</>
  ) : (
    <>
      <div className="pt-16"></div>
      <main className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-center text-zinc-100">
          <FiAlertOctagon className="mx-auto mb-4 text-6xl text-emerald-300" />
          <h2 className="text-2xl font-semibold mb-2">Unauthorized</h2>
          <p className="mb-4">You must sign in to continue. Redirecting...</p>
          <a href="/auth/signin" className="text-emerald-300 underline">
            Go to sign in
          </a>
        </div>
      </main>
    </>
  );
}
