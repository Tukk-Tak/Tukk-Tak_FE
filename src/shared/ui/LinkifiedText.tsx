import type { ReactNode } from 'react';

// 글자 속 http(s) 주소를 찾는다. 공백·꺾쇠·따옴표 앞까지를 주소로 본다.
const URL_PATTERN = /https?:\/\/[^\s<>"'`]+/gi;
// 문장 끝에 붙은 문장부호는 주소에 포함하지 않는다. ("https://a.com." → 링크는 "https://a.com")
const TRAILING_PUNCTUATION = /[.,!?;:]$/;
const CLOSING_BRACKETS: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

// 주소 끝의 문장부호와, 짝이 없는 닫는 괄호를 뗀다.
// 주소 안에서 짝이 맞는 괄호는 주소의 일부라 남긴다. (".../Function_(mathematics)" → 그대로,
// "(https://a.com/x)." → "https://a.com/x")
function trimUrlEnd(raw: string): string {
   let end = raw.length;
   while (end > 0) {
      const last = raw[end - 1];
      if (TRAILING_PUNCTUATION.test(last)) {
         end -= 1;
         continue;
      }
      const open = CLOSING_BRACKETS[last];
      if (open) {
         const body = raw.slice(0, end);
         const opens = body.split(open).length - 1;
         const closes = body.split(last).length - 1;
         if (closes > opens) {
            end -= 1;
            continue;
         }
      }
      break;
   }
   return raw.slice(0, end);
}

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
      const href = trimUrlEnd(raw);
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
