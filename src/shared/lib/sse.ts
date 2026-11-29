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

// 서버가 줄바꿈이나 빈 줄 없이 데이터를 계속 보내도 메모리가 끝없이 늘지 않게 하는 상한이다. (글자 수 기준)
// 정상 알림 하나는 수백 글자라서 넉넉하게 잡았다.
// 줄 하나가 이 길이를 넘거나, 빈 줄이 오기 전까지 쌓인 data가 이벤트 상한을 넘으면 읽기를 끝내고 오류를 던진다.
const MAX_LINE_LENGTH = 64 * 1024;
const MAX_EVENT_SIZE = 256 * 1024;

// 상한을 넘어 읽기를 끝냈을 때의 오류. 호출한 쪽은 연결 실패와 똑같이 다룬다.
export class SseLimitError extends Error {
   constructor() {
      super('알림 연결이 보낸 데이터가 너무 커서 연결을 닫았어요');
   }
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
   // 직전 조각이 \r에서 끝났는지. 그러면 다음 조각이 \n으로 시작할 때 그 \n은 \r\n의 나머지라서 건너뛴다.
   let skipLf = false;
   // 지금 쌓이고 있는 이벤트의 data 글자 수 (빈 줄이 와서 이벤트가 끝나면 0으로 돌아간다.)
   let eventSize = 0;

   const dispatch = () => {
      if (data.length > 0) onMessage({ event: event || 'message', data: data.join('\n') });
      event = '';
      data = [];
      eventSize = 0;
   };

   const handleLine = (line: string) => {
      if (line.length > MAX_LINE_LENGTH) throw new SseLimitError();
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

      if (field === 'event') {
         event = value;
      } else if (field === 'data') {
         // 줄바꿈으로 이어 붙을 몫(1)까지 센다. 짧은 data 줄만 끝없이 보내도 상한에서 멈춘다.
         eventSize += value.length + 1;
         if (eventSize > MAX_EVENT_SIZE) throw new SseLimitError();
         data.push(value);
      }
   };

   try {
      for (;;) {
         const { done, value } = await reader.read();
         if (done) break;

         let text = decoder.decode(value, { stream: true });
         if (skipLf && text.length > 0) {
            if (text.startsWith('\n')) text = text.slice(1);
            skipLf = false;
         }
         buffer += text;

         // 완성된 줄을 모두 꺼내고, 줄 끝이 아직 안 온 나머지는 다음 조각을 기다린다.
         // \r도 그것만으로 줄 끝이라서 바로 처리한다. (서버가 \r만 쓰고 더 보내지 않아도 완성된 이벤트가 전달되게 한다.)
         const lineEnd = /\r\n|\n|\r/g;
         let consumed = 0;
         let match: RegExpExecArray | null;
         while ((match = lineEnd.exec(buffer)) !== null) {
            handleLine(buffer.slice(consumed, match.index));
            consumed = match.index + match[0].length;
            // 조각이 \r에서 끝났다면 다음 조각의 첫 \n은 \r\n의 나머지이다.
            if (match[0] === '\r' && consumed === buffer.length) skipLf = true;
         }
         buffer = buffer.slice(consumed);
         // 줄 끝이 오지 않은 채 쌓인 나머지가 상한을 넘으면 더 기다리지 않는다.
         if (buffer.length > MAX_LINE_LENGTH) throw new SseLimitError();
      }
   } finally {
      // 읽기를 마치거나 실패했을 때 연결을 확실히 닫는다. (이미 닫힌 경우의 오류는 무시한다.)
      void reader.cancel().catch(() => undefined);
   }
}
