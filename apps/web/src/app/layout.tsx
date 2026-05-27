import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ReactQueryProvider } from "../lib/react-query";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ToastContainer } from "../components/ui/ToastContainer";
import { SessionInitializer } from "./SessionInitializer";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "ThireNex E-Commerce Store",
  description: "A premium online store experience presenting the best curated products.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans min-h-screen flex flex-col relative selection:bg-primary/30 text-foreground`}>
        {/* Global Colorful Dark Background */}
        <div className="fixed inset-0 -z-50 bg-[#030308] pointer-events-none overflow-hidden">
          {/* Animated Neon Orbs */}
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-violet-700/40 rounded-full mix-blend-screen filter blur-[150px] animate-float" style={{ animationDuration: '6s' }} />
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-fuchsia-700/30 rounded-full mix-blend-screen filter blur-[150px] animate-float" style={{ animationDelay: '2s', animationDuration: '8s' }} />
          <div className="absolute top-[20%] left-[40%] w-[50%] h-[50%] bg-orange-600/20 rounded-full mix-blend-screen filter blur-[150px] animate-float" style={{ animationDelay: '4s', animationDuration: '10s' }} />
          
          {/* Animated Tech Grid Overlay */}
          <div className="absolute inset-[-100%] bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_40%,#000_70%,transparent_100%)] animate-grid-scroll" />
        </div>
        <ReactQueryProvider>
          <SessionInitializer>
            <Navbar />
            <main className="flex-grow flex flex-col">
              {children}
            </main>
            <Footer />
            <ToastContainer />
          </SessionInitializer>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
