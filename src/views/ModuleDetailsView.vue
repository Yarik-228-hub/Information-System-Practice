<template>
  <AdminLayout>
    <div class="module-details-page" v-if="moduleData">
      <div class="module-header">
        <div class="header-info">
          <div class="breadcrumbs">
            <router-link :to="isAdmin ? '/admin/modules' : '/student/modules'" class="back-link">Модули</router-link>
            <span class="separator">›</span>
            <span class="current">{{ moduleData.title }}</span>
          </div>
          
          <div class="title-row">
            <h1 class="module-title">{{ moduleData.title }}</h1>
            <button v-if="isAdmin" class="btn-delete-module" @click="handleDeleteModule" title="Удалить модуль">
              Удалить модуль
            </button>
          </div>

          <p class="module-desc">{{ moduleData.description }}</p>
        </div>

        <div class="header-progress">
          <div class="progress-stats">
            <span class="progress-text">Ваш прогресс</span>
            <span class="progress-percent">{{ progress }}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: progress + '%' }"></div>
          </div>
        </div>
      </div>

      <div class="admin-actions" v-if="isAdmin">
        <router-link :to="`/admin/modules/${moduleData.id}/lessons/create?type=lesson`" class="btn-add btn-add-lesson">
          + Добавить урок
        </router-link>
        <router-link :to="`/admin/modules/${moduleData.id}/lessons/create?type=test`" class="btn-add btn-add-test">
          + Добавить тест
        </router-link>
      </div>

      <div class="lessons-list">
        <div v-if="moduleData.lessons.length === 0" class="empty-lessons">
          <p>В этом модуле пока нет уроков или тестов.</p>
        </div>

        <div v-else v-for="lesson in moduleData.lessons" :key="lesson.id" class="lesson-card" :class="`status-${lesson.status}`">
          <div class="lesson-icon">
            <svg v-if="lesson.status === 'completed'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"></path></svg>
            <svg v-else-if="lesson.status === 'in-progress'" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <template v-else>
              <svg v-if="lesson.prefix.includes('Тест')" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"></path></svg>
              <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0110 0v4"></path></svg>
            </template>
          </div>

          <div class="lesson-info">
            <span class="lesson-prefix" :class="{ 'text-purple': lesson.status === 'in-progress' }">
              {{ lesson.prefix }} <span v-if="lesson.status === 'in-progress'">— В процессе</span>
            </span>
            <h3 class="lesson-title">{{ lesson.title }}</h3>
            
            <div v-if="isAdmin" class="admin-inline-controls">
              <router-link :to="`/admin/modules/${moduleData.id}/lessons/${lesson.id}/edit`" class="btn-inline-edit">Редактировать</router-link>
              <button @click="handleDeleteLesson(lesson.id)" class="btn-inline-delete">Удалить</button>
            </div>
          </div>

          <div class="lesson-action">
            <template v-if="lesson.status === 'completed'">
              <span class="completed-text">{{ lesson.score || 'Завершено' }}</span>
              <router-link :to="`/student/modules/${moduleData.id}/lesson/${lesson.id}`" class="arrow">›</router-link>
            </template>
            <template v-else-if="lesson.status === 'in-progress'">
              <router-link :to="`/student/modules/${moduleData.id}/lesson/${lesson.id}`" class="btn-continue">Продолжить</router-link>
            </template>
            <template v-else>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A0AEC0" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0110 0v4"></path></svg>
            </template>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useModulesStore } from '@/stores/modules'
import { useAuthStore } from '@/stores/auth'
import AdminLayout from '@/components/UIcomponents/AdminLayout.vue'

const route = useRoute()
const router = useRouter()
const modulesStore = useModulesStore()
const authStore = useAuthStore()

const isAdmin = computed(() => authStore.currentUser?.role === 'admin' || authStore.currentUser?.role === 'Администратор')
const moduleData = computed(() => modulesStore.getModuleById(route.params.moduleId))
const progress = computed(() => (moduleData.value && moduleData.value.totalLessons > 0) ? Math.round((moduleData.value.completedLessons / moduleData.value.totalLessons) * 100) : 0)

const handleDeleteModule = () => {
  if (confirm('Удалить модуль целиком?')) {
    modulesStore.deleteModule(moduleData.value.id)
    router.push('/admin/modules')
  }
}

const handleDeleteLesson = (lessonId) => {
  if (confirm('Удалить этот урок?')) {
    modulesStore.deleteLesson(moduleData.value.id, lessonId)
  }
}
</script>

<style scoped>
.module-details-page { 
  max-width: 1200px; 
  margin: 0 auto; 
  font-family: sans-serif; 
  color: #1a1a1a; 
}

.module-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: flex-start; /* Изменено для лучшего адаптива */
  margin-bottom: 40px; 
  gap: 40px; 
}

.header-info { 
  flex: 1; 
  min-width: 0; /* Фикс для длинных заголовков */
}

.breadcrumbs { 
  font-size: 14px; 
  color: #64748b; 
  margin-bottom: 12px; 
}

.back-link { 
  color: #64748b; 
  text-decoration: none; 
  transition: color 0.2s; 
}

.back-link:hover { 
  color: #6E00C1; 
}

.separator { 
  margin: 0 8px; 
}

.title-row { 
  display: flex; 
  align-items: center; 
  gap: 16px; 
  margin-bottom: 12px; 
  flex-wrap: wrap; /* Чтобы кнопка удаления могла переноситься */
}

.module-title { 
  font-size: 32px; 
  font-weight: 700; 
  margin: 0; 
  line-height: 1.2; 
  word-wrap: break-word; /* Фикс для длинных слов */
}

