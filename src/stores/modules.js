import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useAuthStore } from './auth'

export const useModulesStore = defineStore('modules', () => {
  const authStore = useAuthStore()

  const defaultModules = [
    {
      id: 1, 
      category: 'Маркетинг', 
      title: 'Маркетинг для начинающих', 
      description: 'Основы стратегического планирования, анализа конкурентов и работы с рекламными инструментами.',
      lessons: [
        { id: 1, prefix: 'Урок 1', title: 'Введение в основы маркетинга', topic: 'Маркетинг', content: 'Контент урока 1...' },
        { id: 2, prefix: 'Урок 2', title: 'Исследование целевой аудитории', topic: 'Маркетинг', content: 'Контент урока 2...' }
      ]
    }
  ]

  const savedModules = localStorage.getItem('qscape_modules')
  const rawModules = ref(savedModules ? JSON.parse(savedModules) : defaultModules)

  const savedProgress = localStorage.getItem('qscape_users_progress')
  const usersProgress = ref(savedProgress ? JSON.parse(savedProgress) : {})

  watch(rawModules, (state) => {
    localStorage.setItem('qscape_modules', JSON.stringify(state))
  }, { deep: true })

  watch(usersProgress, (state) => {
    localStorage.setItem('qscape_users_progress', JSON.stringify(state))
  }, { deep: true })

  const currentUserEmail = computed(() => authStore.currentUser?.email || 'guest')

  const studentModules = computed(() => {
    const email = currentUserEmail.value
    const progressMap = usersProgress.value[email] || {}

    return rawModules.value.map(mod => {
      let completedCount = 0
      let inProgressFound = false

      const enrichedLessons = mod.lessons.map(lesson => {
        // ИСПРАВЛЕНИЕ 1: Ищем прогресс по уникальной связке "Модуль_Урок" (либо по-старому, чтобы не сбросить текущие успехи)
        const progressKey = `${mod.id}_${lesson.id}`
        const progressEntry = progressMap[progressKey] || progressMap[lesson.id]
        
        let status = typeof progressEntry === 'object' && progressEntry !== null ? progressEntry.status : progressEntry
        let score = typeof progressEntry === 'object' && progressEntry !== null ? progressEntry.score : null

        if (status === 'completed') {
          completedCount++
        } else if (!inProgressFound) {
          status = 'in-progress'
          inProgressFound = true
        } else {
          status = 'locked'
        }

        return { ...lesson, status, score }
      })

      return {
        ...mod,
        lessons: enrichedLessons,
        completedLessons: completedCount,
        totalLessons: mod.lessons.length
      }
    })
  })

  // Используем String() для надежного сравнения с параметрами из роутера
  const getModuleById = (id) => studentModules.value.find(m => String(m.id) === String(id))

  const getLessonById = (moduleId, lessonId) => {
    const mod = getModuleById(moduleId)
    return mod ? mod.lessons.find(l => String(l.id) === String(lessonId)) : null
  }

  const addModule = (newModuleData) => {
    // ИСПРАВЛЕНИЕ 2: Уникальный ID для модуля (чтобы не было 1, 2, 3...)
    const nextId = Date.now()
    rawModules.value.push({
      id: nextId, category: newModuleData.category, title: newModuleData.title, description: newModuleData.description,
      lessons: []
    })
  }

  const deleteModule = (id) => {
    rawModules.value = rawModules.value.filter(m => String(m.id) !== String(id))
  }

  const addLesson = (moduleId, data) => {
    const mod = rawModules.value.find(m => String(m.id) === String(moduleId))
    if (!mod) return
    
    // ИСПРАВЛЕНИЕ 3: Уникальный ID для урока
    const nextId = Date.now() + Math.floor(Math.random() * 1000)
    
    const isTest = data.topic === 'Тестирование'
    const sameTypeLessons = mod.lessons.filter(l => isTest ? (l.topic === 'Тестирование' || l.prefix.includes('Тест')) : (!l.prefix.includes('Тест') && l.topic !== 'Тестирование'))
    const prefix = isTest ? `Тест ${sameTypeLessons.length + 1}` : `Урок ${sameTypeLessons.length + 1}`

    mod.lessons.push({
      id: nextId, 
      title: data.title, 
      topic: data.topic, 
      department: data.department, 
      content: data.content,
      prefix: prefix,
      questions: data.questions || []
    })
  }

  const updateLesson = (moduleId, lessonId, data) => {
    const mod = rawModules.value.find(m => String(m.id) === String(moduleId))
    if (!mod) return
    const lesson = mod.lessons.find(l => String(l.id) === String(lessonId))
    if (lesson) {
      Object.assign(lesson, data)
      lesson.prefix = data.topic === 'Тестирование' ? 'Тест' : lesson.prefix
    }
  }

  const deleteLesson = (moduleId, lessonId) => {
    const mod = rawModules.value.find(m => String(m.id) === String(moduleId))
    if (!mod) return
    mod.lessons = mod.lessons.filter(l => String(l.id) !== String(lessonId))
    
    let lessonCounter = 1
    let testCounter = 1
    
    mod.lessons.forEach(l => { 
      if (l.topic === 'Тестирование' || l.prefix.includes('Тест')) { 
        l.prefix = `Тест ${testCounter++}` 
      } else {
        l.prefix = `Урок ${lessonCounter++}` 
      } 
    })
  }

  const completeLesson = (moduleId, lessonId, score = null) => {
    const email = currentUserEmail.value
    if (!usersProgress.value[email]) {
      usersProgress.value[email] = {}
    }
    
    // ИСПРАВЛЕНИЕ 4: Записываем прогресс с привязкой к конкретному модулю
    const progressKey = `${moduleId}_${lessonId}`
    usersProgress.value[email][progressKey] = {
      status: 'completed',
      score: score
    }
  }

  return { 
    modules: studentModules,
    rawModules,
    usersProgress,
    getModuleById, 
    addModule, 
    deleteModule, 
    getLessonById, 
    addLesson, 
    updateLesson, 
    deleteLesson, 
    completeLesson 
  }
})