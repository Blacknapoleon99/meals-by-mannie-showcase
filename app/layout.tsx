import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ClientLayout from "./client-layout";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'MealsByMannie - Premium Meal Delivery Service',
  description: 'Fresh, chef-prepared meals delivered weekly to your door. Healthy eating made simple and delicious by Mannie.',
  authors: [{ name: 'MealsByMannie' }],
  openGraph: {
    title: 'MealsByMannie - Premium Meal Delivery Service',
    description: 'Fresh, chef-prepared meals delivered weekly to your door. Healthy eating made simple and delicious by Mannie.',
    type: 'website',
    images: ['/MealsByMannie.png'], // Changed to use your local logo
  },
  twitter: {
    card: 'summary_large_image',
    site: '@mealsbymannie',
    images: ['/MealsByMannie.png'], // Changed to use your local logo
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