.btn-delete-module { 
  display: flex; 
  align-items: center; 
  gap: 6px; 
  background: #FEF2F2; 
  color: #DC2626; 
  border: 1px solid #FECACA; 
  padding: 6px 12px; 
  border-radius: 6px; 
  font-size: 13px; 
  font-weight: 600; 
  cursor: pointer; 
  transition: all 0.2s; 
  white-space: nowrap;
}

.btn-delete-module:hover { 
  background: #FEE2E2; 
  border-color: #FCA5A5; 
}

.module-desc { 
  font-size: 16px; 
  color: #475569; 
  line-height: 1.5; 
}

.header-progress { 
  width: 240px; 
  flex-shrink: 0; 
}

.progress-stats { 
  display: flex; 
  justify-content: space-between; 
  font-size: 14px; 
  font-weight: 600; 
  margin-bottom: 8px; 
}

.progress-track { 
  height: 8px; 
  background: #E2E8F0; 
  border-radius: 4px; 
  overflow: hidden; 
}

.progress-fill { 
  height: 100%; 
  background: linear-gradient(90deg, #6E00C1, #00BFFF); 
  border-radius: 4px; 
}

.admin-actions { 
  margin-bottom: 24px; 
  display: flex;
  gap: 12px;
  justify-content: flex-end; 
  flex-wrap: wrap;
}

.btn-add { 
  color: white; 
  padding: 12px 24px; 
  border-radius: 8px; 
  text-decoration: none; 
  font-weight: 600; 
  display: inline-flex; 
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(110, 0, 193, 0.15);
  transition: opacity 0.2s, transform 0.1s;
  cursor: pointer;
}

.btn-add-lesson { background: linear-gradient(100deg, #8A2BE2, #00BFFF); }
.btn-add-test { background: linear-gradient(100deg, #6E00C1, #8A2BE2); }

.btn-add:hover { 
  opacity: 0.9;
  transform: translateY(-1px);
}
.btn-add:active { transform: translateY(0); }

.lessons-list { 
  display: flex; 
  flex-direction: column; 
  gap: 16px; 
}

.empty-lessons { 
  background: #F8F9FA; 
  border: 1px dashed #CFC2D7; 
  border-radius: 8px; 
  padding: 40px; 
  text-align: center; 
  color: #64748b; 
  font-size: 16px; 
}

.lesson-card { 
  display: flex; 
  align-items: center; 
  padding: 20px 24px; 
  background: #FFFFFF; 
  border: 1px solid #E2E8F0; 
  border-radius: 8px; 
  transition: box-shadow 0.2s; 
}

.status-completed .lesson-icon { color: #10B981; background: #D1FAE5; }
.status-in-progress { border-color: #C4B5FD; background: #FAFAFF; }
.status-in-progress .lesson-icon { color: #6E00C1; background: #F3E8FF; }
.status-locked { opacity: 0.6; }
.status-locked .lesson-icon { color: #94A3B8; background: #F1F5F9; }

.lesson-icon { 
  width: 48px; 
  height: 48px; 
  border-radius: 8px; 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  margin-right: 20px; 
  flex-shrink: 0; 
}

.lesson-info { 
  flex: 1; 
  min-width: 0; /* Спасает от выталкивания кнопок */
}

.lesson-prefix { 
  font-size: 13px; 
  font-weight: 600; 
  color: #64748b; 
  display: block; 
  margin-bottom: 4px; 
}

.text-purple { color: #6E00C1; }

.lesson-title { 
  font-size: 16px; 
  font-weight: 600; 
  margin: 0; 
  word-wrap: break-word; /* Фикс длинных названий уроков */
}

.lesson-action { 
  display: flex; 
  align-items: center; 
  gap: 8px; 
  font-weight: 600; 
  font-size: 14px; 
  flex-shrink: 0;
}

.completed-text { color: #475569; }

.arrow { 
  color: #94A3B8; 
  font-size: 24px; 
  text-decoration: none; 
  display: inline-flex; 
  transition: color 0.2s; 
}
.arrow:hover { color: #6E00C1; }

.btn-continue { 
  background: linear-gradient(100deg, #8A2BE2, #00BFFF); 
  color: white; 
  text-decoration: none; 
  border: none; 
  padding: 10px 20px; 
  border-radius: 20px; 
  font-weight: 600; 
  display: inline-flex;
  justify-content: center;
  align-items: center;
  cursor: pointer; 
  transition: opacity 0.2s; 
}
.btn-continue:hover { opacity: 0.9; }

.admin-inline-controls { 
  margin-top: 8px; 
  display: flex; 
  gap: 12px; 
  flex-wrap: wrap;
}

.btn-inline-edit { 
  font-size: 12px; 
  color: #d97706; 
  text-decoration: none; 
  font-weight: 600; 
  background: #fef3c7; 
  padding: 4px 10px; 
  border-radius: 4px; 
}
.btn-inline-edit:hover { background: #fde68a; }

.btn-inline-delete { 
  font-size: 12px; 
  color: #dc2626; 
  background: #fee2e2; 
  border: none; 
  font-weight: 600; 
  padding: 4px 10px; 
  border-radius: 4px; 
  cursor: pointer; 
}
.btn-inline-delete:hover { background: #fca5a5; }

/* АДАПТИВ ДЛЯ ПЛАНШЕТОВ И МОБИЛОК */
@media (max-width: 768px) {
  .module-header {
    flex-direction: column;
    gap: 24px;
  }
  
  .header-progress {
    width: 100%;
  }

  .admin-actions {
    flex-direction: column;
  }
  
  .btn-add {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .lesson-card {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
    gap: 12px;
  }

  .lesson-icon {
    margin-right: 0;
  }

  .lesson-action {
    width: 100%;
    justify-content: flex-start;
  }

  .btn-continue {
    width: 100%;
  }
}
</style>