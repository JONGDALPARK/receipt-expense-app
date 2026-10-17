영수증 자동정리 앱 v3

기능
- 휴대폰 카메라 촬영
- 갤러리 영수증 최대 30장 선택
- CLOVA OCR로 한글 영수증 읽기
- 날짜 / 시간 / 사용처 / 결제금액 후보 추출
- 주유소→차량유지비, 식당→식대, 편의점→식대/소모품 등 자동분류
- 불확실한 영수증은 '확인 필요' 표시
- 결과 직접 수정
- 시간순 자동 정렬
- 이번 달 합계
- Excel 다운로드

실행
1) Node.js 18 이상 설치
2) 압축 해제 폴더에서 npm install
3) 서버 환경변수 설정
   CLOVA_OCR_URL=OCR Invoke URL
   CLOVA_OCR_SECRET=Secret Key
4) npm start
5) 브라우저에서 http://localhost:3000

웹 배포
Node.js를 지원하는 HTTPS 호스팅에 올리고 위 두 환경변수를 서버 설정에 등록합니다.
Secret Key는 index.html이나 휴대폰에 넣지 마세요.

참고
OCR 결과는 저장 전에 확인하는 것을 권장합니다. 특히 영수증 합계와 실제 카드 승인금액이 다른 경우가 있을 수 있습니다.
