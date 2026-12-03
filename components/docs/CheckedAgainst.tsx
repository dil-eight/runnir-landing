import { RELEASES_URL } from "@/lib/content";
import { DOCS_CHECKED, DOCS_VERSION } from "@/lib/docs-version";

/** The line at the top of every documentation page: which version of the app it describes. */
export function CheckedAgainst() {
  return (
    <p className="text-sm opacity-70">
      Checked against Runnir{" "}
      <a href={`${RELEASES_URL}/tag/${DOCS_VERSION}`}>{DOCS_VERSION}</a> on {DOCS_CHECKED}.
    </p>
  );
}
