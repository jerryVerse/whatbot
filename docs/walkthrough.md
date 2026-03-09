# 대화 내역 기능 + JWT 인증 적용 완료

## 변경 사항

### 신규 파일

| 파일 | 설명 |
|------|------|
| [auth.ts](file:///d:/ChatbotWorks/WhatBot/server/utils/auth.ts) | JWT 토큰 검증 유틸 (`getUserFromEvent`, `requireAuth`) |
| [history.get.ts](file:///d:/ChatbotWorks/WhatBot/server/api/chat/history.get.ts) | 대화 목록 조회 API (JWT에서 staffno 자동 추출) |
| [messages.get.ts](file:///d:/ChatbotWorks/WhatBot/server/api/chat/messages.get.ts) | 특정 msgbr의 메시지 조회 API |

### 수정 파일

| 파일 | 변경 내용 |
|------|-----------|
| [login.post.ts](file:///d:/ChatbotWorks/WhatBot/server/api/auth/login.post.ts) | JWT payload에 `staffno` 추가 |
| [index.post.ts](file:///d:/ChatbotWorks/WhatBot/server/api/chat/index.post.ts) | body의 `userId` 대신 JWT에서 staffno 추출 |
| [chat.vue](file:///d:/ChatbotWorks/WhatBot/pages/admin/chat.vue) | 하드코딩 userId 제거, 사이드바 대화 내역 표시 |

## 인증 흐름

```mermaid
sequenceDiagram
    participant U as 사용자
    participant F as Frontend (chat.vue)
    participant A as API Server
    participant DB as Database

    U->>F: 로그인
    F->>A: POST /api/auth/login
    A->>DB: staffmst 조회
    DB-->>A: staffno, Sid, Name...
    A-->>F: JWT(staffno 포함) + user 정보

    U->>F: 대화 목록 요청
    F->>A: GET /api/chat/history (cookie: auth_token)
    A->>A: JWT에서 staffno 추출
    A->>DB: msgmst WHERE staffno=? GROUP BY msgbr
    DB-->>A: 대화 목록
    A-->>F: JSON 배열

    U->>F: 메시지 전송
    F->>A: POST /api/chat (cookie: auth_token)
    A->>A: JWT에서 staffno 추출
    A->>DB: INSERT msgmst (staffno=추출값)
```
