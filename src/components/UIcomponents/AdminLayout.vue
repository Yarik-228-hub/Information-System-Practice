<template>
  <div class="admin-layout">
    <header class="top-nav-bar">
      <div class="logo-section">
        <button class="burger-btn" @click="isSidebarOpen = !isSidebarOpen">☰</button>

          <router-link :to="isAdmin ? '/admin/users' : '/student/modules'" class="logo-link">
            <img src="@/assets/logo.png" alt="Кускейп" class="qscape-logo-img" />
          </router-link>
      </div>
      
      <div class="user-profile">
        <span class="user-name">{{ authStore.currentUser?.name || 'Гость' }}</span>
        <div class="avatar-circle">
          {{ getInitials(authStore.currentUser?.name || 'Администратор') }}
        </div>
        <button class="logout-btn" @click="handleLogout">
          <span class="logout-text">Выйти</span> <span class="logout-icon">➜</span>
        </button>
      </div>
    </header>

    <div class="layout-body">
      <div class="sidebar-overlay" v-if="isSidebarOpen" @click="isSidebarOpen = false"></div>
      
      <aside class="sidebar" :class="{ 'open': isSidebarOpen }">
        <nav class="menu">
          <template v-if="isAdmin">
            <router-link to="/admin/users" class="menu-item" active-class="active" @click="isSidebarOpen = false">Пользователи</router-link>
            <router-link to="/admin/modules" class="menu-item" active-class="active" @click="isSidebarOpen = false">Модули</router-link>
            <router-link to="/admin/reports" class="menu-item" active-class="active" @click="isSidebarOpen = false">Отчеты</router-link>
          </template>

          <template v-else>
            <router-link to="/student/modules" class="menu-item" active-class="active" @click="isSidebarOpen = false">Модули</router-link>
            <router-link to="/student/progress" class="menu-item" active-class="active" @click="isSidebarOpen = false">Мой прогресс</router-link>
          </template>
        </nav>
      </aside>

      <main class="main-content">
        <slot></slot> 
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()
const isSidebarOpen = ref(false)

const isAdmin = computed(() => authStore.currentUser?.role === 'admin' || authStore.currentUser?.role === 'Администратор')

// Функция для безопасного получения инициалов
const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.admin-layout { 
  display: flex; 
  flex-direction: column; 
  height: 100vh; 
}

.top-nav-bar { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  padding: 0 24px; 
  height: 64px; 
  background: #F8F9FF; 
  border-bottom: 1px solid #CFC2D7; 
  position: relative; 
  z-index: 10; 
}

.logo-section { 
  display: flex; 
  align-items: center; 
  gap: 16px; 
}

.logo-link {
  display: flex;
  align-items: center;
  text-decoration: none;
}

.qscape-logo-img {
  height: 28px;
  width: auto;
  object-fit: contain;
}

.burger-btn { 
  display: none; 
  background: none; 
  border: none; 
  font-size: 26px; 
  line-height: 1; 
  padding: 0; 
  cursor: pointer; 
  color: #6E00C1; 
}

.user-profile { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
}

.user-name { 
  font-size: 14px; 
  color: #4C4354; 
  font-weight: 500;
}

/* Стили для круглой аватарки с инициалами */
.avatar-circle { 
  width: 40px; 
  height: 40px; 
  border-radius: 50%; 
  background: #F3E8FF; 
  color: #6E00C1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 15px;
  flex-shrink: 0;
}

.logout-btn { 
  display: flex; 
  gap: 6px; 
  background: none; 
  border: none; 
  font-weight: 600; 
  cursor: pointer; 
  color: #4C4354; 
  align-items: center; 
}

.layout-body { 
  display: flex; 
  flex: 1; 
  overflow: hidden; 
  position: relative; 
}

.sidebar { 
  width: 280px; 
  background: #F2F3F9; 
  border-right: 1px solid #CFC2D7; 
  padding: 24px 12px; 
  transition: transform 0.3s ease; 
}

.menu { 
  display: flex; 
  flex-direction: column; 
  gap: 4px; 
}

.menu-item { 
  padding: 12px 24px; 
  color: #4C4354; 
  border-radius: 2px; 
  transition: 0.2s; 
  font-size: 16px; 
}

.menu-item:hover { 
  background: #E6E8ED; 
}

.menu-item.active { 
  background: #E6E8ED; 
  color: #6E00C1; 
  border-right: 4px solid #6E00C1; 
  font-weight: 500; 
}

.main-content { 
  flex: 1; 
  padding: 40px; 
  overflow-y: auto; 
  background: #FFFFFF; 
}

.sidebar-overlay { 
  display: none; 
}

@media (max-width: 768px) {
  .burger-btn { 
    display: flex; 
    align-items: center; 
  }
  
  .logout-text { 
    display: none; 
  } 
  
  .user-name { 
    display: none; 
  } 
  
  .top-nav-bar { 
    padding: 0 16px; 
  }
  
  .main-content { 
    padding: 20px 16px; 
  }
  
  .sidebar { 
    position: absolute; 
    left: 0; 
    top: 0; 
    bottom: 0; 
    z-index: 20; 
    transform: translateX(-100%); 
    box-shadow: 4px 0 10px rgba(0,0,0,0.1);
  }
  
  .sidebar.open { 
    transform: translateX(0); 
  } 
  
  .sidebar-overlay { 
    display: block; 
    position: absolute; 
    inset: 0; 
    background: rgba(0,0,0,0.5); 
    z-index: 15; 
  }
}
</style>