import {
  PageHeaderSkeleton,
  PageLoading,
  FieldSkeleton,
} from "@/components/skeletons/page-loading";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** The request-leave page: leave type, dates, the calendar, the reason and the submit button. */
export function NewRequestSkeleton() {
  return (
    <PageLoading name="requests-new" className="mx-auto max-w-2xl">
      <PageHeaderSkeleton />
      <Card className="py-6" aria-hidden>
        <CardContent className="grid gap-6 px-4 sm:px-6">
          <FieldSkeleton label="w-20" />
          <div className="grid gap-3">
            <Skeleton className="h-5 w-24" />
            <div className="grid gap-4 sm:grid-cols-3">
              <FieldSkeleton label="w-20" />
              <FieldSkeleton label="w-20" />
              <FieldSkeleton label="w-16" />
            </div>
          </div>
          <Skeleton className="h-[300px] w-full rounded-lg md:h-[372px]" />
          <Skeleton className="h-4 w-3/4" />
          <div className="grid gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-28 w-full" />
          </div>
          <Skeleton className="h-11 w-full sm:w-40 md:h-9" />
        </CardContent>
      </Card>
    </PageLoading>
  );
}

/** The weekend & holiday work form (a card as wide as the page), before the list under it. */
export function WorkRequestFormSkeleton() {
  return (
    <Card className="mb-8 py-6" aria-hidden>
      <CardContent className="grid gap-4 px-4 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldSkeleton label="w-28" />
          <FieldSkeleton label="w-24" />
        </div>
        <div className="grid gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-[60px] w-full" />
          <Skeleton className="h-[60px] w-full" />
        </div>
        <Skeleton className="h-4 w-3/4" />
        <div className="grid gap-1.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-16 w-full" />
        </div>
        <div className="flex justify-end">
          <Skeleton className="h-11 w-full sm:w-44 md:h-9" />
        </div>
      </CardContent>
    </Card>
  );
}
