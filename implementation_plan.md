# WhatBot 개발 계획서

`supervise-plan.md`의 요구사항을 바탕으로 수립된 상세 개발 계획입니다.

## 목표
MariaDB와 ChromaDB, 그리고 LangChain을 활용하여 운영자를 위한 맞춤형 AI 챗봇 시스템을 구축합니다. 최고 운영자는 AI 모델과 RAG 데이터를 관리하고, 일반 운영자는 부서별 정보 및 회원/주문 정보를 조회하며 AI와 대화할 수 있습니다.

## 사용자 리뷰 필요 사항
> [!IMPORTANT]
> **데이터베이스 연결 정보**: MariaDB (`192.168.30.191`) 및 ChromaDB 연결 정보가 정확한지 확인이 필요합니다.
> **API Key 보안**: 제공된 API Key는 보안 처리가 필요합니다.

## 제안된 변경 사항

### 1. 프로젝트 기반 (Project Foundation)
- **[NEW] Nuxt3 프로젝트**: 세련되고 현대적인 UI/UX를 갖춘 웹 애플리케이션 초기화.
- **[NEW] 데이터베이스 모델링**: Prisma 또는 Drizzle ORM을 사용하여 MariaDB 스키마 정의.
    - 기존 테이블: `staffmst`, `shopdept`, `usermst`, `ordmst`, `ordsub`
    - 신규 테이블: `chatbotcfg`, `aimst`, `aimodel`, `msgmst`

### 2. 인증 및 권한 (Authentication & Roles)
- **[MODIFY] 로그인 로직**: `staffmst` 테이블의 `Pw` (SHA-256)를 검증하여 인증.
- **[NEW] 권한 분리**:
    - **운영자**: 챗봇 사용, 본인 부서 RAG 검색.
    - **최고 운영자**: AI 설정, RAG 데이터 관리(파일 업로드 및 생성).

### 3. AI 및 RAG 엔진 (AI & RAG Engine)
- **[NEW] LangChain 통합**:
    - **Retriever**: 사용자 질문 의도를 파악하여 적절한 도구로 라우팅.
        - **인쇄/업무 관련**: ChromaDB RAG 검색 (부서별 `deptno` 필터링 적용).
        - **회원 정보**: `fun_get_usrinfo` (UID 기반 조회).
        - **주문 정보**: `fun_get_ordinfo` (주문번호 기반 조회).
        - **일반 대화**: LLM 직접 응답.
- **[NEW] AI 공급자 통합**: OpenAI, Claude, Gemini API를 추상화하여 `aimst`/`aimodel` 설정에 따라 동적으로 모델 선택.

### 4. UI/UX 구현
- **[NEW] 관리자 대시보드 (최고 운영자)**:
    - RAG 데이터 업로드 및 생성 (공통/부서별).
    - AI 키 및 모델 설정 관리.
- **[NEW] 챗봇 인터페이스 (운영자)**:
    - 카카오톡/슬랙 스타일의 친숙하고 고급스러운 채팅창.
    - 이전 대화 내역 로드 및 멀티턴 대화 지원.

## 검증 계획 (Verification Plan)

### 자동화 테스트
- **DB 연결 테스트**: MariaDB 및 ChromaDB 연결 확인.
- **API 테스트**: 각 AI 공급자(OpenAI, Claude, Gemini) API 호출 테스트.

### 수동 검증
- **시나리오 테스트**:
    1. **일반 대화**: "안녕, 너는 누구니?" -> 일반 응답 확인.
    2. **RAG 검색**: "우리 부서 인쇄 규정이 뭐야?" -> RAG 검색 결과 기반 응답 확인.
    3. **회원 조회**: "회원 아이디 user123 정보 알려줘" -> Function Call 동작 확인.
    4. **주문 조회**: "주문번호 ord1234 상태 어때?" -> Function Call 동작 확인.
    5. **관리자 기능**: 파일 업로드 후 RAG 검색 반영 여부 확인.


