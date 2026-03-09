<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue';

const { user } = useAuth();

definePageMeta({
    layout: 'admin'
});

interface ChatHistory {
    msgbr: number;
    firstMsg: string | null;
    lastDate: string;
    mdno: number | null;
    modelName: string | null;
}

interface ChatMessage {
    msgno: number;
    msg: string;
    roll: string;
    cdt: string;
    mdname: string | null;
}

// State
const messages = ref<any[]>([]);
const inputMessage = ref('');
const isLoading = ref(false);
const selectedModel = ref<number | null>(null);
const models = ref<any[]>([]);
const topicId = ref<number | null>(null);
const chatContainer = ref<HTMLElement | null>(null);
const chatHistories = ref<ChatHistory[]>([]);
const activeHistoryMsgbr = ref<number | null>(null);

// Fetch Models
const fetchModels = async () => {
    try {
        const data = await $fetch<any[]>('/api/admin/aimodels');
        models.value = data.filter((m: any) => m.useyn === 'Y');
        if (models.value.length > 0) {
            selectedModel.value = models.value[0].mdno;
        }
    } catch (e) {
        console.error("Failed to fetch models", e);
    }
};

// Fetch Chat History List
const fetchHistory = async () => {
    try {
        const headers = useRequestHeaders(['cookie']);
        const data = await $fetch<ChatHistory[]>('/api/chat/history', {
            headers
        });
        chatHistories.value = data;
    } catch (e: any) {
        console.error("Failed to fetch history", e?.data || e?.message || e);
    }
};

// Load Messages for a specific msgbr (대화 이어가기)
const loadConversation = async (hist: ChatHistory) => {
    activeHistoryMsgbr.value = hist.msgbr;
    topicId.value = hist.msgbr;
    isLoading.value = true;

    try {
        const data = await $fetch<ChatMessage[]>('/api/chat/messages', {
            params: { msgbr: hist.msgbr }
        });
        messages.value = data.map(m => ({
            role: m.roll,
            content: m.msg,
            modelName: m.mdname || null
        }));

        // 해당 대화에 사용된 모델을 선택
        if (hist.mdno) {
            selectedModel.value = hist.mdno;
        }
    } catch (e) {
        console.error("Failed to load conversation", e);
        messages.value = [];
    } finally {
        isLoading.value = false;
        scrollToBottom();
    }
};

// New Chat
const startNewChat = () => {
    topicId.value = null;
    activeHistoryMsgbr.value = null;
    messages.value = [];
    inputMessage.value = '';
};

// Delete Conversation
const showDeleteConfirm = ref(false);
const deleteTargetMsgbr = ref<number | null>(null);

const deleteConversation = (msgbr: number) => {
    deleteTargetMsgbr.value = msgbr;
    showDeleteConfirm.value = true;
};

const confirmDelete = async () => {
    const msgbr = deleteTargetMsgbr.value;
    if (!msgbr) return;
    showDeleteConfirm.value = false;
    try {
        await $fetch('/api/chat/messages', {
            method: 'DELETE',
            params: { msgbr }
        });
        if (activeHistoryMsgbr.value === msgbr) {
            startNewChat();
        }
        await fetchHistory();
    } catch (e: any) {
        // silent fail
        console.error('삭제 실패:', e);
    }
};

// Scroll to bottom
const scrollToBottom = async () => {
    await nextTick();
    if (chatContainer.value) {
        chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
    }
};

