# 썸톡 | React Native 모바일 앱

주변 회원 탐색, 개인·모임 채팅, 피드, 신고와 인앱 결제를 제공한 소셜 앱입니다. 기획부터 모바일 앱, Spring Boot 서버, AWS 인프라, 스토어 출시와 운영까지 혼자 맡았습니다.

2024년 12월부터 2026년 3월까지 운영했습니다. 등록 회원은 2,000명 이상이었고 App Store 누적 다운로드는 약 9,100회였습니다.

[백엔드 구현과 성능 실험](https://github.com/grssst/portfolio-ssumtalk-server) · [앱 소스](HotTalkClient-main/app)

## 운영 경험

유사한 앱이 많다는 이유로 스토어 심사가 반려돼 관심사별 모임 기능을 추가하고 재심사를 통과했습니다. 피드 도배와 신고에 대응하면서 운영 기준을 보완했습니다. 지역별로 활동하는 회원 수가 달라 가까운 범위부터 탐색하고 결과가 부족할 때 검색 범위를 넓혔습니다.

## 서비스 종료 후 개선

| 문제 | 앱에서 바꾼 동작 | 코드 |
|---|---|---|
| 구매 계정 확인 | 서버에서 받은 계정 식별자를 Android·iOS 구매 요청에 전달합니다. 서버는 구매 계정이 없거나 일치하지 않으면 자동 지급을 거부합니다. | [결제 화면](HotTalkClient-main/app/CashScreen.js) |
| 실시간 채팅 누락 | 방 접속 시와 30초마다 저장 내역을 대조합니다. 직전 확인 지점까지 페이지를 읽고 저장 키로 중복을 제거합니다. | [병합 로직](HotTalkClient-main/src/chatRecovery.js) |
| 동일 거리 회원 누락 | 다음 페이지 요청에 마지막 회원 ID를 포함해 서버가 같은 거리 안에서도 순서를 구분하도록 했습니다. | [주변 회원 화면](HotTalkClient-main/app/%28tabs%29/nearby.js) |

[개인 채팅](HotTalkClient-main/app/ChattingScreen.js)과 [모임 채팅](HotTalkClient-main/app/ChattingMeetingScreen.js)은 같은 복구 로직을 사용합니다. 주기 조회에는 추가 읽기 비용이 들고 네트워크 장애 중에는 반영이 지연될 수 있습니다.

## 복구 테스트

Node.js 20 이상에서 저장소 루트를 기준으로 실행합니다. 외부 서비스 연결이나 앱 빌드 없이 실행할 수 있습니다.

```bash
node --test HotTalkClient-main/scripts/chatRecovery.test.cjs HotTalkClient-main/scripts/chatAuth.test.cjs
```

- 여러 페이지의 누락분과 실시간 수신분을 합쳤을 때 중복과 순서 확인
- 조회 실패 후 재시도 및 채팅 화면 종료 후 늦은 응답 무시

서버 간 WebSocket 전달은 백엔드 저장소에서 별도로 검증했습니다. 실제 단말 결제, 푸시 수신, 네트워크 복구 전 과정은 추가 확인이 필요합니다.

## 실행 범위

서비스는 종료됐습니다. 공개 코드는 포트폴리오 검토와 로직 재현을 위한 소스입니다. 앱 프로젝트는 `HotTalkClient-main`에 있습니다. 전체 앱 실행에는 별도 API 서버, Expo 설정, 플랫폼별 OAuth 및 Firebase 등록과 서명 설정이 필요합니다. 로컬 설정은 [app.json](HotTalkClient-main/app.json)의 `extra`를 기준으로 구성합니다. 서버용 비밀 키는 앱에 넣지 않습니다.

## 채팅 연결 권한

연결과 재연결 직전에 저장소에서 토큰을 읽어 STOMP CONNECT 헤더에 보냅니다. 서버는 토큰으로 발신자를 정하고 방 참여 여부를 확인합니다. 새 서버와 함께 적용해야 합니다. 로컬 테스트는 헤더 생성과 메시지 병합을 검증하며 실제 단말 연결은 포함하지 않습니다.
