# AI Chatbot Implementation Plan

## Goal Description
Implement an intelligent AI chatbot within the application that supports:
1.  **Multi-turn conversations** saved to the database (`msgmst`).
2.  **Context-aware responses** using RAG for printing/work questions.
3.  **Function Calling** to retrieve User and Order information from `svcdb1`.
4.  **Model Flexibility** allowing selection of OpenAI, Claude, or Gemini based on `aimodel` configuration.

## User Review Required
> [!IMPORTANT]
> - **API Keys**: The plan relies on API keys provided in the `supervise-plan.md`. Ensure these are valid and properly secured (env variables favored over hardcoding).
> - **Database Functions**: Access to `fun_get_usrinfo` and `fun_get_ordinfo` in MariaDB is assumed. If these don't exist, raw SQL queries will be used as fallback.
> - **RAG Availability**: ChromaDB setup is assumed. If not ready, RAG features may be mocked or limited.

## Proposed Changes

### Backend (`server/`)
#### [NEW] Dependencies
- `langchain`, `@langchain/core`, `@langchain/openai`
- `@langchain/anthropic` (Claude), `@langchain/google-genai` (Gemini)

#### [NEW] `server/api/chat/index.post.ts`
- **Purpose**: Main endpoint for handling chat messages.
- **Logic**:
    1.  Receive `message`, `topicId` (msgbr), `userId`.
    2.  Retrieve conversation history from `msgmst`.
    3.  Initialize LangChain agent/chain with tools (RAG, DB lookups).
    4.  Route request:
        - If "User/Order" intent -> Use Function Call.
        - If "Printing/Work" intent -> Use RAG Retriever.
        - Else -> General Chat.
    5.  Execute AI model.
    6.  Save User and AI messages to `msgmst`.
    7.  Return response.

#### [NEW] `server/utils/aiService.ts`
- **Purpose**: Abstraction layer for LLM providers.
- **Logic**: Factory pattern to return the configured ChatModel (OpenAI, etc.) based on `aimodel` DB records.

#### [NEW] `server/utils/ragService.ts`
- **Purpose**: specific RAG retrieval logic.

#### [NEW] `server/utils/dbTools.ts`
- **Purpose**: LangChain Tools for querying `svcdb1`.

### Frontend (`pages/`, `components/`)
#### [NEW] `pages/chat/index.vue` (or `admin/chat.vue`)
- **Purpose**: Main chat interface.
- **UI**:
    - Sidebar: List of recent chat topics/sessions.
    - Main Area: Chat message bubbles.
    - Input: Text area + Send button.
    - **Styles**: Modern, responsive design.

### Database
- **Create**: `msgmst` table to store chat logs.
    ```sql
    CREATE TABLE IF NOT EXISTS msgmst (
        msgno BIGINT AUTO_INCREMENT PRIMARY KEY,
        mdno INT NULL, -- Linked to aimodel.ModelID
        userno INT NULL, -- Linked to staffmst.staff_no (or similar)
        msgbr INT NULL, -- Conversation Branch/Topic ID
        msg TEXT, -- Message Content
        roll VARCHAR(30), -- 'user' or 'assistant'
        cdt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX idx_msgmst_msgbr ON msgmst(msgbr);
    ```

## Verification Plan

### Automated Tests
- None planned for this iteration (speed focus).

### Manual Verification
1.  **General Chat**: Send "Hi", expect "Hello".
2.  **Context**: "My name is [Name]", then "What is my name?".
3.  **Function Call**: "Check user info for [UID]".
4.  **RAG**: Ask a specific work question (requires data).