// Send Message
const sendMessage = async () => {
    if (!inputMessage.value.trim() || isLoading.value) return;

    const userMsg = inputMessage.value;
    inputMessage.value = '';
    
    // Add User Message immediately
    messages.value.push({ role: 'user', content: userMsg });
    scrollToBottom();

    isLoading.value = true;
    try {
        const response: any = await $fetch('/api/chat', {
            method: 'POST',
            body: {
                message: userMsg,
                topicId: topicId.value,
                modelId: selectedModel.value
            }
        });

        // Add AI Response
        messages.value.push({ role: 'assistant', content: response.response, modelName: response.modelName || null });
        
        // Update Topic ID if new
        if (!topicId.value && response.topicId) {
            topicId.value = response.topicId;
            activeHistoryMsgbr.value = response.topicId;
            // 새 대화가 생겼으므로 히스토리 갱신
            await fetchHistory();
        }

    } catch (e) {
        console.error("Chat Error", e);
        messages.value.push({ role: 'sys', content: "Error: Failed to send message." });
    } finally {
        isLoading.value = false;
        scrollToBottom();
    }
};

// Helper: 대화 제목 (첫 메시지의 요약)
const getTitle = (hist: ChatHistory) => {
    if (hist.firstMsg) {
        return hist.firstMsg.length > 30 ? hist.firstMsg.substring(0, 30) + '...' : hist.firstMsg;
    }
    return `대화 #${hist.msgbr}`;
};

// Helper: 날짜 포맷
const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) {
        return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
        return '어제';
    } else if (days < 7) {
        return `${days}일 전`;
    } else {
        return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
    }
};

// Auto-scroll on new messages
watch(messages, scrollToBottom, { deep: true });

onMounted(() => {
    fetchModels();
    fetchHistory();
});
</script>

<template>
    <div class="chat-page">
        <!-- Sidebar (History) -->
        <div class="chat-sidebar">
            <div class="sidebar-header">
                <h3>💬 대화 내역</h3>
                <button @click="startNewChat" class="new-chat-btn">+ 새 대화</button>
            </div>
            <div class="history-list">
                <!-- 현재 새 대화 세션 (아직 저장 안 된 경우) -->
                <div 
                    v-if="topicId && !activeHistoryMsgbr" 
                    class="history-item active"
                >
                    <div class="history-title">🆕 새 대화</div>
                </div>

                <!-- 저장된 대화 목록 -->
                <div 
                    v-for="hist in chatHistories" 
                    :key="hist.msgbr" 
                    class="history-item" 
                    :class="{ active: activeHistoryMsgbr === hist.msgbr }"
                    @click="loadConversation(hist)"
                >
                    <div class="history-top-row">
                        <div class="history-title">{{ getTitle(hist) }}</div>
                        <button class="history-delete-btn" @click.stop="deleteConversation(hist.msgbr)" title="삭제">✕</button>
                    </div>
                    <div class="history-meta">
                        <span class="history-model" v-if="hist.modelName">🤖 {{ hist.modelName }}</span>
                        <span class="history-date">{{ formatDate(hist.lastDate) }}</span>
                    </div>
                </div>

                <div v-if="chatHistories.length === 0" class="history-empty">
                    대화 내역이 없습니다.
                </div>
            </div>
        </div>

        <!-- Main Chat Area -->
        <div class="chat-main">
            <div class="chat-header">
                <h2>AI Assistant</h2>
                <div class="model-selector">
                    <select v-model="selectedModel" class="model-select">
                        <option v-for="m in models" :key="m.mdno" :value="m.mdno">
                            {{ m.mdname }} ({{ m.ainame }})
                        </option>
                    </select>
                </div>
            </div>

            <div class="messages-container" ref="chatContainer">
                <div v-if="messages.length === 0" class="empty-state">
                    <div class="empty-icon">💬</div>
                    <p>새로운 대화를 시작하거나<br>왼쪽에서 지난 대화를 선택하세요.</p>
                </div>
                <div v-for="(msg, index) in messages" :key="index" class="message-wrapper" :class="msg.role">
                    <div class="message-bubble">
                        <div class="message-role">{{ msg.role === 'user' ? 'You' : 'AI' }}</div>
                        <div class="message-content whitespace-pre-wrap">{{ msg.content }}</div>
                        <div v-if="msg.role === 'assistant' && msg.modelName" class="message-model-tag">
                            🤖 {{ msg.modelName }}
                        </div>
                    </div>
                </div>
                <div v-if="isLoading" class="message-wrapper assistant">
                     <div class="message-bubble loading">
                        <span class="dot">.</span><span class="dot">.</span><span class="dot">.</span>
                     </div>
                </div>
            </div>

            <div class="input-area">
                <textarea 
                    v-model="inputMessage" 
                    @keydown.enter.prevent="sendMessage"
                    placeholder="메시지를 입력하세요..."
                    class="chat-input"
                    rows="1"
                ></textarea>
                <button @click="sendMessage" :disabled="isLoading" class="send-btn">
                    전송
                </button>
            </div>
        </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <Transition name="fade">
        <div v-if="showDeleteConfirm" class="confirm-overlay" @click.self="showDeleteConfirm = false">
            <div class="confirm-dialog">
                <div class="confirm-icon">⚠️</div>
                <h3 class="confirm-title">대화 삭제</h3>
                <p class="confirm-message">이 대화의 모든 메시지가 영구 삭제됩니다.<br>계속하시겠습니까?</p>
                <div class="confirm-actions">
                    <button class="confirm-cancel" @click="showDeleteConfirm = false">취소</button>
                    <button class="confirm-delete" @click="confirmDelete">삭제</button>
                </div>
            </div>
        </div>
    </Transition>
