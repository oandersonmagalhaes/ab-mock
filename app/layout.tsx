import './globals.css';
import { auth } from '@/lib/auth';
import { Providers } from '@/components/Providers';
import Main from '@/components/Main';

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
            <Main session={session}>{children}</Main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
