import './globals.css';
import { auth } from '@/lib/auth';
import { UserMenu } from '@/components/UserMenu';
import { Providers } from '@/components/Providers';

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
      <head>
        <link rel="icon" href="/logo.png" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0f172a" />
        <meta
          name="description"
          content="A developer mock API management tool"
        />
        <link rel="icon" type="image/png" href="/logo.png" />
      </head>
      <body>
        <Providers>
          <div className="min-h-screen min-w-screen bg-gradient-to-bl from-emerald-900/50 to-black-900">
            {session && (
              <>
                <header className="fixed z-50 w-screen border-b border-zinc-800 bg-zinc-800/50 backdrop-blur">
                  <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between text-zinc-100">
                    <a href="/">
                      <div className="flex flex-row items-center">
                        <img src="/logo.png" alt="AB" className="h-10" />
                        <h1 className="text-lg font-semibold text-emerald-300">
                          Mock
                        </h1>
                      </div>
                    </a>
                    <UserMenu session={session} />
                  </div>
                </header>
                <div className="pt-16"></div>
              </>
            )}
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
