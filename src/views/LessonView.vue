<template>
  <StudentLayout>
    <div class="lesson-viewer-container" v-if="lesson">
      
      <div class="navigation-header">
        <router-link :to="`/student/modules/${moduleId}`" class="back-link">
          ← Вернуться к модулю
        </router-link>
        
        <span class="category-tag">{{ isTest ? lesson.title : lesson.topic }}</span>
      </div>

      <div v-if="!isTest" class="lecture-view">
        <div class="card">
          <div class="card-header">
            <span class="prefix">{{ lesson.prefix }}</span>
            <h1>{{ lesson.title }}</h1>
            <div class="meta-info">
              <span class="department">Отдел: {{ displayDepartment }}</span>
            </div>
          </div>
          
          <div class="card-body markdown-content lecture-text">
            {{ lesson.content }}
          </div>

          <div class="card-footer">
            <button 
              v-if="lesson.status !== 'completed'" 
              @click="finishLesson" 
              class="btn-complete-lesson"
            >
              Ознакомился, завершить урок
            </button>
            <div v-else class="completed-badge">
              <span class="check-icon">✓</span> Вы успешно прошли этот урок
            </div>
          </div>
        </div>
      </div>

      <div v-else class="quiz-view">
        <div v-if="quizState === 'intro'" class="card test-intro">
          <div class="test-intro-icon">📋</div>
          <span class="prefix">{{ lesson.prefix || 'Тестирование' }}</span>
          <h1>{{ lesson.title }}</h1>
          <p class="intro-desc">
            Вам предстоит пройти тест по теме <strong>{{ lesson.title }}</strong> для проверки полученных знаний. 
            Правильный ответ на каждый вопрос может быть только один.
          </p>
          
          <div class="test-stats-grid">
            <div class="stat-box">
              <span class="stat-val">{{ lesson.questions?.length || 0 }}</span>
              <span class="stat-lbl">Вопросов всего</span>
            </div>
            <div class="stat-box">
              <span class="stat-val">{{ displayDepartment }}</span>
              <span class="stat-lbl">Направление</span>
            </div>
          </div>

          <button v-if="lesson.status !== 'completed'" @click="startQuiz" class="btn-start-quiz">
            Начать тестирование
          </button>
          <div v-else class="completed-badge central-badge">
            <span class="check-icon">✓</span> Тест уже успешно пройден. Повторное прохождение недоступно.
          </div>
        </div>

        <div v-else-if="quizState === 'active'" class="card">
          <div class="quiz-progress-section">
            <div class="progress-labels">
              <span>Вопрос {{ currentQuestionIndex + 1 }} из {{ lesson.questions?.length || 0 }}</span>
              <span>Прогресс: {{ Math.round(((currentQuestionIndex) / (lesson.questions?.length || 1)) * 100) }}%</span>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar-fill" :style="{ width: ((currentQuestionIndex + 1) / (lesson.questions?.length || 1)) * 100 + '%' }"></div>
            </div>

            <div class="question-dots">
              <span 
                v-for="(q, idx) in lesson.questions" 
                :key="idx" 
                class="dot"
                :class="{ 
                  'active': idx === currentQuestionIndex,
                  'answered': answers[idx] !== undefined 
                }"
                @click="goToQuestion(idx)"
              >
                {{ idx + 1 }}
              </span>
            </div>
          </div>

          <div class="question-body" v-if="currentQuestion">
            <h2 class="question-text">{{ currentQuestion.text }}</h2>
            
            <div class="options-list">
              <label 
                v-for="(option, oIdx) in currentQuestion.options" 
                :key="oIdx" 
                class="option-item"
                :class="{ 'selected': answers[currentQuestionIndex] === oIdx }"
              >
                <input 
                  type="radio" 
                  :name="'q_' + currentQuestionIndex" 
                  :value="oIdx" 
                  v-model="answers[currentQuestionIndex]"
                  class="option-radio"
                >
                <span class="option-styled-box"></span>
                <span class="option-text">{{ option }}</span>
              </label>
            </div>
          </div>

          <div class="quiz-navigation">
            <button 
              @click="prevQuestion" 
              :disabled="currentQuestionIndex === 0" 
              class="btn-nav btn-secondary-outline"
            >
              Назад
            </button>
            
            <button 
              v-if="currentQuestionIndex < (lesson.questions?.length || 0) - 1"
              @click="nextQuestion" 
              :disabled="answers[currentQuestionIndex] === undefined"
              class="btn-nav btn-primary-gradient"
            >
              Дальше
            </button>
            <button 
              v-else
              @click="submitQuiz" 
              :disabled="answers[currentQuestionIndex] === undefined"
              class="btn-nav btn-finish"
            >
              Завершить тест
            </button>
          </div>
        </div>

        <div v-else-if="quizState === 'result'" class="card results-card">
          <div class="result-header">
            <div class="score-circle" :class="scoreClass">
              <span class="score-num">{{ scorePercent }}%</span>
              <span class="score-label">{{ correctAnswersCount }} из {{ lesson.questions?.length || 0 }}</span>
            </div>
            
            <h2>{{ scoreTitle }}</h2>
            <p class="result-feedback-message">{{ scoreFeedback }}</p>
          </div>

          <div class="error-review-section" v-if="lesson.questions">
            <h3>Разбор ответов</h3>
            <div v-for="(q, qIdx) in lesson.questions" :key="qIdx" class="review-item" :class="isAnswerCorrect(qIdx) ? 'correct-item' : 'wrong-item'">
              <div class="review-question-header">
                <span class="status-indicator">
                  {{ isAnswerCorrect(qIdx) ? '✓' : '✕' }}
                </span>
                <h4>Вопрос {{ qIdx + 1 }}: {{ q.text }}</h4>
              </div>
              
              <div class="review-options">
                <div 
                  v-for="(opt, oIdx) in q.options" 
                  :key="oIdx" 
                  class="review-option-row"
                  :class="{
                    'correct-highlight': oIdx === q.correctAnswerIndex,
                    'wrong-highlight': answers[qIdx] === oIdx && oIdx !== q.correctAnswerIndex
                  }"
                >
                  <span class="indicator-dot"></span>
                  <span class="option-lbl-text">{{ opt }}</span>
                  <span v-if="oIdx === q.correctAnswerIndex" class="badge-status-correct">Правильно</span>
                  <span v-if="answers[qIdx] === oIdx && oIdx !== q.correctAnswerIndex" class="badge-status-user">Ваш ответ</span>
                </div>
              </div>
            </div>
          </div>

          <div class="result-actions">
            <button @click="finishQuizFlow" class="btn-primary-gradient btn-exit">
              Завершить и сохранить результат
            </button>
          </div>
        </div>

      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useModulesStore } from '@/stores/modules'
