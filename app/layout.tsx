import './globals.css';
import { auth } from '@/lib/auth';
import { UserMenu } from '@/components/UserMenu';

export const metadata = {
  title: 'ABMock',
  description: 'A developer mock API management tool',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-zinc-950 text-zinc-100">
        {session && (
          <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur">
            <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
              <h1 className="text-lg font-semibold text-emerald-300">ABMock</h1>
              <UserMenu session={session} />
            </div>
          </header>
        )}
        {children}
      </body>
    </html>
  );
}
