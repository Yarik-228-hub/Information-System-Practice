<template>
  <AdminLayout>
    <div class="edit-lesson-page">
      <div class="form-header">
        <router-link :to="`/student/modules/${moduleId}`" class="back-link">← Отмена</router-link>
        <h1>{{ isTestMode ? 'Редактирование теста' : 'Редактирование урока' }}</h1>
      </div>
      
      <form v-if="form" @submit.prevent="updateLesson" class="lesson-form">
        <div class="form-group">
          <label>Название {{ isTestMode ? 'теста' : 'урока' }}</label>
          <input v-model="form.title" type="text" required>
        </div>

        <div v-if="!isTestMode" class="form-group">
          <label>Тема урока</label>
          <input v-model="form.topic" type="text" required>
        </div>

        <div v-if="!isTestMode" class="form-group">
          <label>Направление / Отдел</label>
          <input v-model="form.department" type="text" placeholder="Например: отдел маркетинга">
        </div>

        <!-- Поля для лекции -->
        <div v-if="!isTestMode" class="form-group">
          <label>Текст лекции</label>
          <textarea v-model="form.content" required rows="12"></textarea>
        </div>

        <!-- Конструктор для тестов -->
        <div v-else class="test-constructor">
          <h2>Конструктор вопросов</h2>
          
          <div v-for="(q, qIdx) in form.questions" :key="qIdx" class="question-card-edit">
            <div class="q-card-header">
              <h3>Вопрос {{ qIdx + 1 }}</h3>
              <button 
                type="button" 
                class="btn-delete-q" 
                @click="removeQuestion(qIdx)" 
                v-if="form.questions.length > 1"
              >
                Удалить вопрос
              </button>
            </div>
            
            <div class="form-group">
              <input v-model="q.text" type="text" required placeholder="Введите текст вопроса" class="q-text-input">
            </div>

            <div class="options-edit-block">
              <label class="options-title-label">Варианты ответов (отметьте правильный радио-кнопкой):</label>
              
              <div v-for="(opt, optIdx) in q.options" :key="optIdx" class="option-row-edit">
                <input 
                  type="radio" 
                  :name="'edit_correct_' + qIdx" 
                  :value="optIdx" 
                  v-model="q.correctAnswerIndex" 
                  class="radio-correct"
                >
                <input v-model="q.options[optIdx]" type="text" required :placeholder="'Вариант ' + (optIdx + 1)" class="opt-text-input">
                <button 
                  type="button" 
                  class="btn-delete-opt" 
                  @click="removeOption(qIdx, optIdx)" 
                  :disabled="q.options.length <= 2"
                >
                  ✕
                </button>
              </div>

              <button type="button" class="btn-add-opt" @click="addOption(qIdx)">+ Добавить вариант</button>
            </div>
          </div>

          <button type="button" class="btn-add-q" @click="addQuestion">+ Добавить новый вопрос</button>
        </div>

        <button type="submit" class="btn-update">Сохранить изменения</button>
      </form>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useModulesStore } from '@/stores/modules'
import AdminLayout from '@/components/UIcomponents/AdminLayout.vue'

const route = useRoute()
const router = useRouter()
const modulesStore = useModulesStore()

const moduleId = route.params.moduleId
const lessonId = route.params.lessonId
const form = ref(null)

// Определяем режим на основе структуры данных загруженного урока
const isTestMode = computed(() => {
  return form.value && Array.isArray(form.value.questions)
})

onMounted(() => {
  const lesson = modulesStore.getLessonById(moduleId, lessonId)
  if (lesson) {
    // Глубокое копирование, чтобы изменения до отправки формы не влияли на глобальный store
    form.value = JSON.parse(JSON.stringify(lesson))
  } else {
    alert('Объект не найден!')
    router.push(`/student/modules/${moduleId}`)
  }
})

const addQuestion = () => {
  if (!form.value.questions) form.value.questions = []
  form.value.questions.push({
    text: '',
    options: ['', ''],
    correctAnswerIndex: 0
  })
}

const removeQuestion = (qIdx) => {
  if (form.value.questions.length > 1) {
    form.value.questions.splice(qIdx, 1)
  }
}

