import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JanSuno AI — Indian Citizen Grievance Detection & Drafting",
  description: "An AI-powered Indian citizen grievance detection, classification, and drafting platform powered by Sarvam AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-sky-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}

