import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FilmKu — Stream Movies & Series',
  description: 'Your personal Netflix-like streaming app powered by ValoraFilm providers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-netflix-dark text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
