
import './globals.css';
import ThemeToggle from '../components/ThemeToggle';

export const metadata = {
  title: 'IQAcadem — Нейро-академия',
  description: 'Футуристичная платформа обучения с ИИ-учителями',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className="dark">
      <body className="min-h-screen antialiased">
        <div className="fixed right-4 top-4 z-[100]">
          <ThemeToggle />
        </div>

        {children}
      </body>
    </html>
  );
}
