import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div aria-busy="true">
      <Skeleton className="mb-3 h-4 w-20" /><Skeleton className="mb-8 h-10 w-72" />
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="overflow-hidden rounded-lg border border-border"><Skeleton className="aspect-[16/10] rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-3 w-16" /><Skeleton className="h-6 w-48" /><Skeleton className="h-12" /></div></div>)}
      </div>
    </div>
  );
}
