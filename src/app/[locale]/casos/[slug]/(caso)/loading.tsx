import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div aria-busy="true" className="pt-20">
      <Skeleton className="mb-3 h-3 w-40" /><Skeleton className="mb-8 h-1 w-full max-w-reading" />
      <Skeleton className="mb-6 h-20 max-w-reading" />
      <div className="flex max-w-reading flex-col gap-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
    </div>
  );
}
