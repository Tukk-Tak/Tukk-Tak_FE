// SSE(Server-Sent Events) 응답 본문을 읽어 메시지로 나눈다.
// 서버는 이런 글자를 흘려보낸다. 빈 줄이 메시지 하나의 끝이다.
//
//   event: notification
//   data: {"id":1,...}
//
// - 줄 끝은 \n, \r\n, \r 모두 가능하다.
// - ':'로 시작하는 줄은 연결을 유지하려고 보내는 주석이라 무시한다.
// - data가 여러 줄이면 줄바꿈으로 이어 붙인다. event가 없으면 'message'이다.

export interface SseMessage {
   event: string;
   data: string;
}

// 본문이 끝나거나(서버가 연결을 닫음) 읽다가 실패(네트워크 끊김, 취소)할 때까지 메시지가 올 때마다 onMessage를 부른다.
// 서버가 닫으면 정상적으로 끝나고(resolve), 읽는 중 오류가 나면 던진다.
export async function readSse(
   body: ReadableStream<Uint8Array>,
   onMessage: (message: SseMessage) => void,
): Promise<void> {
   const reader = body.getReader();
   // stream: true로 읽어야 글자(한글 3바이트)가 조각 사이에서 잘려도 깨지지 않는다.
   const decoder = new TextDecoder();
   let buffer = '';
   let event = '';
   let data: string[] = [];

   const dispatch = () => {
      if (data.length > 0) onMessage({ event: event || 'message', data: data.join('\n') });
      event = '';
      data = [];
   };

   const handleLine = (line: string) => {
      if (line === '') {
         dispatch();
         return;
      }
      if (line.startsWith(':')) return;

      const colon = line.indexOf(':');
      const field = colon === -1 ? line : line.slice(0, colon);
      let value = colon === -1 ? '' : line.slice(colon + 1);
      // 콜론 바로 뒤의 공백 하나는 구분용이라 값이 아니다.
      if (value.startsWith(' ')) value = value.slice(1);

      if (field === 'event') event = value;
      else if (field === 'data') data.push(value);
   };

   try {
      for (;;) {
         const { done, value } = await reader.read();
         if (done) break;

         buffer += decoder.decode(value, { stream: true });

         // 완성된 줄을 모두 꺼내고, 줄 끝이 아직 안 온 나머지는 다음 조각을 기다린다.
         const lineEnd = /\r\n|\n|\r/g;
         let consumed = 0;
         let match: RegExpExecArray | null;
         while ((match = lineEnd.exec(buffer)) !== null) {
            // 조각이 \r에서 끝났다면 다음 조각이 \n으로 시작해 \r\n일 수 있으니, 그 줄은 다음에 처리한다.
            if (match[0] === '\r' && match.index + 1 === buffer.length) break;
            handleLine(buffer.slice(consumed, match.index));
            consumed = match.index + match[0].length;
         }
         buffer = buffer.slice(consumed);
      }
   } finally {
      // 읽기를 마치거나 실패했을 때 연결을 확실히 닫는다. (이미 닫힌 경우의 오류는 무시한다.)
      void reader.cancel().catch(() => undefined);
   }
}
