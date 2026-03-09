<template>
  <div class="admin-layout-wrapper">
    <!-- Top Global Navigation -->
    <header class="top-nav">
      <div class="nav-left">
        <NuxtLink to="/" class="brand">WhatBot</NuxtLink>
      </div>
      <nav class="nav-center">
        <NuxtLink to="/admin/chat" class="top-link" active-class="active-link">Chatbot</NuxtLink>
        <NuxtLink to="/admin/config" class="top-link" active-class="active-link">관리</NuxtLink>
      </nav>
      <div class="nav-right">
        <span v-if="user" class="user-name">{{ user.name }}</span>
        <button v-if="user" @click="logout" class="logout-btn">로그아웃</button>
        <NuxtLink v-else to="/login" class="login-link">로그인</NuxtLink>
      </div>
    </header>

    <div class="main-body">
      <!-- Left Sidebar (관리 섹션에서만 표시) -->
      <aside v-if="!isChatbotSection" class="sidebar">
        <div class="sidebar-header">
          <span class="section-title">{{ currentSection }}</span>
        </div>
        <nav class="sidebar-nav">
          <NuxtLink to="/admin/config" class="nav-link">
            <span class="icon">⚙️</span>
            Chatbot Config
          </NuxtLink>
          <NuxtLink to="/admin/ai" class="nav-link">
            <span class="icon">🧠</span>
            AI Management
          </NuxtLink>
          <NuxtLink to="/admin/aimodels" class="nav-link">
            <span class="icon">🤖</span>
            AI Models
          </NuxtLink>
          <NuxtLink to="/admin/rag" class="nav-link">
            <span class="icon">📚</span>
            RAG 관리
          </NuxtLink>
        </nav>
      </aside>

      <!-- Main Content Area -->
      <main class="content-area">
        <div class="page-content" :class="{ 'no-padding': isChatbotSection }">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const { user, logout } = useAuth();
const route = useRoute();

const isChatbotSection = computed(() => {
    return route.path.startsWith('/admin/chat');
});

const currentSection = computed(() => {
    return isChatbotSection.value ? 'Chatbot' : '관리';
});
</script>

<style scoped>
.admin-layout-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family: 'Inter', sans-serif;
  background-color: #f3f4f6;
}

/* Top Nav */
.top-nav {
  height: 60px;
  background-color: #1e293b;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 10;
}

.brand {
  font-size: 1.25rem;
  font-weight: 700;
  color: #60a5fa;
  text-decoration: none;
  transition: color 0.2s;
}

.brand:hover {
  color: #93bbfc;
}

.nav-center {
  display: flex;
  gap: 2rem;
}

.top-link {
  color: #94a3b8;
  text-decoration: none;
  font-weight: 500;
  font-size: 1rem;
  padding: 0.5rem 0;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.top-link:hover {
  color: white;
}

.active-link, .router-link-active.top-link {
  color: white;
  border-bottom-color: #60a5fa;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-name {
  color: #cbd5e1;
  font-size: 0.85rem;
}

.logout-btn {
  background: none;
  border: 1px solid #475569;
  padding: 6px 14px;
  border-radius: 6px;
  color: #cbd5e1;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background-color: rgba(239, 68, 68, 0.1);
  color: #fca5a5;
  border-color: #ef4444;
}

.login-link {
  color: #cbd5e1;
  text-decoration: none;
  font-size: 0.85rem;
}

.login-link:hover {
  color: white;
}

/* Layout for Sidebar + Content */
.main-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* Sidebar */
.sidebar {
  width: 220px;
  background-color: white;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f1f5f9;
}

.section-title {
  font-size: 0.85rem;
  text-transform: uppercase;
  color: #64748b;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.sidebar-nav {
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

/* Sidebar Links */
.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #475569;
  text-decoration: none;
  border-radius: 0.5rem;
  transition: all 0.2s;
  font-weight: 500;
  font-size: 0.9rem;
}

.nav-link:hover {
  background-color: #f8fafc;
  color: #1e293b;
}

.nav-link.router-link-active {
  background-color: #eff6ff;
  color: #2563eb;
}

.icon {
  font-size: 1.1rem;
}

/* Content Area */
.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.page-content.no-padding {
  padding: 0;
  overflow: hidden;
}
</style>
