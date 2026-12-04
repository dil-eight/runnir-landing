import { fullText } from "@/lib/markdown";

export const dynamic = "force-static";

export async function GET() {
  return new Response(await fullText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
