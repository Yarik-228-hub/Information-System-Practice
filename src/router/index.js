import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import AuthView from '../views/AuthView.vue'
import RegisterView from '../views/RegisterView.vue'
import UsersView from '../views/Admin/UsersView.vue'
import ReportsView from '../views/Admin/ReportsView.vue'
import ModulesView from '../views/ModulesView.vue'
import ModuleDetailsView from '../views/ModuleDetailsView.vue'
import CreateLessonView from '../views/Admin/CreateLessonView.vue'
import EditLessonView from '../views/Admin/EditLessonView.vue'
import LessonView from '../views/LessonView.vue'
import ProgressView from '../views/ProgresView.vue' 

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: AuthView },
    { path: '/register', name: 'register', component: RegisterView },

    { path: '/admin/users', name: 'admin-users', component: UsersView },
    { path: '/admin/modules', name: 'admin-modules', component: ModulesView },
    { path: '/admin/reports', name: 'admin-reports', component: ReportsView },

    { path: '/admin/modules/:moduleId/lessons/create', name: 'admin-create-lesson', component: CreateLessonView },
    { path: '/admin/modules/:moduleId/lessons/:lessonId/edit', name: 'admin-edit-lesson', component: EditLessonView },

    { path: '/student', redirect: '/student/modules' },
    { path: '/student/modules', name: 'student-modules', component: ModulesView },
    { path: '/student/modules/:moduleId', name: 'module-details', component: ModuleDetailsView },
    { path: '/student/progress', name: 'student-progress', component: ProgressView },

    { path: '/student/modules/:moduleId/lesson/:lessonId', name: 'lesson-view', component: LessonView }
  ]
}) 

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const isAuthenticated = !!authStore.currentUser

  const publicPages = ['/login', '/register', '/']
  const authRequired = !publicPages.includes(to.path)

  if (authRequired && !isAuthenticated) {
    return next('/login')
  }

  if (!authRequired && isAuthenticated) {
    const isUserAdmin = authStore.currentUser?.role === 'Администратор' || authStore.currentUser?.role === 'admin'
    return next(isUserAdmin ? '/admin/users' : '/student/modules')
  }

  if (isAuthenticated && to.path.startsWith('/admin')) {
    const isUserAdmin = authStore.currentUser?.role === 'Администратор' || authStore.currentUser?.role === 'admin'
    if (!isUserAdmin) {
      return next('/student/modules')
    }
  }

  next()
})

export default router