import AdminLayout from '@/components/UIcomponents/AdminLayout.vue'

const route = useRoute()
const router = useRouter()
const modulesStore = useModulesStore()

const moduleId = route.params.moduleId
const lessonId = route.params.lessonId

const lesson = computed(() => {
  const data = modulesStore.getLessonById(moduleId, lessonId)
  if (!data) {
    router.push(`/student/modules/${moduleId}`)
  }
  return data
})

// Умный поиск правильного направления (чтобы не писать "Тестирование")
const displayDepartment = computed(() => {
  if (lesson.value?.department) return lesson.value.department
  
  if (lesson.value?.topic && lesson.value.topic !== 'Тестирование') {
    return lesson.value.topic
  }
  
  // Ищем родительский модуль и берем его категорию
  const parentModule = modulesStore.modules?.find(m => String(m.id) === String(moduleId))
  if (parentModule && parentModule.category) {
    return parentModule.category
  }
  
  return 'Общее направление'
})

const quizState = ref('intro')
const currentQuestionIndex = ref(0)
const answers = ref([])

watch(lesson, (newLesson) => {
  if (newLesson && newLesson.questions) {
    answers.value = Array(newLesson.questions.length).fill(undefined)
  }
}, { immediate: true })

const isTest = computed(() => {
  return lesson.value?.topic === 'Тестирование' || 
         lesson.value?.prefix?.includes('Тест') || 
         (lesson.value?.questions && lesson.value.questions.length > 0)
})

const currentQuestion = computed(() => {
  if (!lesson.value?.questions) return null
  return lesson.value.questions[currentQuestionIndex.value]
})

const finishLesson = () => {
  modulesStore.completeLesson(moduleId, lessonId)
  router.push(`/student/modules/${moduleId}`)
}

const startQuiz = () => {
  quizState.value = 'active'
  currentQuestionIndex.value = 0
}

const goToQuestion = (idx) => {
  currentQuestionIndex.value = idx
}

const nextQuestion = () => {
  if (currentQuestionIndex.value < lesson.value.questions.length - 1) {
    currentQuestionIndex.value++
  }
}

const prevQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
  }
}

const isAnswerCorrect = (qIdx) => {
  const q = lesson.value.questions[qIdx]
  return answers.value[qIdx] === q.correctAnswerIndex
}

