<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-900 font-inter">
    <div class="bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-white mb-2">WhatBot</h1>
        <p class="text-gray-400">Premium AI Assistant</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">Operator ID</label>
          <input 
            v-model="form.id" 
            type="text" 
            class="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="Enter your ID"
            required
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">Password</label>
          <input 
            v-model="form.password" 
            type="password" 
            class="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="Enter your password"
            required
          />
        </div>

        <button 
          type="submit" 
          class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.02] shadow-lg"
          :disabled="loading"
        >
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
        
        <p v-if="error" class="text-red-400 text-sm text-center mt-4">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useAuth } from '../composables/useAuth';
import { useRouter } from 'vue-router';
const form = reactive({
  id: '',
  password: ''
});

const loading = ref(false);
const error = ref('');
const { login } = useAuth();
const router = useRouter();

const handleLogin = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const success = await login(form.id, form.password);
    if (success) {
      router.push('/');
    } else {
      error.value = 'Invalid credentials';
    }
  } catch (e) {
    error.value = 'An error occurred';
  } finally {
    loading.value = false;
  }
};
</script>

<style>
body {
  background-color: #111827;
}
</style>
