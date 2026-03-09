<template>
  <div class="app-layout">
    <header v-if="user" class="navbar">
      <div class="nav-brand">
        <span class="logo">WhatBot</span>
      </div>
      
      <nav class="nav-links">
        <NuxtLink to="/admin/chat" class="nav-item">Chatbot</NuxtLink>
        <NuxtLink to="/admin/config" class="nav-item">관리</NuxtLink>
      </nav>

      <div class="nav-user">
        <span class="user-name">Welcome, {{ user.name }}</span>
        <button @click="logout" class="logout-btn">
          Logout
        </button>
      </div>
    </header>

    <main class="main-content">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const { user, logout } = useAuth();
</script>

<style>
/* Global reset or minimal base styles */
body {
  margin: 0;
  font-family: 'Inter', sans-serif;
  background-color: #f8fafc;
}

.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  height: 64px;
  background-color: white;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.nav-brand .logo {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2563eb;
}

.nav-links {
  display: flex;
  gap: 2rem;
}

.nav-item {
  color: #64748b;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.95rem;
  transition: color 0.2s;
}

.nav-item:hover, .nav-item.router-link-active {
  color: #1e293b;
}

.nav-item.router-link-active {
  color: #2563eb;
  font-weight: 600;
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.user-name {
  font-size: 0.9rem;
  color: #475569;
}

.logout-btn {
  background: none;
  border: 1px solid #cbd5e1;
  padding: 6px 12px;
  border-radius: 6px;
  color: #475569;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background-color: #f1f5f9;
  color: #ef4444;
  border-color: #ef4444;
}

.main-content {
  flex: 1;
}
</style>
