import type { Metadata } from "next";
import "./globals.css";

// Note: using system font stacks instead of next/font/google — this avoids
// a build-time dependency on Google's font servers, keeping the project
// buildable in fully offline / restricted-network environments. Swap in
// next/font/google (e.g. Newsreader + Inter) once deployed, if desired.

export const metadata: Metadata = {
  title: "River Oak Capital Partners",
  description:
    "A private, performance-based operational partnership firm working with founders to build businesses of lasting value.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body
        className="min-h-full flex flex-col"
        style={{
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
