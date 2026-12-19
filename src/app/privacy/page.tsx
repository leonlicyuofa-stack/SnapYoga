import type { Metadata } from 'next';
import PublicPage from '@/components/public-site/PublicPage';
import { privacyHtml } from '@/components/public-site/content';

export const metadata: Metadata = {
  title: 'SnapYoga Privacy Policy and Terms of Use',
  description: 'SnapYoga Privacy Policy and Terms of Use.',
};

export default function PrivacyPage() {
  return <PublicPage html={privacyHtml} />;
}
