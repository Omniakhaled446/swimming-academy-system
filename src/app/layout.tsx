import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/shared/Toast";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Swimming Academy Dashboard",
  description: "Admin & Academy Management System",
};

const themeInitScript = `
(function () {
  try {
    var storageKey = "academy-theme";
    var saved = localStorage.getItem(storageKey);
    var isDark = saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }

    var langKey = "swimming-academy-lang";
    var savedLang = localStorage.getItem(langKey);
    var lang = savedLang === "en" || savedLang === "ar" ? savedLang : "ar";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${cairo.variable} ${inter.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased transition-colors duration-200 dark:bg-[#070d19] dark:text-slate-100">
        <LanguageProvider>
          <ToastProvider>{children}</ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
