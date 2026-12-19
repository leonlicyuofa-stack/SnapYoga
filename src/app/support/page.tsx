import type { Metadata } from 'next';
import PublicPage from '@/components/public-site/PublicPage';
import { supportHtml } from '@/components/public-site/content';

export const metadata: Metadata = {
  title: 'SnapYoga Support',
  description: 'Contact SnapYoga support and find answers to common questions.',
};

export default function SupportPage() {
  return <PublicPage html={supportHtml} />;
}
