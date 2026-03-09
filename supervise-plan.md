## 개발 계획

### 1. Database 
mariadb
host: 192.168.30.191
port: 3306
user: root
password: dmsvc1db@#598949


<회원정보>
* dbname: svcdb1
* tables: 
  - 운영자정보: staffmst (존재하는 테이블)
  - 부서정보: shopdept (존재하는 테이블)
  - 회원정보: usermst (존재하는 테이블)
  - 주문정보: ordmst (존재하는 테이블)
  - 주문상세: ordsub (존재하는 테이블)


<챗봇정보>
dbname: whatbot
tables: 
 -- 챗봇설정

CREATE TABLE `chatbotcfg` (
	`BotNo` INTEGER     NOT NULL COMMENT '챗봇No', -- 챗봇No
	`Name`  VARCHAR(50) NOT NULL COMMENT '챗봇명', -- 챗봇명
	`UseYN` CHAR(1)     NOT NULL COMMENT '사용여부', -- 사용여부
	`CDT`   DATETIME        NOT NULL COMMENT '생성일' -- 생성일
)
COMMENT '챗봇설정';

-- 챗봇설정
ALTER TABLE `chatbotcfg`
	ADD CONSTRAINT `PK_chatbotcfg` -- 챗봇설정 기본키
		PRIMARY KEY (
			`BotNo` -- 챗봇No
		);

-- ai종류
CREATE TABLE `aimst` (
	`aino`   SMALLINT     NOT NULL COMMENT 'AI번호', -- AI번호
	`name`   VARCHAR(50)  NULL     COMMENT 'AI이름', -- AI이름
	`tmpt`   DECIMAL      NULL     COMMENT '온도', -- 온도
	`topk`   SMALLINT     NULL     COMMENT 'TopK', -- TopK
	`topp`   DECIMAL      NULL     COMMENT 'TopP', -- TopP
	`apikey` VARCHAR(255) NULL     COMMENT 'ApiKey', -- ApiKey
	`cdt`    DATETIME         NOT NULL DEFAULT NOW() COMMENT '생성일', -- 생성일
	`udt`    DATETIME         NULL     COMMENT '수정일' -- 수정일
)
COMMENT 'ai종류';

-- ai종류
ALTER TABLE `aimst`
	ADD CONSTRAINT `PK_aimst` -- ai종류 기본키
		PRIMARY KEY (
			`aino` -- AI번호
		);

-- ai모델
CREATE TABLE `aimodel` (
	`mdno`   INTEGER      NOT NULL COMMENT '모델No', -- 모델No
	`aino`   SMALLINT     NULL     COMMENT 'AI번호', -- AI번호
	`mdname` VARCHAR(50)  NOT NULL COMMENT 'AI모델명', -- AI모델명
	`useyn`  CHAR(1)      NULL     COMMENT '사용여부', -- 사용여부
	`tkcost` INTEGER      NULL     COMMENT '토큰가격', -- 토큰가격
	`desc`   VARCHAR(255) NULL     COMMENT '메모', -- 메모
	`cdt`    DATETIME         NULL     DEFAULT NOW() COMMENT '생성일', -- 생성일
	`udt`    DATETIME         NULL     COMMENT '수정일' -- 수정일
)
COMMENT 'ai모델';

-- ai모델
ALTER TABLE `aimodel`
	ADD CONSTRAINT `PK_aimodel` -- ai모델 기본키
		PRIMARY KEY (
			`mdno` -- 모델No
		);

ALTER TABLE `aimodel`
	MODIFY COLUMN `mdno` INTEGER NOT NULL AUTO_INCREMENT COMMENT '모델No';

-- 챗메세지
CREATE TABLE `msgmst` (
	`msgno`  BIGINT      NOT NULL COMMENT '메세지No', -- 메세지No
	`mdno`   INTEGER     NULL     COMMENT '모델No', -- 모델No
	`userno` INTEGER     NULL     COMMENT '사용자', -- 사용자
	`msgbr`  INTEGER     NULL     COMMENT '대화꼭지', -- 대화꼭지
	`msg`    TEXT        NULL     COMMENT '내용', -- 내용
	`roll`   VARCHAR(30) NULL     COMMENT 'ROLL', -- ROLL
	`cdt`    DATETIME        NULL     DEFAULT NOW() COMMENT '생성' -- 생성
)
COMMENT '챗메세지';

