import type { Metadata } from 'next';
import PublicPage from '@/components/public-site/PublicPage';
import SignedInRedirect from '@/components/public-site/SignedInRedirect';
import { homeHtml } from '@/components/public-site/content';

export const metadata: Metadata = {
  title: 'SnapYoga — AI feedback for your yoga poses',
  description:
    'SnapYoga gives AI feedback on your yoga poses. Upload a short video and get a score, the areas to work on and the one thing to fix first.',
};

// Public landing page. The app's welcome screen now lives at /welcome.
export default function LandingPage() {
  return (
    <>
      <SignedInRedirect />
      <PublicPage html={homeHtml} />
    </>
  );
}
