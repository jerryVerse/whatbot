<template>
  <div class="aimodel-page">
    <div class="page-header">
      <h1>AI Models Management</h1>
      <button @click="openModal()" class="btn-primary">
        + Register New Model
      </button>
    </div>

    <div class="table-container card">
      <table class="data-table">
        <thead>
          <tr>
            <th>No</th>
            <th>AI Name</th>
            <th>Model Name</th>
            <th>Token Cost</th>
            <th>Status</th>
            <th>Updated At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in models" :key="item.mdno">
            <td>{{ item.mdno }}</td>
            <td>
              <span class="badge provider">{{ item.ainame || item.aino }}</span>
            </td>
            <td class="font-bold">{{ item.mdname }}</td>
            <td>{{ formatCost(item.tkcost) }}</td>
            <td>
              <span :class="['badge', item.useyn === 'Y' ? 'active' : 'inactive']">
                {{ item.useyn === 'Y' ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="text-sm text-gray">{{ formatDate(item.udt || item.cdt) }}</td>
            <td class="actions">
              <button @click="openModal(item)" class="btn-icon edit" title="Edit">✎</button>
              <button @click="deleteModel(item.mdno)" class="btn-icon delete" title="Delete">🗑</button>
            </td>
          </tr>
          <tr v-if="models.length === 0">
            <td colspan="7" class="empty-state">No AI models registered.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Edit/Add Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h3>{{ isEditing ? 'Edit AI Model' : 'Register New AI Model' }}</h3>
        <form @submit.prevent="saveModel">
          <div class="form-group">
            <label>AI Provider</label>
            <select v-model="form.aino" required>
              <option :value="null" disabled>Select AI Provider</option>
              <option v-for="ai in aiList" :key="ai.aino" :value="ai.aino">
                {{ ai.ainame }}
              </option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Model Name</label>
            <input v-model="form.mdname" type="text" required placeholder="e.g. gpt-4o" />
          </div>

          <div class="form-group">
            <label>Token Cost</label>
            <input v-model="form.tkcost" type="number" step="0.000001" placeholder="0.000000" />
          </div>

          <div class="form-group">
            <label>Description</label>
            <input v-model="form.memo" type="text" placeholder="Memo..." />
          </div>

          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.useyn" true-value="Y" false-value="N" />
              <span>Active (Use Y/N)</span>
            </label>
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

interface AIModel {
  mdno: number;
  aino: number;
  ainame?: string; // Added ainame
  mdname: string;
  tkcost: number;
  memo: string;
  useyn: string;
  cdt: string;
  udt?: string;
}

interface AITool {
  aino: number;
  ainame: string;
}

const models = ref<AIModel[]>([]);
const aiList = ref<AITool[]>([]);
const showModal = ref(false);
const isEditing = ref(false);
const isLoading = ref(false);
const form = reactive({
  mdno: null as number | null,
  aino: null as number | null,
  mdname: '',
  tkcost: 0,
  memo: '',
  useyn: 'Y'
});

// Fetch Data
const fetchModels = async () => {
  try {
    const data = await $fetch<AIModel[]>('/api/admin/aimodels');
    models.value = data || [];
  } catch (e) {
    console.error('Failed to load models', e);
    alert('Failed to load AI models.');
  }
};

const fetchAiList = async () => {
  try {
    const data = await $fetch<AITool[]>('/api/admin/ai');
    aiList.value = data || [];
  } catch (e) {
    console.error('Failed to load AI list', e);
  }
};

// Actions
const openModal = (item: AIModel | null = null) => {
  if (item) {
    isEditing.value = true;
    form.mdno = item.mdno;
    form.aino = item.aino;
    form.mdname = item.mdname;
    form.tkcost = item.tkcost;
    form.memo  = item.memo;
    form.useyn = item.useyn;
  } else {
    isEditing.value = false;
    form.mdno = null;
    form.aino = null;
    form.mdname = '';
    form.tkcost = 0;
    form.memo = '';
    form.useyn = 'Y';
  }
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  // Reset form
  form.mdno = null;
  form.aino = null;
  form.mdname = '';
  form.tkcost = 0;
  form.memo = '';
  form.useyn = 'Y';
};

const saveModel = async () => {
  isLoading.value = true;
  try {
    await $fetch('/api/admin/aimodels/save', {
      method: 'POST',
      body: { ...form }
    });
    await fetchModels();
    closeModal();
  } catch (e) {
    console.error(e);
    alert('Failed to save model.');
  } finally {
    isLoading.value = false;
  }
};

const deleteModel = async (mdno: number) => {
  if (!confirm(`Are you sure you want to delete this model?`)) return;
  
  try {
    await $fetch('/api/admin/aimodels/delete', {
      method: 'POST',
      body: { mdno }
    });
    await fetchModels();
  } catch (e) {
    alert('Failed to delete model.');
  }
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString();
};

const formatCost = (cost: number) => {
  if (cost === null || cost === undefined) return '-';
  // Check if it's integer
  if (Number.isInteger(cost)) return cost.toString();
  // Otherwise default to local string or fixed precision if needed
  // Since user asked for decimal points, let's ensure significant digits are shown
  return Number(cost).toString(); 
};

onMounted(() => {
  fetchModels();
  fetchAiList();
});
</script>

<style scoped>
/* Reuse styles from config page mostly, + badges */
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

.badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.provider {
  background-color: #e2e8f0;
  color: #475569;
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

.hint {
  font-size: 0.8rem;
  color: #64748b;
  display: block;
  margin-top: 4px;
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
