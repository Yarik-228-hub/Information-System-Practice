<template>
  <AdminLayout>
    <svg width="0" height="0" style="position: absolute;">
      <defs>
        <linearGradient id="circleGradient" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#6e00c1" /><stop offset="100%" stop-color="#00bfff" /></linearGradient>
      </defs>
    </svg>

    <div class="progress-dashboard">
      <div class="dashboard-header">
        <h1 class="dashboard-title">История достижений</h1>
        <p class="dashboard-subtitle">Обзор ваших успехов, сданных тестов и модулей</p>
      </div>

      <div class="analytics-grid">
        <div class="analytics-card card-center">
          <div class="circle-box">
            <svg class="progress-circle" viewBox="0 0 36 36">
              <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path class="circle-fill purple-fill" :stroke-dasharray="`${testRatioPercent}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <div class="circle-text">
              <span class="circle-number">{{ stats.completedTestsCount }}<span class="total-dash">/{{ stats.totalTestsCount }}</span></span>
            </div>
          </div>
          <span class="card-label">Выполнено тестов</span>
        </div>

        <div class="analytics-card card-center">
          <div class="circle-box">
            <svg class="progress-circle" viewBox="0 0 36 36">
              <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path class="circle-fill blue-fill" :stroke-dasharray="`${stats.averageScore}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <div class="circle-text">
              <span class="circle-number">{{ stats.averageScore }}<span class="percent-sign">%</span></span>
            </div>
          </div>
          <span class="card-label">Средний балл по тестам</span>
        </div>

        <div class="analytics-card last-lesson-card">
          <div class="card-icon-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6e00c1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
              <line x1="4" y1="22" x2="4" y2="15"></line>
            </svg>
          </div>
          <div class="last-lesson-info">
            <span class="card-label-alt">Последний пройденный урок</span>
            <template v-if="lastCompletedLesson">
              <h3 class="last-title">{{ lastCompletedLesson.prefix }}: {{ lastCompletedLesson.title }}</h3>
              <span class="last-module">{{ lastCompletedLesson.moduleTitle }}</span>
            </template>
            <p v-else class="no-data-text">Вы еще не начали обучение</p>
          </div>
        </div>
      </div>

      <div class="modules-section">
        <h2 class="section-title">Прогресс по учебным модулям</h2>
        
        <div v-if="modulesProgressList.length === 0" class="empty-state">
          <p>В системе пока нет доступных модулей.</p>
        </div>

        <div v-else class="modules-list-grid">
          <div v-for="mod in modulesProgressList" :key="mod.id" class="module-progress-card">
            <div class="mod-main-info">
              <span class="mod-category">{{ mod.category }}</span>
              <h3 class="mod-title">{{ mod.title }}</h3>
              <span class="mod-count-info">Пройдено уроков: <b>{{ mod.completedLessons }}</b> из <b>{{ mod.totalLessons }}</b></span>
            </div>

            <div class="mod-indicator-box">
              <div class="mini-circle-wrapper">
                <svg class="progress-circle" viewBox="0 0 36 36">
                  <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path class="circle-fill gradient-fill" :stroke-dasharray="`${mod.percent}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div class="mini-circle-text">{{ mod.percent }}%</div>
              </div>
              <router-link :to="`/student/modules/${mod.id}`" class="btn-to-mod">Перейти</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { computed } from 'vue'
import { useModulesStore } from '@/stores/modules'
import AdminLayout from '@/components/UIcomponents/AdminLayout.vue'

const modulesStore = useModulesStore()

const stats = computed(() => {
  let totalTests = 0
  let completedTests = 0
  let totalScoreSum = 0
  let scoresCount = 0

  modulesStore.modules.forEach(mod => {
    mod.lessons?.forEach(lesson => {
      const isTest = lesson.topic === 'Тестирование' || lesson.prefix?.includes('Тест') || lesson.title?.toLowerCase().includes('тест')
      
      if (isTest) {
        totalTests++
        if (lesson.status === 'completed') {
          completedTests++
          if (lesson.score) {
            const numericScore = parseInt(lesson.score.toString().replace('%', ''), 10)
            if (!isNaN(numericScore)) {
              totalScoreSum += numericScore
              scoresCount++
            }
          }
        }
      }
    })
  })

  return {
    totalTestsCount: totalTests,
    completedTestsCount: completedTests,
    averageScore: scoresCount > 0 ? Math.round(totalScoreSum / scoresCount) : 0
  }
})

const testRatioPercent = computed(() => {
  if (stats.value.totalTestsCount === 0) return 0
  return Math.round((stats.value.completedTestsCount / stats.value.totalTestsCount) * 100)
})

