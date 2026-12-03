import { LegalArticle } from "@/components/LegalArticle";
import { SiteShell } from "@/components/SiteShell";
import { current } from "@/lib/legal";
import { legalMetadata } from "@/lib/legal/meta";

const doc = current("privacy");

export const metadata = legalMetadata(doc, "/privacy");

export default function Page() {
  return (
    <SiteShell>
      <LegalArticle doc={doc} />
    </SiteShell>
  );
}
