<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="logo"><img src="@/assets/logo.png" alt="Кускейп" class="auth-logo" /></div>
      <div class="heading">
        <h1>Добро пожаловать</h1>
        <p>Введите свои данные для регистрации</p>
      </div>

      <form @submit.prevent="handleRegister" class="form">
        <div class="input-group">
          <label>Email</label>
          <div class="input-wrapper">
            <input type="email" v-model="form.email" placeholder="example@qscape.ru" required />
          </div>
        </div>

        <div class="input-group">
          <label>Пароль</label>
          <div class="input-wrapper">
            <input :type="showPassword ? 'text' : 'password'" v-model="form.password" placeholder="••••••••" required />
            <button type="button" class="eye-btn" @click="showPassword = !showPassword">👁</button>
          </div>
        </div>

        <div class="input-group">
          <label>Повторите пароль</label>
          <div class="input-wrapper">
            <input :type="showPasswordConfirm ? 'text' : 'password'" v-model="form.passwordConfirm" placeholder="••••••••" required />
            <button type="button" class="eye-btn" @click="showPasswordConfirm = !showPasswordConfirm">👁</button>
          </div>
        </div>

        <div class="input-group">
          <label>ФИО</label>
          <div class="input-wrapper">
            <input type="text" v-model="form.fio" placeholder="Введите имя фамилию отчество" required />
          </div>
        </div>

        <div class="input-group">
          <label>Профессия</label>
          <div class="input-wrapper">
            <select v-model="form.profession" required>
              <option value="" disabled>Выберите свою профессию</option>
              <option value="Менеджер">Менеджер</option>
              <option value="Бухгалтер">Бухгалтер</option>
              <option value="Маркетолог">Маркетолог</option>
              <option value="Разработчик">Разработчик</option>
              <option value="HR-специалист">HR-специалист</option>
              <option value="Другое">Другое</option>
            </select>
          </div>
        </div>

        <label class="policy-checkbox">
          <input type="checkbox" v-model="form.agreePolicy" required />
          <span>Согласиться с политикой компании</span>
        </label>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <button type="submit" class="submit-btn">Зарегистрироваться</button>
      </form>
      
      <div class="footer-links">
        <p>Уже есть аккаунт? <router-link to="/login">Войти</router-link></p>
      </div>
    </div>

    <div class="modal-overlay" v-if="isRegModalOpen" @click.self="closeModalAndRedirect">
      <div class="modal-content">
        <div class="logo">Кускейп</div>
        <h2>В данный момент вашу заявку рассматривают наши смурфики.</h2>
        <p>Обычно это занимает не более 2-х минут.<br>Спасибо за понимание :)</p>
        <button class="close-btn" @click="closeModalAndRedirect">Понятно</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: '',
  passwordConfirm: '',
  fio: '',
  profession: '',
  agreePolicy: false
})

const showPassword = ref(false)
const showPasswordConfirm = ref(false)
const isRegModalOpen = ref(false)
const errorMessage = ref('') 

const handleRegister = () => {
  errorMessage.value = '' 
  
  if (form.password !== form.passwordConfirm) {
    errorMessage.value = 'Пароли не совпадают!'
    return
  }
  
  try {
    authStore.registerRequest(form)
    isRegModalOpen.value = true 
  } catch (error) {
    errorMessage.value = error.message 
  }
}

const closeModalAndRedirect = () => {
  isRegModalOpen.value = false
  router.push('/login')
}
</script>

<style scoped>
.error-message {
  padding: 12px;
  background: #FEE2E2;
  color: #DC2626;
  border: 1px solid #F87171;
  border-radius: 4px;
  font-size: 14px;
  text-align: center;
  font-weight: 500;
  margin-top: 8px;
}

.auth-logo {
  height: 32px;
  margin-bottom: 24px;
  display: block; 
  margin-left: auto;
  margin-right: auto;
}

.auth-page { 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  min-height: 100vh; 
  background: #F8F9FA; 
  padding: 40px 0; 
}

.auth-card { 
  width: 440px; 
  background: #FFF; 
  border: 1px solid #CFC2D7; 
  border-radius: 8px; 
  padding: 60px 40px; 
  display: flex; 
  flex-direction: column; 
  gap: 32px; 
}

.logo { 
  font-size: 28px; 
  font-weight: 700; 
  color: #6E00C1; 
  text-align: center; 
}

.heading h1 { 
  font-size: 24px; 
  text-align: center; 
  margin-bottom: 8px; 
  color: #191C20; 
}

.heading p { 
  font-size: 14px; 
  color: #4C4354; 
  text-align: center; 
}

.form { 
  display: flex; 
  flex-direction: column; 
  gap: 16px; 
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
  text-transform: uppercase;
}

.input-wrapper { 
  position: relative; 
  display: flex; 
  align-items: center; 
}

.input-wrapper input, 
.input-wrapper select { 
  width: 100%; 
  padding: 14px 40px 14px 14px; 
  background: #F8F9FF; 
  border: 1px solid #CFC2D7; 
  border-radius: 4px; 
  font-size: 14px; 
  color: #4C4354; 
  appearance: none; 
}

.input-wrapper input:focus, 
.input-wrapper select:focus { 
  outline: none; 
  border-color: #6E00C1; 
}

.eye-btn { 
  position: absolute; 
  right: 14px; 
  background: none; 
  border: none; 
  cursor: pointer; 
  color: #4C4354; 
}

.policy-checkbox { 
  display: flex; 
  align-items: center; 
  gap: 8px; 
  font-size: 14px; 
  color: #4C4354; 
  cursor: pointer; 
  margin-top: 8px; 
}

.submit-btn { 
  margin-top: 8px; 
  padding: 14px; 
  background: linear-gradient(100deg, #8A2BE2, #00BFFF); 
  color: white; 
  border: none; 
  border-radius: 4px; 
  font-weight: 600; 
  font-size: 16px; 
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

.modal-overlay { 
  position: fixed; 
  inset: 0; 
  background: rgba(0,0,0,0.4); 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  z-index: 100;
}

.modal-content { 
  background: white; 
  padding: 40px; 
  border-radius: 8px; 
  max-width: 440px; 
  text-align: center; 
  display: flex; 
  flex-direction: column; 
  gap: 16px;
}

.close-btn { 
  padding: 12px 24px; 
  background: #F2F3F9; 
  border: 1px solid #CFC2D7; 
  border-radius: 4px; 
  cursor: pointer; 
  color: #4C4354; 
  font-weight: 600; 
  align-self: center;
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