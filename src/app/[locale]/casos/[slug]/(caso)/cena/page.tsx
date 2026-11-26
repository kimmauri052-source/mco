import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { SceneView } from "@/components/case/views";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  return <FreePage ctx={ctx} kicker={ctx.t("scene.kicker")} title={ctx.t("scene.title")} lead={ctx.t("scene.lead")}><SceneView ctx={ctx} /></FreePage>;
}
