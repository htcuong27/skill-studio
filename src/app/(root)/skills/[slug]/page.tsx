import Link from "next/link";
import { Sparkles } from "lucide-react";
import { getAllSkillSlugs } from "@/lib/content";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY } from "@/lib/i18n";

interface SkillRedirectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSkillSlugs().map((slug) => ({ slug }));
}

export default async function SkillRedirectPage({
  params,
}: SkillRedirectPageProps) {
  const { slug } = await params;
  const safeSlug = encodeURIComponent(slug);

  const redirectScript = `
(function () {
  try {
    var stored = localStorage.getItem('${LOCALE_STORAGE_KEY}');
    var target = stored === 'vi' ? 'vi' : '${DEFAULT_LOCALE}';
    var hash = window.location.hash || '';
    window.location.replace('/' + target + '/skills/${safeSlug}' + hash);
  } catch (e) {
    window.location.replace('/${DEFAULT_LOCALE}/skills/${safeSlug}');
  }
})();
`;

  return (
    <div className="studio-backdrop flex min-h-screen items-center justify-center px-4 py-16">
      <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
      <noscript>
        <meta
          httpEquiv="refresh"
          content={`0; url=/${DEFAULT_LOCALE}/skills/${safeSlug}`}
        />
      </noscript>

      <div className="studio-card max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-ink">
          Skill Studio
        </h1>
        <p className="mt-2 font-mono text-xs text-ink-subtle">{slug}</p>
        <p className="mt-2 text-sm text-ink-muted">
          Redirecting to the localized skill page…
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href={`/en/skills/${safeSlug}`}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            English
          </Link>
          <Link
            href={`/vi/skills/${safeSlug}`}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            Tiếng Việt
          </Link>
        </div>
      </div>
    </div>
  );
}
