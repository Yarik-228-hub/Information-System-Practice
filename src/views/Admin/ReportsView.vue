<template>
  <AdminLayout>
    <div class="reports-container">
      <div class="reports-header-section">
        <div>
          <h1 class="reports-title">Отчетность и успеваемость</h1>
          <p class="reports-subtitle">Продолжайте мониторинг прохождения курсов и результатов тестирования сотрудников.</p>
        </div>
        
        <div class="header-actions">
          <button @click="toggleDemoData" class="btn-demo" :class="{ 'demo-active': isDemoActive }">
            <span class="pulse-indicator" v-if="isDemoActive"></span>
            {{ isDemoActive ? 'Демо-режим активен' : 'Включить демо-данные' }}
          </button>
          <button @click="exportToCSV" class="btn-export">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Экспорт в CSV
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ totalUsers }}</span>
            <span class="kpi-label">Сотрудников в системе</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ totalModulesCount }}</span>
            <span class="kpi-label">Активных модулей</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ totalCompletedLessons }}</span>
            <span class="kpi-label">Пройденных уроков</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="7"></circle>
              <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
            </svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ averageScore }}%</span>
            <span class="kpi-label">Средний балл тестов</span>
          </div>
        </div>
      </div>

      <div class="table-controls-card">
        <div class="tabs-row-wrapper">
          <div class="tabs-row">
            <button 
              v-for="tab in tabs" 
              :key="tab.id" 
              class="tab-btn" 
              :class="{ active: activeTab === tab.id }"
              @click="activeTab = tab.id"
            >
              {{ tab.name }}
            </button>
          </div>
        </div>

        <div class="filters-grid" :class="{ 'triple-filters': activeTab === 'tests' }">
          <div class="search-box">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="Поиск по имени сотрудника..."
              class="search-input"
            />
          </div>

          <div class="select-box">
            <select v-model="selectedProfession" class="filter-select">
              <option value="">Все профессии</option>
              <option v-for="prof in uniqueProfessions" :key="prof" :value="prof">
                {{ prof }}
              </option>
            </select>
          </div>

          <div class="select-box" v-if="activeTab === 'tests'">
            <select v-model="selectedResultType" class="filter-select">
              <option value="">Любой балл</option>
              <option value="excellent">Отличный (80%+)</option>
              <option value="good">Средний (50%-79%)</option>
              <option value="bad">Низкий (менее 50%)</option>
            </select>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'users'" class="data-table-wrapper">
        <table class="analytics-table">
          <thead>
            <tr>
              <th>Сотрудник</th>
              <th>Профессия</th>
              <th>Пройдено уроков / тестов</th>
              <th>Общий прогресс</th>
              <th>Средний балл</th>
              <th class="text-right">Детали</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredUsersData.length === 0">
              <td colspan="6" class="empty-table-state">
                Данные по сотрудникам не найдены. Измените параметры фильтра.
              </td>
            </tr>
            <template v-else v-for="user in filteredUsersData" :key="user.email">
              <tr class="user-row">
                <td>
                  <div class="user-info-cell">
                    <div class="avatar">{{ user.name.charAt(0).toUpperCase() }}</div>
                    <div>
                      <span class="user-email">{{ user.name }}</span>
                      <span class="user-sub-label">{{ user.email }}</span>
                    </div>
                  </div>
                </td>
                <td><span class="profession-badge">{{ user.profession }}</span></td>
                <td><span class="lessons-count-badge">{{ user.completedCount }} / {{ totalLessonsInSystem }}</span></td>
                <td>
                  <div class="progress-bar-column">
                    <span class="progress-lbl">{{ Math.round((user.completedCount / (totalLessonsInSystem || 1)) * 100) }}%</span>
                    <div class="mini-bar">
                      <div class="mini-bar-fill" :style="{ width: ((user.completedCount / (totalLessonsInSystem || 1)) * 100) + '%' }"></div>
                    </div>
                  </div>
                </td>
                <td>
                  <span v-if="user.avgScore !== null" class="score-badge" :class="getScoreClass(user.avgScore)">
                    {{ user.avgScore }}%
                  </span>
                  <span v-else class="no-score">—</span>
                </td>
                <td class="text-right">
                  <button @click="toggleUserExpand(user.email)" class="btn-toggle-details">
                    {{ expandedUser === user.email ? 'Скрыть ▲' : 'Подробно ▼' }}
                  </button>
                </td>
              </tr>
              <tr v-if="expandedUser === user.email" class="expanded-detail-row">
                <td colspan="6">
                  <div class="user-details-card">
                    <h4>История активности: {{ user.name }}</h4>
                    <div class="lessons-grid">
                      <div v-for="item in user.details" :key="item.lessonId" class="user-lesson-log-card">
                        <div class="log-header">
                          <span class="log-prefix">{{ item.prefix }}</span>
                          <span class="log-status-tag">Пройден</span>
                        </div>
                        <h5 class="log-title">{{ item.title }}</h5>
                        <div class="log-meta">
                          <span>Тема: <strong>{{ item.topic }}</strong></span>
                          <span v-if="item.score" class="score-meta">
                            Результат: <strong :class="getScoreClass(parseInt(item.score))">{{ item.score }}</strong>
                          </span>
                        </div>
                      </div>
                      <div v-if="user.details.length === 0" class="empty-details">
                        У этого пользователя еще нет завершенных уроков.
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div v-if="activeTab === 'tests'" class="data-table-wrapper">
        <table class="analytics-table">
          <thead>
            <tr>
              <th>Сотрудник</th>
              <th>Тест</th>
              <th>Раздел / Тема</th>
              <th>Результат теста</th>
              <th>Оценка</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredTestsData.length === 0">
              <td colspan="6" class="empty-table-state">Результаты тестирования не найдены.</td>
            </tr>
            <tr v-else v-for="(test, tIdx) in filteredTestsData" :key="tIdx" class="user-row">
              <td><span class="user-email-text">{{ test.name }}</span></td>
              <td><span class="test-title">{{ test.lessonTitle }}</span></td>
              <td><span class="module-title-tag">{{ test.moduleTitle }}</span></td>
              <td>
                <div class="progress-bar-column">
                  <span class="progress-lbl font-bold" :class="getScoreClass(test.score)">{{ test.score }}%</span>
                  <div class="mini-bar">
                    <div class="mini-bar-fill flat-color" :class="getScoreClass(test.score)" :style="{ width: test.score + '%' }"></div>
                  </div>
                </div>
              </td>
              <td><span class="grade-text">{{ getGradeText(test.score) }}</span></td>
              <td>
                <span class="badge-status-pill" :class="getScoreClass(test.score)">
                  {{ test.score >= 80 ? 'Сдано отлично' : test.score >= 50 ? 'Сдано' : 'Не сдано' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="activeTab === 'professions'" class="professions-view">
        <div class="prof-stats-grid">
          <div v-for="prof in professionMetrics" :key="prof.name" class="prof-card">
            <div class="prof-card-header">
              <h3>{{ prof.name }}</h3>
              <span class="prof-users-count">{{ prof.usersCount }} сотр.</span>
            </div>
            <div class="prof-body">
              <div class="prof-metric-row">
                <span>Пройдено уроков суммарно:</span>
                <strong class="text-slate">{{ prof.totalLessonsCompleted }}</strong>
              </div>
              <div class="prof-metric-row">
                <span>Средний балл тестов:</span>
                <strong v-if="prof.avgScore !== null" :class="getScoreClass(prof.avgScore)">{{ prof.avgScore }}%</strong>
                <span v-else class="no-score">нет тестов</span>
              </div>
              <div class="prof-progress">
                <div class="prof-progress-labels">
                  <span>Средний прогресс по профессии</span>
                  <span>{{ prof.averageProgress }}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" :style="{ width: prof.averageProgress + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="professionMetrics.length === 0" class="empty-table-state col-span-full">
            Нет данных по профессиям.
          </div>
        </div>
      </div>

    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useModulesStore } from '@/stores/modules'
import AdminLayout from '@/components/UIcomponents/AdminLayout.vue'

const modulesStore = useModulesStore()

const activeTab = ref('users')
const tabs = [
  { id: 'users', name: 'Успеваемость сотрудников' },
  { id: 'tests', name: 'Результаты тестов' },
  { id: 'professions', name: 'Анализ по профессиям' }
]

const searchQuery = ref('')
const selectedProfession = ref('')
const selectedResultType = ref('')
const expandedUser = ref(null)
const isDemoActive = ref(false)

const demoUsersInfo = {
  'ivanov@company.com': { name: 'Иван Иванов', profession: 'Менеджер по продажам' },
  'sidorov@company.com': { name: 'Петр Сидоров', profession: 'SMM-специалист' },
  'petrova@company.com': { name: 'Анна Петрова', profession: 'HR-менеджер' },
  'smirnov@company.com': { name: 'Алексей Смирнов', profession: 'Fullstack-разработчик' }
}
const demoProgress = {
  'ivanov@company.com': { '1': { status: 'completed', score: null }, '2': { status: 'completed', score: null }, '3': { status: 'completed', score: '90%' }, '4': { status: 'completed', score: '100%' } },
  'sidorov@company.com': { '1': { status: 'completed', score: null }, '2': { status: 'completed', score: null }, '3': { status: 'completed', score: '75%' } },
  'petrova@company.com': { '1': { status: 'completed', score: null }, '3': { status: 'completed', score: '45%' } },
  'smirnov@company.com': { '1': { status: 'completed', score: null }, '2': { status: 'completed', score: null }, '3': { status: 'completed', score: '85%' }, '4': { status: 'completed', score: '80%' } }
}

const toggleDemoData = () => {
  isDemoActive.value = !isDemoActive.value
  expandedUser.value = null
}

const realProgress = computed(() => modulesStore.usersProgress || {})
const activeProgress = computed(() => isDemoActive.value ? demoProgress : realProgress.value)

const getUserInfo = (email) => {
  if (isDemoActive.value && demoUsersInfo[email]) return demoUsersInfo[email]
  const storedUsers = JSON.parse(localStorage.getItem('qscape_users') || '[]')
  const user = storedUsers.find(u => u.email === email)
  const fallbackName = email.split('@')[0]
  if (user) return { name: user.fullName || user.name || fallbackName, profession: user.profession || 'Без профессии' }
  return { name: fallbackName, profession: 'Без профессии' }
}

const findLessonInModules = (lessonId) => {
  const modules = modulesStore.modules || []
  for (const mod of modules) {
    const lesson = mod.lessons?.find(l => l.id === Number(lessonId))
    if (lesson) return { ...lesson, moduleTitle: mod.title }
  }
  return null
}

const totalLessonsInSystem = computed(() => {
  const modules = modulesStore.modules || []
  return modules.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0)
})

const totalModulesCount = computed(() => modulesStore.modules?.length || 0)
const totalUsers = computed(() => Object.keys(activeProgress.value).length)

const totalCompletedLessons = computed(() => {
  let count = 0
  for (const email in activeProgress.value) {
    for (const lessonId in activeProgress.value[email]) {
      if (activeProgress.value[email][lessonId]?.status === 'completed') count++
    }
  }
  return count
})

const averageScore = computed(() => {
  let totalScore = 0
  let count = 0
  for (const email in activeProgress.value) {
    for (const lessonId in activeProgress.value[email]) {
      const entry = activeProgress.value[email][lessonId]
      if (entry?.status === 'completed' && entry.score) {
        const numericScore = parseInt(entry.score)
        if (!isNaN(numericScore)) { totalScore += numericScore; count++ }
      }
    }
  }
  return count > 0 ? Math.round(totalScore / count) : 0
})

const uniqueProfessions = computed(() => {
  const profs = new Set()
  Object.keys(activeProgress.value).forEach(email => {
    const userInfo = getUserInfo(email)
    if (userInfo.profession) profs.add(userInfo.profession)
  })
  return Array.from(profs)
})

const toggleUserExpand = (email) => {
  expandedUser.value = expandedUser.value === email ? null : email
}

const getScoreClass = (score) => {
  const s = parseInt(score)
  if (isNaN(s)) return 'neutral'
  if (s >= 80) return 'excellent'
  if (s >= 50) return 'good'
  return 'bad'
}

const getGradeText = (score) => {
  const s = parseInt(score)
  if (isNaN(s)) return 'Пройдено'
  if (s === 100) return 'Идеально 🌟'
  if (s >= 80) return 'Отлично'
  if (s >= 50) return 'Хорошо'
  return 'Неудовлетворительно'
}

const filteredUsersData = computed(() => {
  const list = []
  for (const email in activeProgress.value) {
    const userInfo = getUserInfo(email)
    const userProg = activeProgress.value[email]
    const completedLessons = []
    let totalScoreSum = 0
    let scoreCount = 0

    for (const lessonId in userProg) {
      const entry = userProg[lessonId]
      if (entry?.status === 'completed') {
        const lessonInfo = findLessonInModules(lessonId)
        if (lessonInfo) {
          completedLessons.push({ lessonId, title: lessonInfo.title, prefix: lessonInfo.prefix, topic: lessonInfo.topic, score: entry.score })
        } else if (isDemoActive.value) {
          completedLessons.push({ lessonId, title: lessonId === '3' ? 'Исследование целевой аудитории (Тест)' : 'Введение в основы маркетинга', prefix: lessonId === '3' ? 'Тест 1' : 'Урок', topic: 'Маркетинг', score: entry.score })
        }
        if (entry.score) {
          const num = parseInt(entry.score)
          if (!isNaN(num)) { totalScoreSum += num; scoreCount++ }
        }
      }
    }
    list.push({ 
      email, name: userInfo.name, profession: userInfo.profession, 
      completedCount: completedLessons.length, 
      avgScore: scoreCount > 0 ? Math.round(totalScoreSum / scoreCount) : null, 
      details: completedLessons 
    })
  }
  return list.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesProf = !selectedProfession.value || item.profession === selectedProfession.value
    return matchesSearch && matchesProf
  })
})