-- 챗메세지
ALTER TABLE `msgmst`
	ADD CONSTRAINT `PK_msgmst` -- 챗메세지 기본키
		PRIMARY KEY (
			`msgno` -- 메세지No
		);

-- 챗메세지 유니크 인덱스
CREATE UNIQUE INDEX `UIX_msgmst`
	ON `msgmst` ( -- 챗메세지
		`msgbr` ASC, -- 대화꼭지
		`msgno` ASC  -- 메세지No
	);

-- ai모델
ALTER TABLE `aimodel`
	ADD CONSTRAINT `FK_aimst_TO_aimodel` -- ai종류 -> ai모델
		FOREIGN KEY (
			`aino` -- AI번호
		)
		REFERENCES `aimst` ( -- ai종류
			`aino` -- AI번호
		);

-- 챗메세지
ALTER TABLE `msgmst`
	ADD CONSTRAINT `FK_aimodel_TO_msgmst` -- ai모델 -> 챗메세지
		FOREIGN KEY (
			`mdno` -- 모델No
		)
		REFERENCES `aimodel` ( -- ai모델
			`mdno` -- 모델No
		);

### 2. 프레임워크
Nuxt3
ChromaDB


### 3. 기본 기능
1) 공통기능
운영자 정보(staffmst)를 기반으로 로그인하는 페이지를 구현한다.
JWT 방식
패스워드는 staffmst의 Pw 칼럼에 sha2 256으로 암호화되어 있다.

2) 운영자기능
로그인 후 자신의 공통 및 부서(deptno)에 따라 RAG 임베딩된 데이터를 조회한다.

3) 최고 운영자 기능
* RAG 생성
- 공통 RAG 생성
- 부서(deptno) 별로 RAG 생성을 할 수 있다.
- 파일 업로드를 통해 RAG 생성을 할 수 있다.

* ai 설정
- ai 종류 설정
- ai 모델 설정


### 4. 챗봇 기능

* AI 챗봇을 구현한다.
	- AI 챗봇은 운영자가 입력한 텍스트를 기반으로 답변한다. 멀티턴 대화 구현
	- 대화 내역은 DB에 저장한다.
	- 대화 꼭지별로 저장, 관리하면 새로운 꼭지를 추가할 수 있도록 한다.
	- 대화내용은 DB에 저장해서 다음에 대화할 때 사용한다.

* 질문의 내용에 따라 RAG를 사용할지, function call을 사용할지 일반 응답을 할지 결정한다.(langchain의 retriever를 사용한다.)
	- 인쇄나 업무 관련질문은 RAG 임베딩하고 검색되지 않은 정보에 대해선 일반적인 응답을 하고,
	- 일반적인 대화는 RAG 사용하지 않아야 해. 

* 회원의 정보는 svc1db의 usermst 테이블을 기반으로 한다.
 	- function call을 통해
	- uid 로 조회
	- mariadb에서는 사용자 함수 fun_get_usrinfo를 사용한다.

* 주문의 정보는 svc1db의 ordmst와 ordsub 테이블을 기반으로 한다.
	- function call을 통해
	- ordnum 으로 조회
	- mariadb에서는 사용자 함수 fun_get_ordinfo를 사용한다.


* RAG 기술을 사용하여 AI 챗봇을 구현한다.
	- 각 부서(deptno)별로 구분해서 data RAG 처리를 위한 기능을 구현한다.

* AI API
- AI는 whatbot의 aimst 테이블에 입력된 종류(ex: OpenAI, Claude, Gemini)에 따라 API를 사용하며 각 ai별 모델을 aimodel 테이블에 입력하여 사용한다.

### 5. 챗봇 추가 기능
사용자가 svc1db의 staffmst 테이블의 deptno에 따라 RAG 임베딩된 데이터를 조회한다.

svc1db 
### 6. AI API KEY
- OpenAI KEY:sk-xxxxxx
- Claude KEY:sk-ant-xxxxxx
- Gemini KEY:AIzaxxxxxx