</template>

<style scoped>
.chat-page {
    display: flex;
    height: 100%;
    background: white;
    overflow: hidden;
}

/* ===== Sidebar (관리 스타일 통일) ===== */
.chat-sidebar {
    width: 220px;
    background-color: white;
    border-right: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
}

.sidebar-header {
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid #f1f5f9;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.sidebar-header h3 {
    margin: 0;
    font-size: 0.85rem;
    text-transform: uppercase;
    color: #64748b;
    font-weight: 600;
    letter-spacing: 0.05em;
}

.new-chat-btn {
    padding: 0.3rem 0.6rem;
    background: #3b82f6;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.72rem;
    font-weight: 500;
    transition: background 0.2s;
}

.new-chat-btn:hover {
    background: #2563eb;
}

.history-list {
    flex: 1;
    overflow-y: auto;
    padding: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.history-item {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.2s;
    color: #475569;
    text-decoration: none;
    font-weight: 500;
    font-size: 0.9rem;
}

.history-item:hover {
    background-color: #f8fafc;
    color: #1e293b;
}

.history-item.active {
    background-color: #eff6ff;
    color: #2563eb;
}

.history-title {
    font-size: 0.85rem;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.history-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
}

.history-model {
    font-size: 0.68rem;
    color: #64748b;
    background: #f1f5f9;
    padding: 0.1rem 0.4rem;
    border-radius: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100px;
}

.history-date {
    font-size: 0.68rem;
    color: #94a3b8;
    white-space: nowrap;
}

.history-empty {
    text-align: center;
    color: #94a3b8;
    font-size: 0.85rem;
    padding: 2rem 1rem;
}

.history-top-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 4px;
}

.history-delete-btn {
    background: none;
    border: none;
    color: #cbd5e1;
    cursor: pointer;
    font-size: 0.7rem;
    padding: 2px 4px;
    border-radius: 4px;
    line-height: 1;
    flex-shrink: 0;
    opacity: 0;
    transition: all 0.15s;
}

.history-item:hover .history-delete-btn {
    opacity: 1;
}

.history-delete-btn:hover {
    background: #fef2f2;
    color: #ef4444;
}

/* ===== Main Chat ===== */
.chat-main {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.chat-header {
    padding: 1rem;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: white;
}

.chat-header h2 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 600;
    color: #1e293b;
}

.model-select {
    padding: 0.3rem 0.5rem;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 0.85rem;
    color: #334155;
}

