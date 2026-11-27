import { Spinner } from '@/components/ui/spinner';

export default function Loading() {
  return (
    <div className="flex items-center justify-center py-6">
      <Spinner className="size-6 text-muted-foreground" />
      Loading...
    </div>
  );
}
