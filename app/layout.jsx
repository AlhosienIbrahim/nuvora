import { GeistSans } from "geist/font/sans";
import Navbar from "@/components/layout/Navbar";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import FloatingChatButton from "@/components/ui/FloatingChatButton";

export const metadata = {
  title: "Nuvora",
  description: "E-commerce Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={GeistSans.className}>
        <AuthProvider>
          <Navbar />
          <FloatingChatButton />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
