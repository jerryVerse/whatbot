# Chatbot Management Feature Implementation

## Overview
This document outlines the implementation of the "Chatbot Management" suite for the WhatBot application. This feature allows authorized users (admins/operators) to manage chatbot configurations, AI model credentials, and RAG (Retrieval-Augmented Generation) documents.

## Implemented Features

### 1. Database Configuration
*   **Database**: `whatbot` (separate from the legacy `svcdb1`).
*   **Connection Utility**: `server/utils/chatdb.ts` created to handle connections to the `whatbot` MariaDB instance.
*   **Tables Created**:
    *   `chatbotcfg`: Stores key-value configurations (e.g., System Prompts, Welcome Messages).
    *   `aimodel`: Stores AI provider credentials (API Keys, Model Names) and active status.

### 2. Admin Layout & Navigation
*   **Sticky Navigation**: A global navigation bar in `app.vue` that conditionally shows "Chatbot Management" when logged in.
*   **Admin Layout**: A dedicated layout (`layouts/admin.vue`) with a sidebar menu for easy switching between management sub-features:
    1.  Chatbot Config
    2.  AI Models
    3.  RAG Registration

### 3. Chatbot Configuration (`/admin/config`)
*   **Functionality**: Full CRUD (Create, Read, Update, Delete) operations.
*   **UI**: A data table listing all configurations with "Edit" and "Delete" actions.
*   **Properties**: `Key` (Immutable ID), `Value` (Text/Prompt), `Description`.

### 4. AI Model Management (`/admin/aimodels`)
*   **Functionality**: Register and manage different LLM providers (OpenAI, Gemini, Claude, etc.).
*   **UI**: A table view with status badges (Active/Inactive) and security masking for API keys.
*   **Properties**: `Provider`, `ModelName`, `APIKey`, `IsActive` status.

### 5. RAG Registration (`/admin/rag`)
*   **Current Status**: Placeholder UI implemented.
*   **Planned**: File upload interface to ingest PDF/Text documents for the RAG vector store.

## File Structure

### Frontend (Pages & Layouts)
*   `layouts/admin.vue`: Sidebar layout.
*   `pages/admin/config.vue`: Configuration management page.
*   `pages/admin/aimodels.vue`: AI model registry page.
*   `pages/admin/rag.vue`: RAG management placeholder.
*   `app.vue`: Updated with global top-bar navigation.

### Backend (API Endpoints)
*   **Config API**:
    *   `server/api/admin/config/index.get.ts`
    *   `server/api/admin/config/index.post.ts`
    *   `server/api/admin/config/delete.post.ts`
*   **AI Models API**:
    *   `server/api/admin/aimodels/index.get.ts`
    *   `server/api/admin/aimodels/save.post.ts`
    *   `server/api/admin/aimodels/delete.post.ts`

### Utilities
*   `server/utils/chatdb.ts`: Database connection pool for `whatbot`.
*   `init-db.js`: Script to initialize database tables.

## Verification Steps
1.  **Login**: Authenticate as a staff member.
2.  **Navigate**: Click "Chatbot Management" in the top header.
3.  **Test Config**: Add a new key `TEST_MSG`, set a value, and save. Verify it appears in the list.
4.  **Test Models**: Register a dummy model (e.g., Provider: "Local", Name: "test-model"). Toggle its active status.
