import React from 'react';
import '../styles/globals.css';

export interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <div className="min-h-screen bg-[#fcfcfd] flex flex-col text-neutral-900 font-sans-ui selection:bg-[#c8102e] selection:text-white">
      {children}
    </div>
  );
}
