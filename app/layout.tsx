import './globals.css';

export const metadata = {
  title: 'IQAcadem — Нейро-академия',
  description: 'Футуристичная платформа обучения с ИИ-учителями',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
