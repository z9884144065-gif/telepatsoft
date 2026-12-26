
import './globals.css';
import ThemeToggle from '../components/ThemeToggle';

export const metadata = {
  title: 'IQAcadem — Нейро-академия',
  description:
    'Интеллектуальная образовательная платформа с ИИ-преподавателями, интерактивными уроками и практическими проектами.',
  applicationName: 'IQAcadem',
  keywords: [
    'IQAcadem',
    'нейро-академия',
    'онлайн-обучение',
    'искусственный интеллект',
    'ИИ-преподаватели',
    'программирование',
    'образование',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <main className="min-h-screen">
          {children}
        </main>

        <div className="fixed bottom-4 right-4 z-[100]">
          <ThemeToggle />
        </div>
      </body>
    </html>
  );
}
