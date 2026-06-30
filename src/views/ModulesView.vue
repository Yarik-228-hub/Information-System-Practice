<template>
  <AdminLayout>
    <div class="modules-page">
      <header class="page-header">
        <h1 class="page-title">Обучающие модули</h1>
        <p class="page-subtitle">
          Продолжайте обучение с того места, где остановились. Ваши успехи синхронизируются в реальном времени.
        </p>
      </header>

      <div class="modules-grid">
        <div v-for="module in modules" :key="module.id" class="module-card">
          <div class="card-header">
            <span class="badge">{{ module.category }}</span>
            <span class="lessons-count">{{ module.completedLessons }}/{{ module.totalLessons }} уроков</span>
          </div>

          <h2 class="module-title">{{ module.title }}</h2>
          <p class="module-desc">{{ module.description }}</p>

          <div class="progress-section">
            <div class="progress-info">
              <span class="progress-label">Прогресс</span>
              <span class="progress-percent">{{ calculateProgress(module) }}%</span>
            </div>
            <div class="progress-bar-track">
              <div 
                class="progress-bar-fill" 
                :style="{ width: calculateProgress(module) + '%' }"
              ></div>
            </div>
          </div>

          <router-link 
            :to="`/student/modules/${module.id}`"
            class="btn" 
            :class="module.completedLessons === 0 ? 'btn-outline' : 'btn-primary'"
          >
            {{ module.completedLessons === 0 ? 'Начать обучение' : 'Перейти' }}
          </router-link>
        </div>

        <div v-if="isAdmin" class="module-card request-card admin-add-card">
          <div class="request-content">
            <div class="request-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
            </div>
            <h3 class="request-title">Создать новый модуль</h3>
            <p class="request-desc">Добавьте новую тему, чтобы <br>начать наполнять её уроками.</p>
            <button class="btn btn-text" @click="openAdminModal">Создать модуль</button>
          </div>
        </div>

        <div v-else class="module-card request-card">
          <div class="request-content">
            <div class="request-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="11" stroke="currentColor" stroke-width="2"/>
                <path d="M12 7V17M7 12H17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
            <h3 class="request-title">Запросить новый модуль</h3>
            <p class="request-desc">Не нашли нужную тему?<br>Оставьте заявку на новый курс.</p>
            <button class="btn btn-text" @click="openStudentModal">Отправить запрос</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="isAdminModalOpen" class="modal-overlay" @click.self="closeAdminModal">
      <div class="modal-content">
        <h3>Новый модуль</h3>
        
        <div class="form-group">
          <label>Категория</label>
          <input v-model="newModule.category" placeholder="Например: Разработка" />
        </div>
        
        <div class="form-group">
          <label>Название модуля</label>
          <input v-model="newModule.title" placeholder="Например: Введение во Vue 3" />
        </div>
        
        <div class="form-group">
          <label>Описание</label>
          <textarea v-model="newModule.description" placeholder="О чем будет этот курс?"></textarea>
        </div>

        <div class="modal-actions">
          <button class="btn btn-outline" @click="closeAdminModal">Отмена</button>
          <button class="btn btn-primary" @click="createModule">Сохранить</button>
        </div>
      </div>
    </div>

    <div v-if="isStudentModalOpen" class="modal-overlay" @click.self="closeStudentModal">
      <div class="modal-content">
        <div v-if="isSuccess" class="success-state">
          <div class="success-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h3>Заявка улетела!</h3>
          <p>Администратор получит ваше сообщение на корпоративную почту.</p>
          <button class="btn btn-primary" @click="closeStudentModal" style="margin-top: 16px;">Понятно</button>
        </div>

        <template v-else>
          <h3>Запрос администратору</h3>
          <p>Опишите, какой модуль вы хотели бы пройти:</p>
          <textarea v-model="requestText" placeholder="Например: Хочу курс по продвинутому Vue.js..."></textarea>
          <div class="modal-actions">
            <button class="btn btn-outline" @click="closeStudentModal">Отмена</button>
            <button class="btn btn-primary" @click="sendStudentRequest">Отправить</button>
          </div>
        </template>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import AdminLayout from '@/components/UIcomponents/AdminLayout.vue'
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useModulesStore } from '@/stores/modules'

const authStore = useAuthStore()
const modulesStore = useModulesStore()

const isAdmin = computed(() => authStore.currentUser?.role === 'admin' || authStore.currentUser?.role === 'Администратор')

const modules = computed(() => modulesStore.modules)

const calculateProgress = (module) => {
  if (module.totalLessons === 0) return 0
  return Math.round((module.completedLessons / module.totalLessons) * 100)
}

const isAdminModalOpen = ref(false)
const newModule = ref({ category: '', title: '', description: '' })

const openAdminModal = () => {
  newModule.value = { category: '', title: '', description: '' }
  isAdminModalOpen.value = true
}

const closeAdminModal = () => {
  isAdminModalOpen.value = false
}

const createModule = () => {
  if (!newModule.value.title.trim() || !newModule.value.category.trim()) {
    alert('Заполните категорию и название!')
    return
  }

  modulesStore.addModule(newModule.value)
  closeAdminModal()
}

const isStudentModalOpen = ref(false)
const requestText = ref('')
const isSuccess = ref(false)

