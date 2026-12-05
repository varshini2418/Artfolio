import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ArtfolioProvider } from "@/context/ArtfolioContext";
import { getServerSupabaseEnv } from "@/lib/supabase/server-env";

export const metadata: Metadata = {
  title: "Artfolio – Showcase, discover, learn",
  appleWebApp: {
    capable: true,
    title: "Artfolio",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const env = getServerSupabaseEnv();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content="#8D6B94" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700&family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700&family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=JSON.parse(localStorage.getItem("af")).theme;document.documentElement.dataset.theme=(t=="dark"||t=="night")?"dark":"light"}catch(e){}',
          }}
        />
      </head>
      <body>
        <ArtfolioProvider supabaseConfig={{ url: env.url, key: env.key }}>
          <AppShell>{children}</AppShell>
        </ArtfolioProvider>
      </body>
    </html>
  );
}
