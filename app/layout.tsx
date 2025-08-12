import './globals.css';

export const metadata = {
  title: "ABMock",
  description: "A developer mock API management tool",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-zinc-950 text-zinc-100">{children}</body>
    </html>
  );
}
