import "./globals.css";
import ThemeToggle from "../components/ThemeToggle";
import LanguageProvider from "../components/LanguageProvider";

export const metadata = {
  title: "IQAcadem — Нейро-академия",
  description:
    "Интеллектуальная образовательная платформа с ИИ-преподавателями, интерактивными уроками и практическими проектами.",
  applicationName: "IQAcadem",
  keywords: [
    "IQAcadem",
    "нейро-академия",
    "онлайн-обучение",
    "искусственный интеллект",
    "образование",
    "программирование",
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
        <LanguageProvider>
          <main className="min-h-screen">
            {children}
          </main>
        </LanguageProvider>

        <div className="fixed bottom-4 right-4 z-[100]">
          <ThemeToggle />
        </div>
      </body>
    </html>
  );
}
