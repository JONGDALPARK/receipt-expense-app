# AI VILLA AUCTION v3.0 Worker
PC에서 Node.js 설치 후 이 폴더(worker-backend)를 다운로드하고 터미널에서 실행:
npx wrangler login
npx wrangler deploy
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put APP_TOKEN
APP_TOKEN은 비밀번호 관리자에서 생성한 32자 이상의 무작위 토큰 사용. 공개 GitHub, 채팅에 입력 금지.
배포된 https://...workers.dev 주소를 앱에 입력하고 APP_TOKEN을 분석할 때 입력. 토큰은 메모리에만 유지.
OpenAI API 결제 설정 필요. 프로젝트별 사용량 및 알림 설정 권장. rate limit은 Cloudflare 위치별 분당 3회이며 전체 비용 상한이 아님.
사진은 전송 동의 후 OpenAI로 전송. store:false는 응답 저장 방지 설정이며 제공자 데이터 보존 정책은 별도.
사진은 구조 안전 확정용이 아님. 공사 물량·단가는 직접 확인.