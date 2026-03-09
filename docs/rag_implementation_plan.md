# ChromaDB RAG 구현 계획

관리 메뉴 하위에 RAG 관리 기능을 구현하여, 부서별(경리팀, 인사팀, 인쇄팀 등) 문서를 ChromaDB에 임베딩하고 관리할 수 있도록 합니다.

## User Review Required

> [!IMPORTANT]
> **RAG 카테고리 구분 방식에 대한 결정**
>
> ChromaDB의 **collection** 기능만으로 부서별 분리가 가능합니다. 하지만 다음 이유로 **간단한 DB 테이블 1개를 추가**하는 것을 권장합니다:
>
> | 방식 | 장점 | 단점 |
> |------|------|------|
> | **ChromaDB collection만** | DB 스키마 변경 없음 | 카테고리 목록 관리 어려움, 설명/메타정보 저장 불가 |
> | **DB 테이블 + collection** ✅ | 카테고리 메타정보 관리 가능, UI에서 목록 조회 용이 | 테이블 1개 추가 필요 |
>
> **제안**: `ragcategory` 테이블을 추가하고, 각 카테고리에 대응하는 ChromaDB collection을 생성하는 방식

> [!IMPORTANT]
> **ChromaDB 서버**가 `http://localhost:8000`에서 실행 중이어야 합니다. 현재 `.env`에 `CHROMA_DB_URL`이 설정되어 있습니다.

---

## Proposed Changes

### 1. DB 스키마 — `ragcategory` 테이블

`whatbot` DB에 아래 테이블을 추가합니다:

```sql
CREATE TABLE `ragcategory` (
  `catno`       INTEGER      NOT NULL AUTO_INCREMENT COMMENT '카테고리No',
  `catname`     VARCHAR(50)  NOT NULL COMMENT '카테고리명',      -- ex: 경리팀, 인사팀
  `collection`  VARCHAR(100) NOT NULL COMMENT 'ChromaDB Collection명', -- ex: rag_dept_accounting
  `description` VARCHAR(255) NULL     COMMENT '설명',
  `doccnt`      INTEGER      NOT NULL DEFAULT 0 COMMENT '문서수',
  `cdt`         DATETIME     NOT NULL DEFAULT NOW() COMMENT '생성일',
  `udt`         DATETIME     NULL     COMMENT '수정일',
  PRIMARY KEY (`catno`),
  UNIQUE KEY (`collection`)
) COMMENT 'RAG 카테고리';
```

- `collection` 컬럼이 ChromaDB의 collection명과 1:1 매핑
- `catname`은 UI에 표시되는 한글 이름 (경리팀, 인사팀 등)
- `doccnt`는 업로드된 문서 수를 캐싱

---

### 2. 서버 API

| 파일 | 메서드 | 기능 |
|------|--------|------|
| `server/api/admin/rag/index.get.ts` | GET | RAG 카테고리 목록 조회 |
| `server/api/admin/rag/index.post.ts` | POST | 새 카테고리 등록 (DB + ChromaDB collection 생성) |
| `server/api/admin/rag/index.delete.ts` | DELETE | 카테고리 삭제 (DB + ChromaDB collection 삭제) |
| `server/api/admin/rag/upload.post.ts` | POST | 텍스트 파일 업로드 → 청킹 → 임베딩 → ChromaDB 저장 |
| `server/api/admin/rag/documents.get.ts` | GET | 특정 카테고리의 임베딩 문서(chunk) 목록 조회 |
| `server/api/admin/rag/documents.delete.ts` | DELETE | 특정 문서(chunk) 삭제 |

---

### 3. RAG 서비스 리팩토링

`server/utils/ragService.ts` 수정:
- 기존 하드코딩된 `whatbot-rag` collection 대신, **카테고리별 collection**을 동적으로 선택
- `getRagContext(query, collectionName)` 형태로 수정
- ChromaDB 클라이언트 유틸리티 함수 추가

---

### 4. 프론트엔드 UI

`pages/admin/rag.vue` 구현:
- **카테고리 관리 섹션**: 카테고리 추가/삭제, 목록 표시 (카드 형태)
- **문서 업로드 섹션**: 선택한 카테고리에 텍스트 파일 업로드
- **문서 목록**: 카테고리별 임베딩된 문서 chunk 조회/삭제

---

### 5. 레이아웃 수정

`layouts/admin.vue` 수정:
- 관리 섹션 사이드바에 `📚 RAG 관리` 메뉴 링크 추가

---
### 6. ChromaDB 서버 설정 필요
RAG 기능 사용을 위해 ChromaDB 서버를 먼저 실행해야 합니다:

방법 1: Docker (권장)
bash
docker run -d --name chromadb -p 8000:8000 chromadb/chroma
방법 2: Python pip
bash
pip install chromadb
chroma run --host 0.0.0.0 --port 8000
실행 후 http://localhost:8000으로 접속 가능한지 확인하세요.
---

## Verification Plan

### 브라우저 테스트
1. `http://localhost:3300`에서 관리 메뉴 진입
2. 사이드바에 "RAG 관리" 메뉴 표시 확인
3. RAG 카테고리 추가 (예: "경리팀") → DB 및 ChromaDB collection 생성 확인
4. 텍스트 파일 업로드 → 임베딩 처리 확인
5. 문서 목록 조회 확인
6. 카테고리/문서 삭제 확인

### 수동 검증
- ChromaDB가 실행 중이어야 테스트 가능 → 사용자에게 확인 요청
- 업로드 후 채팅에서 RAG 검색이 해당 카테고리의 정보를 반환하는지 확인



