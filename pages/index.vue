<script setup lang="ts">
const { token } = useAuth()
</script>

<template>
  <div class="landing-page">
    <div class="content-card">
      <div class="header-section">
        <h1 class="title">WhatBot</h1>
        <p class="subtitle">AI-Powered Assistant for Operations</p>
      </div>

      <div class="action-section" v-if="!token">
        <p class="instruction">Access your dashboard to manage orders and view reports.</p>
        <NuxtLink to="/login" class="login-btn">
          <span>Log In to Dashboard</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </NuxtLink>
      </div>

      <div class="dashboard-menu" v-else>
        <!-- Chatbot Section -->
        <div class="menu-group">
          <h3 class="group-title">Chatbot</h3>
          <div class="menu-grid">
            <NuxtLink to="/admin/chat" class="menu-card">
              <div class="icon-wrapper">💬</div>
              <span class="label">대화내역</span>
            </NuxtLink>
          </div>
        </div>

        <!-- Management Section -->
        <div class="menu-group">
          <h3 class="group-title">Management</h3>
          <div class="menu-grid">
            <NuxtLink to="/admin/config" class="menu-card">
              <div class="icon-wrapper">⚙️</div>
              <span class="label">Chatbot Config</span>
            </NuxtLink>
            <NuxtLink to="/admin/ai" class="menu-card">
              <div class="icon-wrapper">🧠</div>
              <span class="label">AI Management</span>
            </NuxtLink>
            <NuxtLink to="/admin/aimodels" class="menu-card">
              <div class="icon-wrapper">🤖</div>
              <span class="label">AI Models</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.landing-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  font-family: 'Inter', sans-serif;
  padding: 20px;
}

.content-card {
  background: white;
  padding: 3rem;
  border-radius: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  text-align: center;
  max-width: 480px;
  width: 100%;
  animation: fadeIn 0.8s ease-out;
}

.header-section {
  margin-bottom: 2.5rem;
}

.title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0 0 0.5rem 0;
  letter-spacing: -0.02em;
  background: linear-gradient(120deg, #2563eb, #1e40af);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  font-size: 1.1rem;
  color: #64748b;
  margin: 0;
  font-weight: 500;
}

.action-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.instruction {
  color: #475569;
  font-size: 0.95rem;
  margin: 0;
}

.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background-color: #2563eb;
  color: white;
  padding: 16px 32px;
  border-radius: 12px;
  text-decoration: none;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
}

.login-btn:hover {
  background-color: #1d4ed8;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.3);
}

.login-btn:active {
  transform: translateY(0);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dashboard-menu {
  width: 100%;
  text-align: left;
}

.menu-group {
  margin-bottom: 2rem;
}

.group-title {
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
  margin-bottom: 1rem;
  font-weight: 600;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.menu-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  padding: 1.25rem;
  border-radius: 16px;
  text-decoration: none;
  transition: all 0.2s ease;
  border: 1px solid #e2e8f0;
  gap: 0.5rem;
}

.menu-card:hover {
  background: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border-color: #cbd5e1;
}

.icon-wrapper {
  font-size: 1.5rem;
  margin-bottom: 0.25rem;
}

.label {
  color: #334155;
  font-weight: 600;
  font-size: 0.9rem;
}
</style>
