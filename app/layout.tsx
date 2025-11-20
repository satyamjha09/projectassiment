
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Next.js REST Client',
  description: 'A Postman-like API tool built with Next.js',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <script src="https://cdn.tailwindcss.com"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            'primary': '#0ea5e9', // sky-500
            'secondary': '#64748b', // slate-500
            'base-100': '#0f172a', // slate-900
            'base-200': '#1e293b', // slate-800
            'base-300': '#334155', // slate-700
            'base-content': '#e2e8f0', // slate-200
            'success': '#22c55e', // green-500
            'warning': '#f59e0b', // amber-500
            'error': '#ef4444', // red-500
          }
        }
      }
    }
  `,
          }}
        />
      </head>
      <body className="bg-base-100 text-base-content antialiased">
        {children}
      </body>
    </html>
  );
}
