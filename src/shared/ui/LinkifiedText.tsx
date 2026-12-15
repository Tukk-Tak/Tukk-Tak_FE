import type { ReactNode } from 'react';

// 글자 속 http(s) 주소를 찾는다. 공백·꺾쇠·따옴표 앞까지를 주소로 본다.
const URL_PATTERN = /https?:\/\/[^\s<>"'`]+/gi;
// 문장 끝에 붙은 문장부호는 주소에 포함하지 않는다. ("https://a.com." → 링크는 "https://a.com")
const TRAILING_PUNCTUATION = /[.,!?;:)\]}]+$/;

function isLinkable(href: string): boolean {
   try {
      const { protocol } = new URL(href);
      return protocol === 'http:' || protocol === 'https:';
   } catch {
      return false;
   }
}

// 사용자가 쓴 글에서 http(s) 주소만 눌러서 열 수 있게 한다. 나머지(javascript: 등)는 글자 그대로 둔다.
// HTML로 해석하지 않고, 새 탭에서 열며 검색 순위·창 접근을 막는다.
export function LinkifiedText({ text }: { text: string }) {
   const nodes: ReactNode[] = [];
   let cursor = 0;

   for (const match of text.matchAll(URL_PATTERN)) {
      const raw = match[0];
      const href = raw.replace(TRAILING_PUNCTUATION, '');
      const start = match.index;
      if (!isLinkable(href)) continue;

      if (start > cursor) nodes.push(text.slice(cursor, start));
      nodes.push(
         <a
            key={start}
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            className="font-medium break-all text-brand-orange underline underline-offset-2 hover:text-brand-orange-hover"
         >
            {href}
         </a>,
      );
      cursor = start + href.length;
   }
   if (cursor < text.length) nodes.push(text.slice(cursor));

   return <>{nodes}</>;
}