const lastCompletedLesson = computed(() => {
  let lastLesson = null
  let maxId = -1

  modulesStore.modules.forEach(mod => {
    mod.lessons?.forEach(lesson => {
      const isTest = lesson.topic === 'Тестирование' || lesson.prefix?.includes('Тест') || lesson.title?.toLowerCase().includes('тест')
      if (!isTest && lesson.status === 'completed') {
        if (lesson.id > maxId) {
          maxId = lesson.id
          lastLesson = {
            ...lesson,
            moduleTitle: mod.title
          }
        }
      }
    })
  })

  return lastLesson
})

const modulesProgressList = computed(() => {
  const list = modulesStore.modules || []
  return list.map(mod => {
    const percent = mod.totalLessons > 0 
      ? Math.round((mod.completedLessons / mod.totalLessons) * 100) 
      : 0
    return {
      id: mod.id,
      title: mod.title,
      category: mod.category,
      completedLessons: mod.completedLessons,
      totalLessons: mod.totalLessons,
      percent: percent
    }
  })
})
</script>

<style scoped>
.progress-dashboard {
  max-width: 1200px; /* Выставили вровень с остальными */
  margin: 0 auto;
  font-family: sans-serif;
  color: #1a1a1a;
}

.dashboard-header {
  margin-bottom: 32px;
}

.dashboard-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.dashboard-subtitle {
  font-size: 15px;
  color: #64748b;
  margin: 0;
}

/* Сетка виджетов аналитики */
.analytics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 40px;
}

.analytics-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px; /* Строгие 8px */
  padding: 24px;
  display: flex;
  box-sizing: border-box;
}

.card-center {
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

/* Стилизация SVG кругов */
.circle-box {
  position: relative;
  width: 110px;
  height: 110px;
  margin-bottom: 14px;
}

.progress-circle {
  width: 100%;
  height: 100%;
}

.circle-bg {
  fill: none;
  stroke: #f1f5f9;
  stroke-width: 3.2;
}

.circle-fill {
  fill: none;
  stroke-linecap: round;
  stroke-width: 3.2;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
  transition: stroke-dasharray 0.5s ease;
}

.purple-fill { stroke: #6e00c1; }
.blue-fill { stroke: #00bfff; }

.circle-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.circle-number {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a1a;
}

.total-dash {
  font-size: 14px;
  color: #94a3b8;
  font-weight: 500;
}

.percent-sign {
  font-size: 14px;
  color: #00bfff;
  margin-left: 1px;
}

.card-label {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
}

/* Стили виджета последнего урока */
.last-lesson-card {
  align-items: center;
  gap: 20px;
  border-left: 4px solid #6e00c1;
}

.card-icon-box {
  width: 48px;
  height: 48px;
  background: #f3e8ff;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  flex-shrink: 0;
}

.last-lesson-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.card-label-alt {
  font-size: 12px;
  text-transform: uppercase;
  font-weight: 700;
  color: #6e00c1;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}

.last-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #1a1a1a;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.last-module {
  font-size: 13px;
  color: #64748b;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.no-data-text {
  font-size: 14px;
  color: #94a3b8;
  margin: 0;
  font-style: italic;
}

/* Секция разбивки по модулям */
.modules-section {
  margin-top: 16px;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 20px;
}

.modules-list-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.module-progress-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mod-main-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mod-category {
  font-size: 11px;
  background: #f1f5f9;
  color: #475569;
  padding: 3px 8px;
  border-radius: 4px;
  width: fit-content;
  font-weight: 600;
  text-transform: uppercase;
}

.mod-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 4px 0;
}

.mod-count-info {
  font-size: 13px;
  color: #64748b;
}

.mod-count-info b {
  color: #1a1a1a;
}

/* Блок мини-круга справа для модуля */
.mod-indicator-box {
  display: flex;
  align-items: center;
  gap: 24px;
}

.mini-circle-wrapper {
  position: relative;
  width: 54px;
  height: 54px;
}

.gradient-fill {
  stroke: url(#circleGradient); /* Теперь градиент заиграет */
}

.mini-circle-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #1a1a1a;
}

.btn-to-mod {
  background: #f8f9fa;
  border: 1px solid #cbd5e1;
  color: #475569;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 6px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.btn-to-mod:hover {
  background: #6e00c1;
  border-color: #6e00c1;
  color: #ffffff;
}

.empty-state {
  text-align: center;
  padding: 40px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  color: #64748b;
}

@media (max-width: 900px) {
  .analytics-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .module-progress-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .mod-indicator-box {
    width: 100%;
    justify-content: space-between;
    border-top: 1px solid #f1f5f9;
    padding-top: 12px;
  }
}
</style>