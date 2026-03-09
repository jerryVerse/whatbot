<template>
  <div class="config-page">
    <div class="page-header">
      <h1>Chatbot Configuration</h1>
      <button @click="openModal()" class="btn-primary">
        + Add Config
      </button>
    </div>

    <div class="table-container card">
      <table class="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>UseYN</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in configs" :key="item.BotNo">
            <td class="font-mono">{{ item.Name }}</td>
            <td class="truncate-text" :title="item.UseYN">{{ item.UseYN }}</td>
            <td class="actions">
              <button @click="openModal(item)" class="btn-icon edit" title="Edit">✎</button>
              <button @click="deleteConfig(item.BotNo)" class="btn-icon delete" title="Delete">🗑</button>
            </td>
          </tr>
          <tr v-if="configs.length === 0">
            <td colspan="5" class="empty-state">No configurations found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Edit/Add Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h3>{{ isEditing ? 'Edit Config' : 'New Configuration' }}</h3>
        <form @submit.prevent="saveConfig">
          <div class="form-group">
            <label>Name</label>
            <input v-model="form.name" type="text" required placeholder="e.g. WELCOME_MSG" />
            <small v-if="isEditing" class="hint">Name cannot be changed once created.</small>
          </div>
          
          <div class="form-group">
            <label>UseYN</label>
            <input v-model="form.useyn" type="text" required placeholder="Configuration value...">
          </div>


          <input v-model="form.botno" type="hidden" />
          <div class="modal-actions">
            <button type="button" @click="closeModal" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary" :disabled="isLoading">
              {{ isLoading ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'admin'
});

interface ChatbotConfig {
  BotNo : string;
  Name  : string;
  UseYN : string;
}

const configs = ref<ChatbotConfig[]>([]);
const showModal = ref(false);
const isEditing = ref(false);
const isLoading = ref(false);
const form = reactive({
  botno: '',
  name: '',
  useyn: ''
});

// Fetch Data
const fetchConfigs = async () => {
  try {
    const data = await $fetch<ChatbotConfig[]>('/api/admin/config');
    configs.value = data || [];
  } catch (e) {
    console.error('Failed to load configs', e);
    alert('Failed to load configurations.');
  }
};

// Actions
const openModal = (item: ChatbotConfig | null = null) => {
  if (item) {
    isEditing.value = true;
    form.botno = item.BotNo;
    form.name = item.Name;
    form.useyn = item.UseYN;

  } else {
    isEditing.value = false;
    form.botno = '';
    form.name = '';
    form.useyn = '';
  }
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  form.botno = '';
  form.name = '';
  form.useyn = '';
};

const saveConfig = async () => {
  isLoading.value = true;
  try {
    await $fetch('/api/admin/config', {
      method: 'POST',
      body: { 
        botno: form.botno,
        name: form.name, 
        useyn: form.useyn
      }
    });
    await fetchConfigs();
    closeModal();
  } catch (e) {
    console.error(e);
    alert('Failed to save configuration.');
  } finally {
    isLoading.value = false;
  }
};

const deleteConfig = async (botno: string) => {
  if (!confirm(`Are you sure you want to delete '${botno}'?`)) return;
  
  try {
    await $fetch('/api/admin/config/delete', {
      method: 'POST',
      body: { botno: botno }
    });
    await fetchConfigs();
  } catch (e) {
    alert('Failed to delete configuration.');
  }
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString();
};

onMounted(() => {
  fetchConfigs();
});
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 1.5rem;
  color: #1e293b;
  margin: 0;
}

.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th, .data-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

.data-table th {
  background-color: #f8fafc;
  font-weight: 600;
  color: #475569;
  font-size: 0.85rem;
  text-transform: uppercase;
}

.data-table tr:last-child td {
  border-bottom: none;
}

.font-mono {
  font-family: monospace;
  color: #2563eb;
  font-weight: 500;
}

.truncate-text {
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s;
}

.btn-icon.edit:hover { background-color: #eff6ff; color: #2563eb; }
.btn-icon.delete:hover { background-color: #fef2f2; color: #ef4444; }

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.modal {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.modal h3 {
  margin-top: 0;
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #334155;
}

.form-group input, .form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-family: inherit;
}

.form-group textarea {
  resize: vertical;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.hint {
  font-size: 0.8rem;
  color: #64748b;
}

/* Buttons */
.btn-primary {
  background-color: #2563eb;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
}
.btn-primary:hover { background-color: #1d4ed8; }
.btn-primary:disabled { background-color: #94a3b8; cursor: not-allowed; }

.btn-secondary {
  background-color: transparent;
  color: #475569;
  border: 1px solid #cbd5e1;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-secondary:hover { background-color: #f1f5f9; }

.empty-state {
  text-align: center;
  color: #94a3b8;
  padding: 3rem !important;
}
</style>
