<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="logo"><img src="@/assets/logo.png" alt="Кускейп" class="auth-logo" /></div>
      <div class="heading">
        <h1>Добро пожаловать</h1>
        <p>Введите свои данные для входа</p>
      </div>

      <form @submit.prevent="handleLogin" class="form">
        <div class="input-group">
          <label>Email</label>
          <input type="email" v-model="email" placeholder="example@qscape.ru" required />
        </div>

        <div class="input-group">
          <div class="password-labels">
            <label>Пароль</label>
          </div>
          <input type="password" v-model="password" placeholder="••••••••" required />
        </div>

        <div class="checkbox-group">
          <input type="checkbox" id="rememberMe" v-model="rememberMe" />
          <label for="rememberMe">Запомнить меня</label>
        </div>

        <button type="submit" class="submit-btn">Войти</button>
      </form>

      <div class="footer-links">
        <p>Нет аккаунта? <router-link to="/register">Зарегистрируйся</router-link></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const rememberMe = ref(false)

const authStore = useAuthStore()
const router = useRouter()

const handleLogin = () => {
  try {
    authStore.login(email.value, password.value)
    
    if (authStore.currentUser.role === 'Администратор') {
      router.push('/admin/users')
    } else {
      router.push('/student') 
    }
  } catch (error) {
    alert(error.message)
  }
}
</script>

<style scoped>
.auth-page { 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  min-height: 100vh; 
  background: #F8F9FA; 
}

.auth-card { 
  width: 440px; 
  background: #FFF; 
  border: 1px solid #CFC2D7; 
  border-radius: 8px; 
  padding: 60px 40px; 
  display: flex; 
  flex-direction: column; 
  gap: 40px; 
}

.logo { 
  font-size: 28px; 
  font-weight: 700; 
  color: #6E00C1; 
  text-align: center; 
}

.auth-logo {
  height: 32px;
  display: block; 
  margin: 0 auto;
}

.heading h1 { 
  font-size: 24px; 
  text-align: center; 
  margin-bottom: 8px; 
}

.heading p { 
  font-size: 16px; 
  color: #4C4354; 
  text-align: center; 
}

.form { 
  display: flex; 
  flex-direction: column; 
  gap: 20px; 
}

.input-group { 
  display: flex; 
  flex-direction: column; 
  gap: 4px; 
}

.input-group label { 
  font-size: 12px; 
  font-weight: 600; 
  color: #4C4354; 
}

.input-group input { 
  padding: 14px 16px; 
  background: #F8F9FF; 
  border: 1px solid #CFC2D7; 
  border-radius: 4px; 
}

.password-labels { 
  display: flex; 
  justify-content: space-between; 
}

.forgot-link { 
  font-size: 12px; 
  color: #6E00C1; 
}

.checkbox-group {
  display: flex;
  align-items: center; 
  gap: 8px; 
}

.checkbox-group input[type="checkbox"] {
  margin: 0; 
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-group label {
  cursor: pointer;
  font-size: 16px;
  color: #1a1a1a;
  user-select: none;
}

.submit-btn { 
  padding: 14px; 
  background: linear-gradient(100deg, #8A2BE2, #00BFFF); 
  color: white; 
  border: none; 
  border-radius: 4px; 
  font-weight: 600; 
  font-size: 18px; 
  cursor: pointer; 
}

.footer-links { 
  text-align: center; 
  border-top: 1px solid #CFC2D7; 
  padding-top: 24px; 
  font-size: 14px; 
  color: #4C4354;
}

.footer-links a { 
  color: #6E00C1; 
  font-weight: 600; 
  text-decoration: none;
}

@media (max-width: 480px) {
  .auth-page { 
    padding: 16px; 
  }
  
  .auth-card { 
    padding: 32px 20px; 
    gap: 24px; 
  }
  
  .heading h1 { 
    font-size: 20px; 
  }
}
</style>