.messages-container {
    flex: 1;
    padding: 1.5rem;
    overflow-y: auto;
    background: #fff;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.empty-state {
    text-align: center;
    color: #94a3b8;
    margin-top: 4rem;
}

.empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
}

.message-wrapper {
    display: flex;
    flex-direction: column;
    max-width: 80%;
}

.message-wrapper.user {
    align-self: flex-end;
    align-items: flex-end;
}

.message-wrapper.assistant {
    align-self: flex-start;
    align-items: flex-start;
}

.message-bubble {
    padding: 0.75rem 1rem;
    border-radius: 12px;
    font-size: 0.95rem;
    line-height: 1.5;
    position: relative;
}

.user .message-bubble {
    background: #3b82f6;
    color: white;
    border-bottom-right-radius: 2px;
}

.assistant .message-bubble {
    background: #f1f5f9;
    color: #1e293b;
    border-bottom-left-radius: 2px;
}

.message-role {
    font-size: 0.75rem;
    margin-bottom: 0.25rem;
    opacity: 0.7;
    font-weight: 600;
}

.input-area {
    padding: 1rem;
    border-top: 1px solid #e2e8f0;
    display: flex;
    gap: 0.5rem;
    background: white;
}

.chat-input {
    flex: 1;
    padding: 0.75rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    resize: none;
    font-family: inherit;
    font-size: 0.95rem;
}

.chat-input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
}

.send-btn {
    padding: 0 1.5rem;
    background: #3b82f6;
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
    font-size: 0.9rem;
}

.send-btn:hover {
    background: #2563eb;
}

.send-btn:disabled {
    background: #94a3b8;
    cursor: not-allowed;
}

/* Loading Animation */
.loading .dot {
    animation: blink 1.4s infinite both;
}
.loading .dot:nth-child(2) { animation-delay: 0.2s; }
.loading .dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes blink {
    0% { opacity: 0.2; }
    20% { opacity: 1; }
    100% { opacity: 0.2; }
}

.whitespace-pre-wrap {
    white-space: pre-wrap;
}

.message-model-tag {
    margin-top: 0.4rem;
    font-size: 0.68rem;
    color: #94a3b8;
    display: inline-block;
    background: #e2e8f0;
    padding: 1px 6px;
    border-radius: 4px;
}

/* Delete Confirm Modal */
.confirm-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.35);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
}

.confirm-dialog {
    background: white;
    border-radius: 14px;
    padding: 2rem 2.5rem;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0,0,0,0.18);
    max-width: 340px;
    animation: confirmIn 0.2s ease;
}

@keyframes confirmIn {
    from { opacity: 0; transform: scale(0.9) translateY(10px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
}

.confirm-icon {
    font-size: 2.5rem;
    margin-bottom: 0.75rem;
}

.confirm-title {
    margin: 0 0 0.5rem;
    font-size: 1.1rem;
    color: #1e293b;
    font-weight: 700;
}

.confirm-message {
    margin: 0 0 1.5rem;
    font-size: 0.85rem;
    color: #64748b;
    line-height: 1.5;
}

.confirm-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
}

.confirm-cancel {
    padding: 0.5rem 1.5rem;
    border: 1px solid #e2e8f0;
    background: white;
    border-radius: 8px;
    color: #475569;
    font-size: 0.85rem;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.15s;
}

.confirm-cancel:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
}

.confirm-delete {
    padding: 0.5rem 1.5rem;
    border: none;
    background: linear-gradient(135deg, #ef4444, #dc2626);
    color: white;
    border-radius: 8px;
    font-size: 0.85rem;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.15s;
}

.confirm-delete:hover {
    box-shadow: 0 4px 12px rgba(239,68,68,0.3);
    transform: translateY(-1px);
}

.fade-enter-active, .fade-leave-active {
    transition: opacity 0.15s ease;
}
.fade-enter-from, .fade-leave-to {
    opacity: 0;
}
</style>