const correctAnswersCount = computed(() => {
  if (!lesson.value?.questions) return 0
  return lesson.value.questions.reduce((acc, q, idx) => {
    return acc + (isAnswerCorrect(idx) ? 1 : 0)
  }, 0)
})

const scorePercent = computed(() => {
  if (!lesson.value?.questions || lesson.value.questions.length === 0) return 0
  return Math.round((correctAnswersCount.value / lesson.value.questions.length) * 100)
})

const scoreClass = computed(() => {
  if (scorePercent.value >= 80) return 'excellent'
  if (scorePercent.value >= 50) return 'good'
  return 'bad'
})

const scoreTitle = computed(() => {
  if (scorePercent.value === 100) return 'Отличный результат!'
  if (scorePercent.value >= 80) return 'Тест успешно пройден!'
  if (scorePercent.value >= 50) return 'Хороший результат!'
  return 'Нужно потренироваться'
})

const scoreFeedback = computed(() => {
  if (scorePercent.value >= 80) {
    return 'Вы великолепно усвоили материал этой темы и готовы двигаться дальше.'
  }
  if (scorePercent.value >= 50) {
    return 'Вы успешно ответили на большую часть вопросов. Рекомендуем изучить разбор ошибок ниже.'
  }
  return 'К сожалению, вы не набрали проходной балл. Рекомендуем перечитать лекционный материал и попробовать снова.'
})

const submitQuiz = () => {
  quizState.value = 'result'
}

const finishQuizFlow = () => {
  const scoreString = `${scorePercent.value}%`
  modulesStore.completeLesson(moduleId, lessonId, scoreString)
  router.push(`/student/modules/${moduleId}`)
}
</script>

<style scoped>
.lesson-viewer-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 30px 20px;
  font-family: 'Inter', -apple-system, sans-serif;
  color: #1e293b;
}

.navigation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.back-link {
  color: #64748b;
  text-decoration: none;
  font-weight: 500;
  font-size: 14px;
  transition: color 0.2s;
}

.back-link:hover {
  color: #6e00c1;
}

.category-tag {
  background: #f1f5f9;
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 9999px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 25px rgba(110, 0, 193, 0.04);
}

.prefix {
  font-size: 14px;
  font-weight: 700;
  color: #6e00c1;
  text-transform: uppercase;
  letter-spacing: 1px;
  display: block;
  margin-bottom: 8px;
}

h1 {
  font-size: 28px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.3;
  margin: 0 0 12px 0;
}

.meta-info {
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 16px;
  margin-bottom: 24px;
}

.department {
  font-size: 13px;
  color: #64748b;
}

.markdown-content.lecture-text {
  line-height: 1.8;
  font-size: 17px;
  color: #334155;
  white-space: pre-line;
}

.card-footer {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: flex-end;
}

