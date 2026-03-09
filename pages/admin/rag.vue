<template>
  <div class="rag-page">
    <div class="page-header">
      <h1>📚 RAG 관리</h1>
      <p class="subtitle">부서/용도별 문서를 관리하고 ChromaDB에 임베딩합니다.</p>
    </div>

    <!-- Category Management -->
    <div class="section">
      <div class="section-header">
        <h2>카테고리</h2>
        <button class="btn-primary" @click="showAddModal = true">
          <span>+</span> 카테고리 추가
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>로딩 중...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="categories.length === 0" class="empty-state card">
        <div class="icon-placeholder">📂</div>
        <h3>등록된 카테고리가 없습니다</h3>
        <p>카테고리를 추가하여 부서별 RAG 문서를 관리하세요.</p>
      </div>

      <!-- Category Cards -->
      <div v-else class="category-grid">
        <div
          v-for="cat in categories"
          :key="cat.catno"
          class="category-card"
          :class="{ 'selected': selectedCategory?.catno === cat.catno }"
          @click="selectCategory(cat)"
        >
          <div class="card-top">
            <div class="card-icon">📁</div>
            <div class="card-actions">
              <button class="btn-edit-small" @click.stop="openEditModal(cat)" title="부서 수정">✎</button>
              <button class="btn-delete-small" @click.stop="deleteCategory(cat)" title="삭제">✕</button>
            </div>
          </div>
          <h3 class="card-title">{{ cat.catname }}</h3>
          <p class="card-desc">{{ cat.description || '설명 없음' }}</p>
          <div class="card-meta">
            <span class="badge dept-badge" :class="{ 'dept-common': cat.deptno === 0 }">{{ cat.deptname || '공용' }}</span>
            <span class="badge">{{ cat.doccnt }}개 문서</span>
            <span class="date">{{ formatDate(cat.cdt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Upload & Documents Section (shown when category is selected) -->
    <div v-if="selectedCategory" class="section">
      <div class="section-header">
        <h2>
          <span class="selected-label">{{ selectedCategory.catname }}</span>
          — 문서 관리
        </h2>
      </div>

      <!-- Upload Area -->
      <div class="upload-area card">
        <div class="upload-zone" @dragover.prevent @drop.prevent="handleDrop">
          <input
            type="file"
            ref="fileInput"
            @change="handleFileSelect"
            accept=".txt,.md,.pdf,.xlsx,.xls"
            multiple
            class="file-input"
          />
          <div class="upload-content" @click="($refs.fileInput as HTMLInputElement).click()">
            <div class="upload-icon">📤</div>
            <p class="upload-text">파일을 드래그하거나 클릭하여 업로드</p>
            <p class="upload-hint">지원 형식: .txt, .md, .pdf, .xlsx, .xls</p>
          </div>
        </div>

        <!-- Upload Progress -->
        <div v-if="uploading" class="upload-progress">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
          </div>
          <p class="progress-text">{{ uploadStatus }}</p>
        </div>

        <!-- Upload Result -->
        <div v-if="uploadResult" class="upload-result" :class="uploadResult.success ? 'success' : 'error'">
          {{ uploadResult.message }}
        </div>
      </div>

      <!-- Documents List -->
      <div class="documents-section card">
        <div class="doc-header">
          <h3>임베딩된 문서 (청크)</h3>
          <button class="btn-secondary" @click="loadDocuments" :disabled="loadingDocs">
            🔄 새로고침
          </button>
        </div>

        <div v-if="loadingDocs" class="loading-state">
          <div class="spinner"></div>
          <p>문서 로딩 중...</p>
        </div>

        <div v-else-if="documents.ids.length === 0" class="empty-docs">
          <p>임베딩된 문서가 없습니다.</p>
        </div>

        <div v-else>
          <p class="doc-count">총 {{ documents.count }}개 청크</p>
          <div class="doc-list">
            <div v-for="(id, idx) in documents.ids" :key="id" class="doc-item">
              <div class="doc-info">
                <span class="doc-filename">
                  {{ documents.metadatas[idx]?.filename || 'unknown' }}
                </span>
                <span class="doc-chunk">
                  chunk {{ (documents.metadatas[idx]?.chunkIndex ?? 0) + 1 }}/{{ documents.metadatas[idx]?.totalChunks || '?' }}
                </span>
              </div>
              <p class="doc-preview">{{ truncate(documents.documents[idx] || '', 150) }}</p>
              <button class="btn-delete-tiny" @click="deleteDocument(id)">삭제</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Category Modal -->
    <div v-if="showAddModal" class="modal-overlay" @click.self="showAddModal = false">
      <div class="modal">
        <div class="modal-header">
          <h3>카테고리 추가</h3>
          <button class="modal-close" @click="showAddModal = false">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>카테고리명 <span class="required">*</span></label>
            <input
              v-model="newCategory.catname"
              type="text"
              placeholder="예: 경리팀, 인사팀, 인쇄팀"
              class="form-input"
            />
          </div>
          <div class="form-group">
            <label>대상 부서</label>
            <select v-model="newCategory.deptno" class="form-input form-select">
              <option :value="0">공용 (모든 부서)</option>
              <option v-for="dept in departments" :key="dept.DeptNo" :value="dept.DeptNo">
                {{ dept.DeptName }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label>설명</label>
            <input
              v-model="newCategory.description"
              type="text"
              placeholder="예: 경리팀 업무 관련 문서"
              class="form-input"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showAddModal = false">취소</button>
          <button class="btn-primary" @click="addCategory" :disabled="!newCategory.catname || saving">
            {{ saving ? '저장 중...' : '추가' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Department Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
      <div class="modal">
        <div class="modal-header">
          <h3>부서 수정 — {{ editTarget.catname }}</h3>
          <button class="modal-close" @click="showEditModal = false">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>대상 부서</label>
            <select v-model="editTarget.deptno" class="form-input form-select">
              <option :value="0">공용 (모든 부서)</option>
              <option v-for="dept in departments" :key="dept.DeptNo" :value="dept.DeptNo">
                {{ dept.DeptName }}
              </option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showEditModal = false">취소</button>
          <button class="btn-primary" @click="updateDept" :disabled="saving">
            {{ saving ? '저장 중...' : '저장' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'admin'
});

interface RagCategory {
  catno: number;
  catname: string;
  deptno: number;
  deptname: string;
  collection: string;
  description: string | null;
  doccnt: number;
  cdt: string;
  udt: string | null;
}

interface Department {
  DeptNo: number;
  DeptName: string;
}

interface DocumentsResult {
  ids: string[];
  documents: (string | null)[];
  metadatas: (Record<string, any> | null)[];
  count: number;
}

const categories = ref<RagCategory[]>([]);
const departments = ref<Department[]>([]);
const selectedCategory = ref<RagCategory | null>(null);
const loading = ref(true);
const saving = ref(false);
const showAddModal = ref(false);
const uploading = ref(false);
const uploadProgress = ref(0);
const uploadStatus = ref('');
const uploadResult = ref<{ success: boolean; message: string } | null>(null);
const loadingDocs = ref(false);
const documents = ref<DocumentsResult>({ ids: [], documents: [], metadatas: [], count: 0 });
const fileInput = ref<HTMLInputElement | null>(null);

const newCategory = ref({
  catname: '',
  deptno: 0,
  description: ''
});

const showEditModal = ref(false);
const editTarget = ref({ catno: 0, catname: '', deptno: 0 });

// Load categories on mount
onMounted(async () => {
  await Promise.all([loadCategories(), loadDepartments()]);
});

async function loadCategories() {
  loading.value = true;
  try {
    const data = await $fetch<RagCategory[]>('/api/admin/rag');
    categories.value = data;
  } catch (error) {
    console.error('Failed to load categories:', error);
  } finally {
    loading.value = false;
  }
}

async function loadDepartments() {
  try {
    const data = await $fetch<Department[]>('/api/admin/rag/depts');
    departments.value = data;
  } catch (error) {
    console.error('Failed to load departments:', error);
  }
}

async function addCategory() {
  if (!newCategory.value.catname) return;
  saving.value = true;

  try {
    await $fetch('/api/admin/rag', {
      method: 'POST',
      body: {
        catname: newCategory.value.catname,
        deptno: newCategory.value.deptno,
        description: newCategory.value.description
      }
    });

    showAddModal.value = false;
    newCategory.value = { catname: '', deptno: 0, description: '' };
    await loadCategories();
  } catch (error: any) {
    alert('카테고리 추가 실패: ' + (error?.data?.message || error.message));
  } finally {
    saving.value = false;
  }
}

function openEditModal(cat: RagCategory) {
  editTarget.value = { catno: cat.catno, catname: cat.catname, deptno: cat.deptno };
  showEditModal.value = true;
}

async function updateDept() {
  saving.value = true;
  try {
    await $fetch('/api/admin/rag', {
      method: 'PUT',
      body: {
        catno: editTarget.value.catno,
        deptno: editTarget.value.deptno
      }
    });
    showEditModal.value = false;
    await loadCategories();
  } catch (error: any) {
    alert('부서 수정 실패: ' + (error?.data?.message || error.message));
  } finally {
    saving.value = false;
  }
}

async function deleteCategory(cat: RagCategory) {
  if (!confirm(`"${cat.catname}" 카테고리를 삭제하시겠습니까?\n모든 임베딩 데이터도 함께 삭제됩니다.`)) return;

  try {
    await $fetch('/api/admin/rag', {
      method: 'DELETE',
      params: { catno: cat.catno }
    });

    if (selectedCategory.value?.catno === cat.catno) {
      selectedCategory.value = null;
      documents.value = { ids: [], documents: [], metadatas: [], count: 0 };
    }

    await loadCategories();
  } catch (error: any) {
    alert('삭제 실패: ' + (error?.data?.message || error.message));
  }
}

function selectCategory(cat: RagCategory) {
  selectedCategory.value = cat;
  uploadResult.value = null;
  loadDocuments();
}

async function loadDocuments() {
  if (!selectedCategory.value) return;
  loadingDocs.value = true;

  try {
    const data = await $fetch<DocumentsResult>('/api/admin/rag/documents', {
      params: { catno: selectedCategory.value.catno }
    });
    documents.value = data;
  } catch (error: any) {
    console.error('Failed to load documents:', error);
    documents.value = { ids: [], documents: [], metadatas: [], count: 0 };
  } finally {
    loadingDocs.value = false;
  }
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    uploadFiles(Array.from(input.files));
  }
}

function handleDrop(e: DragEvent) {
  if (e.dataTransfer?.files) {
    uploadFiles(Array.from(e.dataTransfer.files));
  }
}

async function uploadFiles(files: File[]) {
  if (!selectedCategory.value) return;

  uploading.value = true;
  uploadResult.value = null;
  uploadProgress.value = 0;

  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i]!;
      uploadStatus.value = `${file.name} 업로드 중... (${i + 1}/${files.length})`;
      uploadProgress.value = ((i) / files.length) * 100;

      const formData = new FormData();
      formData.append('catno', String(selectedCategory.value!.catno));
      formData.append('file', file as Blob);

      await $fetch('/api/admin/rag/upload', {
        method: 'POST',
        body: formData,
      });

      uploadProgress.value = ((i + 1) / files.length) * 100;
    }

    uploadResult.value = {
      success: true,
      message: `${files.length}개 파일 임베딩 완료!`
    };

    // Refresh data
    await loadCategories();
    await loadDocuments();
  } catch (error: any) {
    uploadResult.value = {
      success: false,
      message: '업로드 실패: ' + (error?.data?.message || error.message)
    };
  } finally {
    uploading.value = false;
    uploadStatus.value = '';
    // Reset file input
    if (fileInput.value) fileInput.value.value = '';
  }
}

async function deleteDocument(id: string) {
  if (!selectedCategory.value) return;
  if (!confirm('이 청크를 삭제하시겠습니까?')) return;

  try {
    await $fetch('/api/admin/rag/documents', {
      method: 'DELETE',
      body: {
        catno: selectedCategory.value.catno,
        ids: [id]
      }
    });
    await loadDocuments();
  } catch (error: any) {
    alert('삭제 실패: ' + (error?.data?.message || error.message));
  }
}

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

function truncate(text: string, maxLen: number) {
  return text.length > maxLen ? text.substring(0, maxLen) + '...' : text;
}
</script>

<style scoped>
.rag-page {
  max-width: 1100px;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 1.5rem;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
}

.subtitle {
  color: #64748b;
  margin: 0;
}

/* Section */
.section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-header h2 {
  font-size: 1.15rem;
  color: #1e293b;
  margin: 0;
}

.selected-label {
  color: #2563eb;
  font-weight: 700;
}

/* Category Grid */
.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
}

.category-card {
  background: white;
  border-radius: 10px;
  padding: 1.25rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.category-card:hover {
  box-shadow: 0 4px 12px rgba(37,99,235,0.12);
  transform: translateY(-2px);
}

.category-card.selected {
  border-color: #2563eb;
  box-shadow: 0 4px 12px rgba(37,99,235,0.2);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.card-icon {
  font-size: 1.75rem;
}

.card-title {
  font-size: 1.05rem;
  color: #1e293b;
  margin: 0 0 0.35rem;
  font-weight: 600;
}

.card-desc {
  color: #94a3b8;
  font-size: 0.8rem;
  margin: 0 0 0.75rem;
  line-height: 1.3;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.badge {
  background: #eff6ff;
  color: #2563eb;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 12px;
}

.dept-badge {
  background: #f3e8ff;
  color: #7c3aed;
}

.dept-badge.dept-common {
  background: #ecfdf5;
  color: #059669;
}

.form-select {
  appearance: auto;
  cursor: pointer;
}

.date {
  color: #94a3b8;
  font-size: 0.72rem;
}

.card-actions {
  display: flex;
  gap: 4px;
}

.btn-edit-small {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-edit-small:hover {
  background: #eff6ff;
  color: #2563eb;
}

/* Buttons */
.btn-primary {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: white;
  border: none;
  padding: 0.6rem 1.25rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.btn-primary:hover:not(:disabled) {
  box-shadow: 0 4px 12px rgba(37,99,235,0.3);
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  border: 1px solid #e2e8f0;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  color: #475569;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.btn-delete-small {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-delete-small:hover {
  background: #fef2f2;
  color: #ef4444;
}

.btn-delete-tiny {
  background: none;
  border: 1px solid #fecaca;
  color: #ef4444;
  font-size: 0.72rem;
  padding: 2px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-delete-tiny:hover {
  background: #fef2f2;
}

/* Card */
.card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  padding: 1.5rem;
}

/* Upload Area */
.upload-area {
  margin-bottom: 1rem;
}

.upload-zone {
  position: relative;
}

.file-input {
  display: none;
}

.upload-content {
  border: 2px dashed #cbd5e1;
  border-radius: 10px;
  padding: 2.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-content:hover {
  border-color: #2563eb;
  background: #f8fafc;
}

.upload-icon {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
}

.upload-text {
  color: #475569;
  font-weight: 500;
  margin: 0 0 0.35rem;
}

.upload-hint {
  color: #94a3b8;
  font-size: 0.8rem;
  margin: 0;
}

/* Upload Progress */
.upload-progress {
  margin-top: 1rem;
}

.progress-bar {
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #2563eb, #60a5fa);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  color: #64748b;
  font-size: 0.8rem;
  margin: 0.5rem 0 0;
}

.upload-result {
  margin-top: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
}

.upload-result.success {
  background: #f0fdf4;
  color: #16a34a;
  border: 1px solid #bbf7d0;
}

.upload-result.error {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

/* Documents */
.documents-section {
  margin-top: 1rem;
}

.doc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.doc-header h3 {
  font-size: 1rem;
  color: #1e293b;
  margin: 0;
}

.doc-count {
  color: #64748b;
  font-size: 0.8rem;
  margin: 0 0 0.75rem;
}

.doc-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 400px;
  overflow-y: auto;
}

.doc-item {
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #f1f5f9;
  position: relative;
}

.doc-info {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  margin-bottom: 0.35rem;
}

.doc-filename {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.8rem;
}

.doc-chunk {
  color: #94a3b8;
  font-size: 0.72rem;
  background: #e2e8f0;
  padding: 1px 6px;
  border-radius: 4px;
}

.doc-preview {
  color: #64748b;
  font-size: 0.78rem;
  margin: 0 0 0.35rem;
  line-height: 1.4;
}

.doc-item .btn-delete-tiny {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
}

/* Empty / Loading states */
.empty-state {
  text-align: center;
  padding: 3rem 2rem;
}

.icon-placeholder {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
}

.empty-state h3 {
  color: #1e293b;
  margin-bottom: 0.35rem;
}

.empty-state p,
.empty-docs p {
  color: #94a3b8;
  font-size: 0.85rem;
}

.empty-docs {
  text-align: center;
  padding: 2rem;
}

.loading-state {
  text-align: center;
  padding: 2rem;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e2e8f0;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 0.75rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(2px);
}

.modal {
  background: white;
  border-radius: 12px;
  width: 440px;
  max-width: 90vw;
  box-shadow: 0 20px 60px rgba(0,0,0,0.15);
  animation: modalIn 0.2s ease;
}

@keyframes modalIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f1f5f9;
}

.modal-header h3 {
  margin: 0;
  color: #1e293b;
  font-size: 1.05rem;
}

.modal-close {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1rem;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.modal-close:hover {
  background: #f1f5f9;
  color: #475569;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-group label {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 0.35rem;
}

.required {
  color: #ef4444;
}

.form-input {
  width: 100%;
  padding: 0.6rem 0.85rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #1e293b;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37,99,235,0.1);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #f1f5f9;
}
</style>