const addOption = (qIdx) => {
  form.value.questions[qIdx].options.push('')
}

const removeOption = (qIdx, optIdx) => {
  const q = form.value.questions[qIdx]
  if (q.options.length > 2) {
    q.options.splice(optIdx, 1)
    // Корректируем индекс правильного ответа при смещении элементов
    if (q.correctAnswerIndex === optIdx) {
      q.correctAnswerIndex = 0
    } else if (q.correctAnswerIndex > optIdx) {
      q.correctAnswerIndex--
    }
  }
}

const updateLesson = () => {
  modulesStore.updateLesson(moduleId, lessonId, form.value)
  alert('Изменения успешно сохранены!')
  router.push(`/student/modules/${moduleId}`)
}
</script>

<style scoped>
.edit-lesson-page { 
  max-width: 700px; 
  margin: 0 auto; 
  padding: 40px 20px; 
  font-family: sans-serif; 
}

.form-header { 
  margin-bottom: 30px; 
}

.back-link { 
  color: #64748b; 
  text-decoration: none; 
  font-size: 14px; 
}

h1 { 
  font-size: 28px; 
  margin-top: 10px; 
  color: #1a1a1a; 
}

.lesson-form { 
  background: #fff; 
  padding: 30px; 
  border: 1px solid #e2e8f0; 
  border-radius: 8px; 
}

.form-group { 
  margin-bottom: 20px; 
  display: flex;
  flex-direction: column;
}

label { 
  display: block; 
  margin-bottom: 8px; 
  font-weight: 600; 
  color: #334155; 
  font-size: 14px; 
}

input, 
textarea { 
  width: 100%; 
  padding: 12px; 
  border: 1px solid #cbd5e1; 
  border-radius: 6px; 
  font-size: 15px; 
  box-sizing: border-box;
  resize: none; 
}

input:focus, 
textarea:focus { 
  outline: none; 
  border-color: #6E00C1; 
}

/* Стили конструктора вопросов */
.test-constructor {
  margin-top: 10px;
  border-top: 1px solid #e2e8f0;
  padding-top: 24px;
  margin-bottom: 24px;
}

.test-constructor h2 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 16px;
}

.question-card-edit {
  border: 1px solid #CFC2D7;
  border-radius: 8px;
  padding: 20px;
  background: #fdfaff;
  margin-bottom: 20px;
}

.q-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.q-card-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #6E00C1;
  margin: 0;
}

.btn-delete-q {
  background: #FEE2E2;
  color: #DC2626;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  font-size: 12px;
}

.btn-delete-q:hover {
  background: #fca5a5;
}

.options-edit-block {
  margin-top: 15px;
}

.options-title-label {
  font-size: 13px;
  font-weight: 600;
  color: #4c4354;
  display: block;
  margin-bottom: 8px;
}

.option-row-edit {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.radio-correct {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #6E00C1;
}

.opt-text-input {
  flex: 1;
}

.btn-delete-opt {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 18px;
  cursor: pointer;
  padding: 0 5px;
}

.btn-delete-opt:hover:not(:disabled) {
  color: #DC2626;
}

.btn-delete-opt:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.btn-add-opt {
  background: none;
  border: 1px dashed #6E00C1;
  color: #6E00C1;
  padding: 6px 16px;
  border-radius: 4px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  margin-top: 5px;
}

.btn-add-opt:hover {
  background: #f5e6ff;
}

.btn-add-q {
  background: #f5e6ff;
  border: 1px solid #6E00C1;
  color: #6E00C1;
  padding: 12px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  width: 100%;
  text-align: center;
  margin-bottom: 24px;
}

.btn-add-q:hover {
  background: #ede0ff;
}

/* Обновленная кнопка с градиентом */
.btn-update { 
  background: linear-gradient(100deg, #8A2BE2, #00BFFF); 
  color: white; 
  border: none; 
  padding: 14px 28px; 
  border-radius: 6px; 
  cursor: pointer; 
  font-weight: 600; 
  font-size: 16px; 
  width: 100%; 
  transition: opacity 0.2s; 
}

.btn-update:hover { 
  opacity: 0.9; 
}
</style>