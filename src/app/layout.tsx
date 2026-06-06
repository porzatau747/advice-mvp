import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'แอดไวซ์ช่วยเลือก',
  description: 'Advice Match & Service Hub สำหรับ Advice สามร้อยยอด',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
