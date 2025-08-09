import './globals.css';

export const metadata = {
  title: 'Mock Admin',
  description: 'Mockoon-like admin in Next.js',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-zinc-950 text-zinc-100">{children}</body>
    </html>
  );
}