.btn-complete-lesson {
  background: linear-gradient(100deg, #6e00c1, #8a2be2);
  color: white;
  border: none;
  padding: 14px 28px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(110, 0, 193, 0.2);
  transition: opacity 0.2s, transform 0.1s;
}

.btn-complete-lesson:hover {
  opacity: 0.95;
  transform: translateY(-1px);
}

.completed-badge {
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.central-badge {
  justify-content: center;
  margin-top: 16px;
  border-color: #c084fc;
  background: #f3e8ff;
  color: #6e00c1;
}

.check-icon {
  background: #10b981;
  color: white;
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 12px;
}

.central-badge .check-icon {
  background: #6e00c1;
}

.test-intro {
  text-align: center;
  padding: 48px 32px;
}

.test-intro-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.intro-desc {
  font-size: 16px;
  color: #475569;
  line-height: 1.6;
  max-width: 500px;
  margin: 0 auto 24px auto;
}

.test-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  max-width: 400px;
  margin: 0 auto 32px auto;
}

.stat-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.stat-val {
  font-size: 20px;
  font-weight: 700;
  color: #6e00c1;
}

.stat-lbl {
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
}

.btn-start-quiz {
  background: linear-gradient(100deg, #6e00c1, #8a2be2);
  color: white;
  border: none;
  padding: 16px 36px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(110, 0, 193, 0.25);
  transition: opacity 0.2s, transform 0.1s;
}

.btn-start-quiz:hover {
  opacity: 0.95;
  transform: translateY(-1px);
}

.quiz-progress-section {
  margin-bottom: 32px;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
  margin-bottom: 8px;
}

.progress-bar-container {
  height: 6px;
  background: #e2e8f0;
  border-radius: 9999px;
  overflow: hidden;
  margin-bottom: 16px;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #6e00c1, #8a2be2);
  border-radius: 9999px;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.question-dots {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.dot.active {
  background: #6e00c1;
  color: white;
  border-color: #6e00c1;
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(110, 0, 193, 0.3);
}

.dot.answered:not(.active) {
  background: #f3e8ff;
  color: #6e00c1;
  border-color: #c084fc;
}

.question-body {
  margin-bottom: 32px;
}

.question-text {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 20px;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.option-item:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.option-item.selected {
  background: #faf5ff;
  border-color: #c084fc;
  box-shadow: 0 0 0 1px #c084fc;
}

.option-radio {
  display: none;
}

.option-styled-box {
  width: 20px;
  height: 20px;
  border: 2px solid #cbd5e1;
  border-radius: 50%;
  margin-right: 16px;
  position: relative;
  flex-shrink: 0;
  transition: all 0.2s;
}

.option-item.selected .option-styled-box {
  border-color: #6e00c1;
}

.option-item.selected .option-styled-box::after {
  content: '';
  width: 10px;
  height: 10px;
  background: #6e00c1;
  border-radius: 50%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.option-text {
  font-size: 15px;
  font-weight: 500;
  color: #334155;
}

.quiz-navigation {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #f1f5f9;
  padding-top: 24px;
}

.btn-nav {
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary-outline {
  background: none;
  border: 1px solid #cbd5e1;
  color: #475569;
}

.btn-secondary-outline:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #94a3b8;
}

.btn-secondary-outline:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary-gradient {
  background: linear-gradient(100deg, #6e00c1, #8a2be2);
  color: white;
  border: none;
  box-shadow: 0 4px 10px rgba(110, 0, 193, 0.15);
}

.btn-primary-gradient:hover:not(:disabled) {
  opacity: 0.95;
}

.btn-primary-gradient:disabled {
  background: #cbd5e1;
  box-shadow: none;
  color: #94a3b8;
  cursor: not-allowed;
}

.btn-finish {
  background: #10b981;
  color: white;
  border: none;
  box-shadow: 0 4px 10px rgba(16, 185, 129, 0.2);
}

.btn-finish:hover:not(:disabled) {
  background: #059669;
}

.results-card {
  text-align: center;
  padding: 48px 32px;
}

.result-header {
  margin-bottom: 40px;
}

.score-circle {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  margin: 0 auto 24px auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-width: 8px;
  border-style: solid;
}

.score-circle.excellent {
  border-color: #10b981;
  background: #ecfdf5;
  color: #065f46;
}

.score-circle.good {
  border-color: #eab308;
  background: #fef9c3;
  color: #854d0e;
}

.score-circle.bad {
  border-color: #ef4444;
  background: #fef2f2;
  color: #991b1b;
}

.score-num {
  font-size: 32px;
  font-weight: 800;
}

.score-label {
  font-size: 12px;
  font-weight: 600;
  opacity: 0.8;
  margin-top: 4px;
}

.result-feedback-message {
  font-size: 15px;
  color: #475569;
  max-width: 500px;
  margin: 8px auto 0 auto;
}

.error-review-section {
  text-align: left;
  border-top: 1px solid #e2e8f0;
  padding-top: 32px;
  margin-bottom: 32px;
}

.error-review-section h3 {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 20px;
}

.review-item {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
}

.review-item.correct-item {
  background: #fcfdfd;
}

.review-item.wrong-item {
  background: #fffdfd;
  border-color: #fee2e2;
}

.review-question-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.status-indicator {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.correct-item .status-indicator {
  background: #d1fae5;
  color: #065f46;
}

.wrong-item .status-indicator {
  background: #fee2e2;
  color: #991b1b;
}

.review-question-header h4 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.review-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-left: 36px;
}

.review-option-row {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  font-size: 14px;
  background: #f8fafc;
}

.review-option-row.correct-highlight {
  background: #ecfdf5;
  border-color: #a7f3d0;
  color: #047857;
  font-weight: 600;
}

.review-option-row.wrong-highlight {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #b91c1c;
  font-weight: 600;
}

.indicator-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #cbd5e1;
  margin-right: 12px;
}

.correct-highlight .indicator-dot {
  background: #10b981;
}

.wrong-highlight .indicator-dot {
  background: #ef4444;
}

.option-lbl-text {
  flex: 1;
}

.badge-status-correct {
  background: #10b981;
  color: white;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
}

.badge-status-user {
  background: #dc2626;
  color: white;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
}

.result-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  border-top: 1px solid #e2e8f0;
  padding-top: 24px;
}

.btn-exit {
  padding: 14px 48px;
  font-weight: 700;
  font-size: 16px;
  border-radius: 8px;
}
</style>