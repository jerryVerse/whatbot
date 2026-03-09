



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
	`aino`   INTEGER      NOT NULL COMMENT 'AI번호', -- AI번호
	`ainame`   VARCHAR(50)  NULL     COMMENT 'AI이름', -- AI이름
	`tmpt`   DECIMAL      NULL     COMMENT '온도', -- 온도
	`topk`   SMALLINT     NULL     COMMENT 'TopK', -- TopK
	`topp`   DECIMAL      NULL     COMMENT 'TopP', -- TopP
	`apikey` VARCHAR(255) NULL     COMMENT 'ApiKey', -- ApiKey
	`cdt`    DATE         NOT NULL DEFAULT NOW() COMMENT '생성일', -- 생성일
	`udt`    DATE         NULL     COMMENT '수정일' -- 수정일
)
COMMENT 'ai종류';

-- ai종류
ALTER TABLE `aimst`
	ADD CONSTRAINT `PK_aimst` -- ai종류 기본키
		PRIMARY KEY (
			`aino` -- AI번호
		);

ALTER TABLE `aimst`
	MODIFY COLUMN `aino` INTEGER NOT NULL AUTO_INCREMENT COMMENT 'AI번호';

-- ai모델
CREATE TABLE `aimodel` (
	`mdno`   INTEGER      NOT NULL COMMENT '모델No', -- 모델No
	`aino`   INTEGER      NULL     COMMENT 'AI번호', -- AI번호
	`mdname`   VARCHAR(50)  NOT NULL COMMENT 'AI모델명', -- AI모델명
	`useyn`  CHAR(1)      NULL     COMMENT '사용여부', -- 사용여부
	`tkcost` DECIMAL(12,6) NULL     COMMENT '토큰가격', -- 토큰가격
	`memo`   VARCHAR(255) NULL     COMMENT '메모', -- 메모
	`cdt`    DATE         NULL     DEFAULT NOW() COMMENT '생성일', -- 생성일
	`udt`    DATE         NULL     COMMENT '수정일' -- 수정일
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
	`msgno`   BIGINT      NOT NULL COMMENT '메세지No', -- 메세지No
	`mdno`    INTEGER     NULL     COMMENT '모델No', -- 모델No
	`staffno` INTEGER     NULL     COMMENT '사용자', -- 사용자
	`msgbr`   INTEGER     NULL     COMMENT '대화꼭지', -- 대화꼭지
	`msg`     TEXT        NULL     COMMENT '내용', -- 내용
	`roll`    VARCHAR(30) NULL     COMMENT 'ROLL', -- ROLL
	`cdt`     DATE        NULL     DEFAULT NOW() COMMENT '생성' -- 생성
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

ALTER TABLE `msgmst`
	MODIFY COLUMN `msgno` BIGINT NOT NULL AUTO_INCREMENT COMMENT '메세지No';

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

-- RAG 카테고리
CREATE TABLE `ragcategory` (
	`catno`       INTEGER      NOT NULL AUTO_INCREMENT COMMENT '카테고리No',
	`catname`     VARCHAR(50)  NOT NULL COMMENT '카테고리명',
	`collection`  VARCHAR(100) NOT NULL COMMENT 'ChromaDB Collection명',
	`description` VARCHAR(255) NULL     COMMENT '설명',
	`doccnt`      INTEGER      NOT NULL DEFAULT 0 COMMENT '문서수',
	`cdt`         DATETIME     NOT NULL DEFAULT NOW() COMMENT '생성일',
	`udt`         DATETIME     NULL     COMMENT '수정일',
	PRIMARY KEY (`catno`),
	UNIQUE KEY (`collection`)
)
COMMENT 'RAG 카테고리';