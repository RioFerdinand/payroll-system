// Lokasi: src/app/layout.tsx
import "./globals.css";

export const metadata = {
  title: "Payroll Management System",
  description: "Payroll Management System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50">
        {children} 
      </body>
    </html>
  );
}