const filteredTestsData = computed(() => {
  const list = []
  for (const email in activeProgress.value) {
    const userInfo = getUserInfo(email)
    for (const lessonId in activeProgress.value[email]) {
      const entry = activeProgress.value[email][lessonId]
      if (entry?.status === 'completed' && entry.score) {
        const lessonInfo = findLessonInModules(lessonId)
        const numericScore = parseInt(entry.score)
        list.push({ 
          email, name: userInfo.name, profession: userInfo.profession, 
          lessonTitle: lessonInfo ? lessonInfo.title : `Тестирование по теме (${lessonId})`, 
          moduleTitle: lessonInfo ? lessonInfo.moduleTitle : 'Маркетинг для начинающих', 
          score: isNaN(numericScore) ? 0 : numericScore 
        })
      }
    }
  }
  return list.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesProf = !selectedProfession.value || item.profession === selectedProfession.value
    let matchesScore = true
    if (selectedResultType.value === 'excellent') matchesScore = item.score >= 80
    else if (selectedResultType.value === 'good') matchesScore = item.score >= 50 && item.score < 80
    else if (selectedResultType.value === 'bad') matchesScore = item.score < 50
    return matchesSearch && matchesProf && matchesScore
  })
})

const professionMetrics = computed(() => {
  const profsMap = {}
  filteredUsersData.value.forEach(user => {
    const pName = user.profession || 'Без профессии'
    if (!profsMap[pName]) {
      profsMap[pName] = { name: pName, usersCount: 0, totalLessonsCompleted: 0, scoresSum: 0, scoresCount: 0, progressSum: 0 }
    }
    const prof = profsMap[pName]
    prof.usersCount++
    prof.totalLessonsCompleted += user.completedCount
    prof.progressSum += Math.round((user.completedCount / (totalLessonsInSystem.value || 1)) * 100)
    if (user.avgScore !== null) { prof.scoresSum += user.avgScore; prof.scoresCount++ }
  })
  return Object.values(profsMap).map(prof => ({
    name: prof.name, usersCount: prof.usersCount, totalLessonsCompleted: prof.totalLessonsCompleted,
    avgScore: prof.scoresCount > 0 ? Math.round(prof.scoresSum / prof.scoresCount) : null,
    averageProgress: Math.round(prof.progressSum / prof.usersCount)
  }))
})

