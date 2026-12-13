import { ExternalLink as ExternalLinkIcon } from 'lucide-react';
import { isHttpUrl } from '@/entities/block';

// 새 탭으로 여는 주소. http(s)가 아닌 값은 누를 수 없게 글자로만 보여 준다. 길면 말줄임으로 줄인다.
export function ExternalLink({ url }: { url: string }) {
   if (!url) return <>-</>;
   const label = url.replace(/^https?:\/\//, '');
   if (!isHttpUrl(url)) {
      return (
         <span className="block truncate" title={url}>
            {label}
         </span>
      );
   }
   return (
      <a
         href={url}
         target="_blank"
         rel="noopener noreferrer"
         title={url}
         className="text-brand-orange inline-flex max-w-full items-center gap-1.5 font-bold hover:underline"
      >
         <span className="truncate">{label}</span>
         <ExternalLinkIcon aria-hidden className="size-3.5 shrink-0" />
         <span className="sr-only">(새 탭에서 열림)</span>
      </a>
   );
}
