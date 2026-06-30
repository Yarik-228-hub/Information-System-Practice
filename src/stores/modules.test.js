import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useModulesStore } from '@/stores/modules'

describe('Модульное тестирование вычислительной логики ядра QScape', () => {
  beforeEach(() => {
    globalThis.localStorage = {
      getItem: () => null,
      setItem: () => {},
      clear: () => {}
    }
    setActivePinia(createPinia())
  })

  it('Метод addLesson должен корректно классифицировать тип контента и присваивать префикс Тест', () => {
    const store = useModulesStore()
    
    store.addLesson(1, { title: 'Итоговый контроль', topic: 'Тестирование', content: '...' })
    
    const targetModule = store.modules.find(m => m.id === 1)
    const newLesson = targetModule.lessons.find(l => l.title === 'Итоговый контроль')
    
    expect(newLesson.prefix).toContain('Тест')
  })

  it('Алгоритм расчета прогресса должен безопасно возвращать нули при отсутствии уроков в модуле', () => {
    const store = useModulesStore()
    
    store.addModule({ category: 'Тест', title: 'Пустой модуль', description: '...' })
    
    const emptyModule = store.modules.find(m => m.title === 'Пустой модуль')
    
    expect(emptyModule.totalLessons).toBe(0)
    expect(emptyModule.completedLessons).toBe(0)
  })

  it('Вызов completeLesson должен реактивно увеличивать количество выполненных уроков', () => {
    const store = useModulesStore()
    
    store.completeLesson(1, 1)
    
    const targetModule = store.modules.find(m => m.id === 1)
    
    expect(targetModule.completedLessons).toBe(1)
  })
})