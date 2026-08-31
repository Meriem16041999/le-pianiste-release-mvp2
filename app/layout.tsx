import "./globals.css";

export const metadata = {
  title: "Le Pianiste — Autorisations",
  description: "MVP terrain pour recueillir les autorisations de diffusion"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
