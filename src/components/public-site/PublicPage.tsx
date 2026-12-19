import { publicCss } from './content';

/**
 * Renders one of the public marketing pages (/, /support, /privacy).
 * These pages are server-rendered and need no sign-in, so Apple's reviewers
 * and anyone else can read them. The markup lives in ./content.ts.
 */
export default function PublicPage({ html }: { html: string }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600&display=swap"
      />
      <style dangerouslySetInnerHTML={{ __html: publicCss }} />
      <div className="sy-public" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