const openStudentModal = () => {
  isStudentModalOpen.value = true
  isSuccess.value = false
  requestText.value = ''
}

const closeStudentModal = () => {
  isStudentModalOpen.value = false
}

const sendStudentRequest = () => {
  if (!requestText.value.trim()) return
  isSuccess.value = true
}
</script>

<style scoped>
.modules-page { 
  max-width: 1200px; 
  margin: 0 auto; 
  font-family: sans-serif; 
  color: #1a1a1a; 
  box-sizing: border-box;
  padding: 0 16px; /* Отступы для мобилок */
}

.page-header { margin-bottom: 32px; }
.page-title { font-size: 28px; font-weight: 700; margin-bottom: 8px; }
.page-subtitle { color: #666; font-size: 16px; }

.modules-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); 
  gap: 24px; 
}

.module-card {
  background: #ffffff; 
  border: 1px solid #e5e7eb; 
  border-radius: 12px; 
  padding: 24px;
  display: flex; 
  flex-direction: column; 
  transition: border-color 0.2s ease;
  box-sizing: border-box; /* ФИКС: Ограничиваем карточку */
  max-width: 100%;
  overflow: hidden;
}

.module-card:hover { border-color: #d1d5db; }

.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }

.badge { background: #f1f5f9; color: #475569; padding: 4px 10px; border-radius: 6px; font-size: 13px; font-weight: 600; }
.lessons-count { font-size: 13px; color: #64748b; font-weight: 500; }

.module-title { font-size: 18px; font-weight: 600; margin-bottom: 8px; line-height: 1.3; }
.module-desc { color: #64748b; font-size: 14px; line-height: 1.5; margin-bottom: 24px; flex-grow: 1; }

.progress-section { margin-bottom: 20px; }

.progress-info { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 8px; }

.progress-bar-track { 
  width: 100%; 
  height: 6px; 
  background: #e2e8f0; 
  border-radius: 4px; 
  overflow: hidden; 
  box-sizing: border-box; /* ФИКС: Ограничиваем трек */
}

.progress-bar-fill { 
  height: 100%; 
  background: linear-gradient(90deg, #6E00C1, #00BFFF); 
  border-radius: 4px; 
  transition: width 0.3s ease; 
  max-width: 100%; /* ФИКС: Не даем заливке улететь за 100% */
}

.btn { 
  width: 100%; 
  padding: 12px; 
  border-radius: 8px; 
  font-weight: 600; 
  font-size: 14px; 
  cursor: pointer; 
  transition: all 0.2s; 
  border: none; 
  display: block; 
  text-align: center; 
  text-decoration: none; 
  box-sizing: border-box; 
}

.btn-primary { background: linear-gradient(100deg, #8A2BE2, #00BFFF); color: #ffffff; }
.btn-primary:hover { opacity: 0.9; }

.btn-outline { background: #ffffff; color: #0f172a; border: 1px solid #e2e8f0; }
.btn-outline:hover { background: #f8fafc; }

.request-card { background: #f8f5ff; border: 1px solid #ebdfff; align-items: center; justify-content: center; text-align: center; color: #6E00C1; }
.request-card:hover { border-color: #d8b4fe; }

.request-content { display: flex; flex-direction: column; align-items: center; }
.request-icon { margin-bottom: 16px; color: #6E00C1; }
.request-title { font-size: 16px; font-weight: 600; margin-bottom: 8px; color: #4b0082; }
.request-desc { font-size: 14px; line-height: 1.4; margin-bottom: 20px; opacity: 0.8; }

.btn-text { background: transparent; color: #6E00C1; font-weight: 700; padding: 0; }
.btn-text:hover { color: #4b0082; text-decoration: underline; }

.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
  background: rgba(0, 0, 0, 0.4); display: flex; justify-content: center; align-items: center; z-index: 100;
  padding: 16px; box-sizing: border-box;
}

.modal-content {
  background: white; padding: 32px; border-radius: 12px; width: 100%; max-width: 400px;
  display: flex; flex-direction: column; gap: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  box-sizing: border-box;
}

.modal-content h3 { margin: 0; font-size: 20px; color: #1a1a1a; }
.modal-content p { margin: 0; font-size: 14px; color: #4C4354; }

.modal-content textarea {
  width: 100%; height: 100px; padding: 12px; border: 1px solid #CFC2D7;
  border-radius: 8px; resize: none; font-family: inherit; font-size: 14px;
  box-sizing: border-box;
}

.modal-actions { display: flex; gap: 12px; margin-top: 8px; }

.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label { font-size: 13px; font-weight: 600; color: #4C4354; }

.form-group input, .form-group textarea {
  padding: 10px 12px; border: 1px solid #CFC2D7; border-radius: 6px;
  font-family: inherit; font-size: 14px; box-sizing: border-box; width: 100%;
}
.form-group textarea { height: 80px; resize: none; }

.success-state { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 16px 0; }
.success-icon { margin-bottom: 16px; animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }

@keyframes popIn { 0% { transform: scale(0.5); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }

@media (max-width: 768px) { 
  .modules-grid { grid-template-columns: 1fr; } 
  .modal-actions { flex-direction: column; }
  .modal-actions .btn { width: 100%; }
}
</style>