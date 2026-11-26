import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/opsz-italic.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../globals.css";

export const metadata = { title: "Sistema de design", robots: { index: false } };

export default function DesignLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body className="min-h-dvh bg-bg text-text antialiased">{children}</body></html>;
}
