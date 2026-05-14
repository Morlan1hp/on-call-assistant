import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'On-Call 助手 | SOP 知识检索平台',
    template: '%s | On-Call 助手',
  },
  description:
    '100 份 SOP 文档覆盖 40+ 技术部门，支持关键词搜索、语义检索和 AI Agent 智能排障。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
