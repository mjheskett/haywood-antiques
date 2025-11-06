import "./globals.css";
import Link from "next/link";
import { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-neutral-900">
        <header className="border-b">
          <nav className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-semibold">
              Haywood Antiques
            </Link>
            <div className="flex items-center gap-6 text-sm">
              <Link href="/store" className="hover:underline">
                Store
              </Link>
              <Link href="/admin" className="hover:underline">
                Admin
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 py-10 text-sm text-neutral-500 border-t">
          © {new Date().getFullYear()} Haywood Antiques. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
