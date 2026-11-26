import { markdownToHtml } from "@/lib/markdown";
import { cx } from "@/components/ui";

export function Markdown({ source, className }: { source: string; className?: string }) {
  return <div className={cx("prose-case text-muted [&_strong]:text-text", className)} dangerouslySetInnerHTML={{ __html: markdownToHtml(source) }} />;
}
