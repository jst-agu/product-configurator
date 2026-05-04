import "./globals.css";

export const metadata = {
  title: "AirFlex Custom Sneaker",
  description: "A premium sneaker configurator experience.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-zinc-950">
        {children}
      </body>
    </html>
  );
}
