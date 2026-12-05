import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import { ToastProvider } from "@/lib/toast";

export const metadata: Metadata = {
  title: {
    default: "grippy — a quieter way to get things done",
    template: "%s · grippy",
  },
  description:
    "A calm, color-coded todo app. Capture the day, keep the streak, and let the rest wait.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f1ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0e" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){var theme="light";try{var stored=localStorage.getItem("grippy.theme");if(stored==="light"||stored==="dark"){theme=stored;}else if(window.matchMedia("(prefers-color-scheme: dark)").matches){theme="dark";}}catch(error){}var root=document.documentElement;root.dataset.theme=theme;root.style.colorScheme=theme;var color=theme==="dark"?"#0f0f0e":"#f3f1ea";var metas=document.querySelectorAll('meta[name="theme-color"]');for(var index=0;index<metas.length;index+=1){metas[index].setAttribute("content",color);}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
