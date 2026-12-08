import { Button } from '@/shared/ui/Button';

export function LoadError({ message, onRetry }: { message: string | null; onRetry: () => void }) {
   return (
      <div
         role="alert"
         className="border-brand-line flex flex-col items-center rounded-2xl border bg-white px-4 py-10 text-center"
      >
         <p className="text-sm text-black/60">{message}</p>
         <Button variant="outline" size="field" onClick={onRetry} className="mt-5">
            다시 시도
         </Button>
      </div>
   );
}
