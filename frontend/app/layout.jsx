import "./globals.css";

export const metadata = {
  title: "PayrollOS",
  description: "Agent-Controlled Secure Payroll — OWS Native",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 min-h-screen">{children}</body>
    </html>
  );
}
