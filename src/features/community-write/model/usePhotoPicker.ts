import { useCallback, useEffect, useRef, useState } from 'react';
import { compressImage } from '@/shared/lib/compressImage';
import { PHOTO_MAX_BYTES, validatePhoto, type PhotoErrorCode } from './validation';

export interface PhotoError {
   code: PhotoErrorCode;
   name: string;
   size: number;
}

interface PhotoState {
   file: File | null;
   previewUrl: string | null;
   // 올릴 수 없는 파일(형식·용량)이라 고르자마자 거른 경우
   error: PhotoError | null;
}

const EMPTY: PhotoState = { file: null, previewUrl: null, error: null };

// 사진 한 장을 고르고(선택·끌어놓기), 형식과 용량을 검사해서 파일과 미리보기 주소를 관리한다.
// 고른 사진은 줄여서(compressImage) 쓴다. 미리보기와 등록 모두 줄인 사진이다.
// 사진은 여기서 서버로 올리지 않는다. 글을 등록할 때 글과 함께 한 번에 보낸다.
// - 올릴 수 없는 파일을 고르면 이전 사진은 비우고 오류 상태가 된다. (오류 화면과 등록 가능 여부가 어긋나지 않게)
// - 줄이는 동안(preparing)에는 등록하지 못하게 한다. 이전 사진이 대신 올라가지 않게 하려는 것이다.
export function usePhotoPicker() {
   const [state, setState] = useState<PhotoState>(EMPTY);
   const [preparing, setPreparing] = useState(false);
   const urlRef = useRef<string | null>(null);
   // 줄이는 사이에 다른 사진을 고르거나 지우면, 그 전에 고른 사진의 결과는 버린다.
   const requestRef = useRef(0);

   // 미리보기 주소는 메모리를 잡고 있으므로 바뀌거나 화면을 떠날 때 반드시 해제한다.
   const revoke = useCallback(() => {
      if (urlRef.current) {
         URL.revokeObjectURL(urlRef.current);
         urlRef.current = null;
      }
   }, []);

   useEffect(
      () => () => {
         // 화면을 떠난 뒤에 끝난 줄이기 결과는 쓰지 않는다. (미리보기 주소가 해제되지 않고 남는 것을 막는다.)
         requestRef.current += 1;
         revoke();
      },
      [revoke],
   );

   const select = useCallback(
      async (file: File) => {
         const request = ++requestRef.current;
         const code = validatePhoto(file);
         if (code) {
            revoke();
            setPreparing(false);
            setState({ ...EMPTY, error: { code, name: file.name, size: file.size } });
            return;
         }

         setPreparing(true);
         const compressed = await compressImage(file);
         if (request !== requestRef.current) return;
         setPreparing(false);
         revoke();

         if (compressed.size > PHOTO_MAX_BYTES) {
            setState({
               ...EMPTY,
               error: { code: 'compressedSize', name: file.name, size: compressed.size },
            });
            return;
         }
         const previewUrl = URL.createObjectURL(compressed);
         urlRef.current = previewUrl;
         setState({ ...EMPTY, file: compressed, previewUrl });
      },
      [revoke],
   );

   const remove = useCallback(() => {
      requestRef.current += 1;
      revoke();
      setPreparing(false);
      setState(EMPTY);
   }, [revoke]);

   return { ...state, preparing, select, remove };
}
