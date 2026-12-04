import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/shell/AppShell";
import { AlertsProvider } from "@/components/providers/AlertsProvider";
import { AssistantProvider } from "@/components/assistant/AssistantProvider";
import { NotificationsProvider } from "@/components/providers/NotificationsProvider";
import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { ThemeProvider, themeInitScript } from "@/components/providers/ThemeProvider";
import "@/styles/tokens.css";
import "@/styles/app.css";
import "@/styles/shell-profile.css";
import "@/styles/viz.css";
import "@/styles/produtor.css";
import "@/styles/analista.css";
import "@/styles/admin.css";
import "@/styles/conta.css";
import "@/styles/login.css";
import "@/styles/assistant.css";

export const metadata: Metadata = {
  title: { default: "Vale Sensing", template: "%s · Vale Sensing" },
  description: "Inteligência de dados no Vale do São Francisco — painéis de demonstração do perímetro irrigado.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ThemeProvider>
          <AlertsProvider>
            <ProfileProvider>
              <NotificationsProvider>
                <AssistantProvider>
                  <AppShell>{children}</AppShell>
                </AssistantProvider>
              </NotificationsProvider>
            </ProfileProvider>
          </AlertsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