const exportToCSV = () => {
  let csvContent = "data:text/csv;charset=utf-8,\uFEFF"
  csvContent += "Сотрудник;Профессия;Пройдено уроков;Общий прогресс %;Средний балл тестов %\n"
  filteredUsersData.value.forEach(user => {
    const progressPercent = Math.round((user.completedCount / (totalLessonsInSystem.value || 1)) * 100)
    csvContent += `${user.name};${user.profession};${user.completedCount};${progressPercent};${user.avgScore !== null ? `${user.avgScore}%` : 'нет результатов'}\n`
  })
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", `reports_export_${Date.now()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<style scoped>
.reports-container {
  max-width: 1200px;
  margin: 0 auto;
  font-family: inherit;
  color: #1a1a1a;
}

.reports-header-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
  gap: 20px;
  flex-wrap: wrap;
}
.reports-title { font-size: 28px; font-weight: 700; margin: 0 0 8px 0; }
.reports-subtitle { font-size: 15px; color: #64748b; margin: 0; }

.header-actions { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.btn-demo, .btn-export {
  padding: 10px 16px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;
  display: flex; align-items: center; gap: 8px; transition: all 0.2s;
}
.btn-demo { background: #ffffff; color: #1a1a1a; border: 1px solid #e2e8f0; }
.btn-demo:hover { background: #f8fafc; }
.btn-demo.demo-active { background: #ecfdf5; color: #065f46; border-color: #a7f3d0; }
.pulse-indicator {
  width: 8px; height: 8px; background-color: #10b981; border-radius: 50%;
  animation: pulse 1.5s infinite;
}
@keyframes pulse { 0% { transform: scale(0.9); opacity: 1; } 50% { transform: scale(1.3); opacity: 0.5; } 100% { transform: scale(0.9); opacity: 1; } }

.btn-export { background: linear-gradient(100deg, #8A2BE2, #00BFFF); color: white; border: none; }
.btn-export:hover { opacity: 0.9; }

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px; margin-bottom: 32px;
}
.kpi-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; display: flex; align-items: center; gap: 16px; }
.kpi-icon { width: 48px; height: 48px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.kpi-icon.blue { background: #eff6ff; color: #3b82f6; }
.kpi-icon.purple { background: #faf5ff; color: #6e00c1; }
.kpi-icon.green { background: #ecfdf5; color: #10b981; }
.kpi-icon.orange { background: #fff7ed; color: #f97316; }
.kpi-value { font-size: 24px; font-weight: 700; display: block; }
.kpi-label { font-size: 13px; color: #64748b; }

.table-controls-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 20px; }

/* Обёртка вкладок для мобильного скролла */
.tabs-row-wrapper { overflow-x: auto; margin-bottom: 16px; padding-bottom: 8px; }
.tabs-row { display: flex; gap: 8px; border-bottom: 1px solid #e2e8f0; white-space: nowrap; width: max-content; padding-bottom: 16px; }
.tab-btn { background: none; border: none; padding: 8px 16px; font-size: 14px; font-weight: 600; color: #64748b; cursor: pointer; border-radius: 6px; }
.tab-btn:hover { background: #f8fafc; color: #1a1a1a; }
.tab-btn.active { background: #f3e8ff; color: #6e00c1; }

.filters-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
.filters-grid.triple-filters { grid-template-columns: 2fr 1fr 1fr; }
.search-box { position: relative; display: flex; align-items: center; }
.search-icon { position: absolute; left: 14px; color: #94a3b8; }
.search-input { width: 100%; padding: 10px 10px 10px 40px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; outline: none; }
.search-input:focus { border-color: #6e00c1; }
.filter-select { width: 100%; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #ffffff; outline: none; }

/* Обёртка таблицы для горизонтального скролла */
.data-table-wrapper { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; width: 100%; }
.analytics-table { width: 100%; border-collapse: collapse; min-width: 900px; }
.analytics-table th { background: #f8fafc; padding: 14px 20px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; text-align: left;}
.analytics-table td { padding: 14px 20px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }

.user-row:hover { background: #fafaff; }
.user-info-cell { display: flex; align-items: center; gap: 12px; }
.avatar { width: 36px; height: 36px; border-radius: 50%; background: #f3e8ff; color: #6e00c1; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0;}
.user-email { font-weight: 600; display: block; }
.user-sub-label { font-size: 12px; color: #64748b; }
.profession-badge { background: #f1f5f9; color: #475569; font-weight: 600; font-size: 12px; padding: 4px 10px; border-radius: 6px; }
.lessons-count-badge { background: #ecfdf5; color: #065f46; font-weight: 600; font-size: 12px; padding: 4px 10px; border-radius: 6px; white-space: nowrap; }

.progress-bar-column { display: flex; flex-direction: column; gap: 6px; min-width: 140px; }
.progress-lbl { font-size: 12px; font-weight: 700; color: #475569; }
.mini-bar { height: 6px; background: #e2e8f0; border-radius: 3px; overflow: hidden; width: 100%; }
.mini-bar-fill { height: 100%; background: linear-gradient(90deg, #6e00c1, #00bfff); border-radius: 3px; }
.mini-bar-fill.flat-color { background-image: none; }
.mini-bar-fill.excellent { background: #10b981; }
.mini-bar-fill.good { background: #f59e0b; }
.mini-bar-fill.bad { background: #ef4444; }

.score-badge, .badge-status-pill { font-weight: 600; font-size: 13px; padding: 4px 8px; border-radius: 6px; white-space: nowrap; }
.score-badge.excellent, .badge-status-pill.excellent { background: #10b981; color: white; }
.score-badge.good, .badge-status-pill.good { background: #f59e0b; color: white; }
.score-badge.bad, .badge-status-pill.bad { background: #ef4444; color: white; }
.grade-text { font-weight: 600; }
.no-score { color: #94a3b8; }
.text-right { text-align: right; }
.empty-table-state { text-align: center; padding: 48px; color: #64748b; }

.btn-toggle-details { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; white-space: nowrap;}
.expanded-detail-row { background: #f8fafc; }
.user-details-card { padding: 20px; border-radius: 8px; background: #ffffff; border: 1px solid #e2e8f0; margin: 12px 20px; }
.lessons-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.user-lesson-log-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; }
.log-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.log-prefix { font-size: 11px; font-weight: 700; color: #6e00c1; }
.log-status-tag { font-size: 10px; font-weight: 600; background: #d1fae5; color: #065f46; padding: 2px 6px; border-radius: 4px; }
.log-title { font-size: 14px; font-weight: 600; margin: 0 0 12px 0; }
.log-meta { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #64748b; }

.prof-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; }
.prof-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; display: flex; flex-direction: column; }
.prof-card-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 16px; margin-bottom: 16px; }
.prof-users-count { font-size: 13px; font-weight: 600; color: #64748b; background: #f1f5f9; padding: 4px 10px; border-radius: 6px; }
.prof-metric-row { display: flex; justify-content: space-between; font-size: 14px; color: #475569; margin-bottom: 12px;}
.prof-metric-row .text-slate { color: #1a1a1a; font-weight: 600; }
.prof-progress-labels { display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: #64748b; margin-bottom: 6px; }
.progress-track { height: 6px; background: #e2e8f0; border-radius: 3px; overflow: hidden; width: 100%; box-sizing: border-box; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #6e00c1, #00bfff); border-radius: 3px; max-width: 100%;}

/* --- ГЛАВНЫЕ АДАПТИВНЫЕ ПРАВИЛА --- */
@media (max-width: 768px) {
  .reports-header-section { flex-direction: column; align-items: flex-start; }
  .header-actions { width: 100%; justify-content: stretch; }
  .btn-demo, .btn-export { flex: 1; justify-content: center; }
  .filters-grid, .filters-grid.triple-filters { grid-template-columns: 1fr; }
  .kpi-grid { grid-template-columns: 1fr; }
}
</style>