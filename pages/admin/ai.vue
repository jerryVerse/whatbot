<template>
  <div class="ai-page">
    <div class="page-header">
      <h1>AI Management</h1>
      <button @click="openModal()" class="btn-primary">
        + Register New AI
      </button>
    </div>

    <div class="table-container card">
      <table class="data-table">
        <thead>
          <tr>
            <th>No</th>
            <th>AI Name</th>
            <th class="key-col">API Key</th>
            <th>Temp</th>
            <th>Top K</th>
            <th>Top P</th>
            <th>Updated At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in aiTools" :key="item.aino">
            <td>{{ item.aino }}</td>
            <td class="font-bold">{{ item.ainame }}</td>
            <td class="key-text" :title="item.apikey">{{ maskKey(item.apikey) }}</td>
            <td>{{ item.tmpt }}</td>
            <td>{{ item.topk }}</td>
            <td>{{ item.topp }}</td>
            <td class="text-sm text-gray">{{ formatDate(item.udt || item.cdt) }}</td>
            <td class="actions">
              <button @click="openModal(item)" class="btn-icon edit" title="Edit">✎</button>
              <button @click="deleteAi(item.aino)" class="btn-icon delete" title="Delete">🗑</button>
            </td>
          </tr>
          <tr v-if="aiTools.length === 0">
            <td colspan="8" class="empty-state">No AI tools registered.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Edit/Add Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h3>{{ isEditing ? 'Edit AI' : 'Register New AI' }}</h3>
        <form @submit.prevent="saveAi">
          
          <div class="form-group">
            <label>AI Name</label>
            <input v-model="form.ainame" type="text" required placeholder="e.g. OpenAI" />
          </div>

          <div class="form-group">
            <label>API Key</label>
            <input v-model="form.apikey" type="text" required placeholder="sk-..." />
          </div>

          <div class="form-row">
            <div class="form-group col">
              <label>Temperature</label>
              <input v-model="form.tmpt" type="number" step="0.1" placeholder="0.7" />
            </div>
            <div class="form-group col">
              <label>Top K</label>
              <input v-model="form.topk" type="number" placeholder="40" />
            </div>
            <div class="form-group col">
              <label>Top P</label>
              <input v-model="form.topp" type="number" step="0.1" placeholder="0.9" />
            </div>
          </div>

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

interface AITool {
  aino: number;
  ainame: string;
  apikey: string;
  tmpt: number;
  topk: number;
  topp: number;
  cdt: string;
  udt?: string;
}

const aiTools = ref<AITool[]>([]);
const showModal = ref(false);
const isEditing = ref(false);
const isLoading = ref(false);
const form = reactive({
  aino: null as number | null,
  ainame: '',
  apikey: '',
  tmpt: 0.7,
  topk: 40,
  topp: 0.9
});

// Fetch Data
const fetchAiTools = async () => {
  try {
    const data = await $fetch<AITool[]>('/api/admin/ai');
    aiTools.value = data || [];
  } catch (e) {
    console.error('Failed to load AI tools', e);
    alert('Failed to load AI tools.');
  }
};

// Actions
const openModal = (item: AITool | null = null) => {
  if (item) {
    isEditing.value = true;
    form.aino = item.aino;
    form.ainame = item.ainame;
    form.apikey = item.apikey;
    form.tmpt = item.tmpt;
    form.topk = item.topk;
    form.topp = item.topp;
  } else {
    isEditing.value = false;
    form.aino = null;
    form.ainame = '';
    form.apikey = '';
    form.tmpt = 0.7;
    form.topk = 40;
    form.topp = 0.9;
  }
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  // Reset form
  form.aino = null;
  form.ainame = '';
  form.apikey = '';
  form.tmpt = 0.7;
  form.topk = 40;
  form.topp = 0.9;
};

const saveAi = async () => {
  isLoading.value = true;
  try {
    await $fetch('/api/admin/ai/save', {
      method: 'POST',
      body: { ...form }
    });
    await fetchAiTools();
    closeModal();
  } catch (e: any) {
    console.error(e);
    // Try to extract the error message from the response
    const errMsg = e.data?.message || e.message || 'Unknown error';
    alert(`Failed to save AI tool: ${errMsg}`);
  } finally {
    isLoading.value = false;
  }
};

const deleteAi = async (aino: number) => {
  if (!confirm(`Are you sure you want to delete this AI tool?`)) return;
  
  try {
    await $fetch('/api/admin/ai/delete', {
      method: 'POST',
      body: { aino }
    });
    await fetchAiTools();
  } catch (e) {
    alert('Failed to delete AI tool.');
  }
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString();
};

const maskKey = (key: string) => {
    if (!key) return '';
    if (key.length <= 8) return '********';
    return key.substring(0, 4) + '...' + key.substring(key.length - 4);
}

onMounted(() => {
  fetchAiTools();
});
</script>

<style scoped>
/* Reuse styles from aimodels page */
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

.font-bold {
  font-weight: 600;
  color: #1e293b;
}

.key-col {
  width: 200px;
}

.key-text {
  font-family: monospace;
  color: #64748b;
}

.badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.active {
  background-color: #dcfce7;
  color: #166534;
}

.badge.inactive {
  background-color: #fee2e2;
  color: #991b1b;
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

.form-group input, .form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-family: inherit;
  box-sizing: border-box; /* Fix for width 100% + padding */
}

.checkbox-group {
  display: flex;
  align-items: center;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: normal !important;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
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


.form-row {
  display: flex;
  gap: 1rem;
}

.form-group.col {
  flex: 1;
}

.empty-state {
  text-align: center;
  color: #94a3b8;
  padding: 3rem !important;
}
</style>
