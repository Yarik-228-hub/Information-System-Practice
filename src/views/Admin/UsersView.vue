<template>
  <AdminLayout>
    <div class="users-container">
      
      <div class="users-header">
        <div>
          <h1>Управление пользователями</h1>
          <p>Просмотр и редактирование прав доступа сотрудников.</p>
        </div>
        <button class="add-user-btn" @click="openAddModal">+ Добавить пользователя</button>
      </div>

      <div class="table-container">
        <table class="users-table">
          <thead>
            <tr>
              <th>ИМЯ</th>
              <th>РОЛЬ</th>
              <th>СТАТУС</th>
              <th style="text-align: right">ДЕЙСТВИЯ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in authStore.registeredUsers" :key="user.email">
              <td>
                <div class="user-info">
                  <div class="avatar-stub" :style="{ background: user.color || '#F3E8FF' }">{{ user.initials }}</div>
                  <div>
                    <div class="name">{{ user.name }}</div>
                    <div class="email">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td><span class="role-badge">{{ user.role }}</span></td>
              <td>
                <div class="status">
                  <span class="dot" :class="getStatusClass(user.status)"></span>
                  {{ user.status }}
                </div>
              </td>
              <td style="text-align: right">
                <button class="edit-btn" @click="openEditModal(user)" title="Редактировать">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="modal-overlay" v-if="isEditModalOpen" @click.self="isEditModalOpen = false">
        <div class="modal-content">
          <h2>{{ modalTitle }}</h2>
          
          <div class="form-group">
            <label>ФИО</label>
            <input type="text" v-model="editingUser.name" />
          </div>

          <div class="form-group">
            <label>Email</label>
            <input type="email" v-model="editingUser.email" />
          </div>

          <div class="form-group">
            <label>Изменить пароль</label>
            <input type="text" v-model="editingUser.password" placeholder="Оставьте пустым, чтобы не менять" />
          </div>
          
          <div class="form-group">
            <label>Профессия</label>
            <input type="text" v-model="editingUser.profession" />
          </div>

          <div class="form-group">
            <label>Роль в системе</label>
            <select v-model="editingUser.role">
              <option value="Обучающийся">Обучающийся</option>
              <option value="Администратор">Администратор</option>
            </select>
          </div>

          <div class="modal-actions">
            <button class="delete-btn" @click="handleDelete">
              {{ editingUser.status === 'На рассмотрении' ? 'Отклонить заявку' : 'Удалить' }}
            </button>
            
            <div class="right-actions">
               <button class="cancel-btn" @click="isEditModalOpen = false">Отмена</button>
               <button v-if="editingUser.status === 'На рассмотрении'" class="save-btn approve" @click="handleApprove">Одобрить и добавить</button>
               <button v-else class="save-btn" @click="handleSaveEdit">Сохранить</button>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-overlay" v-if="isAddModalOpen" @click.self="isAddModalOpen = false">
        <div class="modal-content">
          <h2>Добавить пользователя</h2>
          
          <div class="form-group">
            <label>ФИО</label>
            <input type="text" v-model="newUser.name" placeholder="Иванов Иван Иванович" />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" v-model="newUser.email" placeholder="example@qscape.ru" />
          </div>
          <div class="form-group">
            <label>Пароль</label>
            <input type="text" v-model="newUser.password" placeholder="Пароль" />
          </div>
          
          <div class="form-group">
            <label>Профессия</label>
            <input type="text" v-model="newUser.profession" placeholder="Менеджер" />
          </div>

          <div class="form-group">
            <label>Роль в системе</label>
            <select v-model="newUser.role">
              <option value="Обучающийся">Обучающийся</option>
              <option value="Администратор">Администратор</option>
            </select>
          </div>

          <div class="modal-actions" style="justify-content: flex-end;">
            <button class="cancel-btn" @click="isAddModalOpen = false">Отмена</button>
            <button class="save-btn" @click="handleAddUser">Создать</button>
          </div>
        </div>
      </div>

    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AdminLayout from '@/components/UIcomponents/AdminLayout.vue'

const authStore = useAuthStore()

const getStatusClass = (status) => {
  if (status === 'Активен') return 'green'
  if (status === 'На рассмотрении') return 'yellow'
  return 'gray'
}

const isEditModalOpen = ref(false)
const editingUser = reactive({ oldEmail: '', email: '', name: '', password: '', profession: '', role: '', status: '' })

const modalTitle = computed(() => {
  return editingUser.status === 'На рассмотрении' ? 'Рассмотрение заявки' : 'Редактирование пользователя'
})

const openEditModal = (user) => {
  editingUser.oldEmail = user.email
  editingUser.email = user.email
  editingUser.name = user.name
  editingUser.password = user.password
  editingUser.profession = user.profession || ''
  editingUser.role = user.role
  editingUser.status = user.status
  isEditModalOpen.value = true
}

const handleSaveEdit = () => {
  authStore.updateUser(editingUser.oldEmail, {
    name: editingUser.name,
    email: editingUser.email,
    password: editingUser.password,
    profession: editingUser.profession,
    role: editingUser.role,
    status: editingUser.status
  })
  isEditModalOpen.value = false
}

const handleApprove = () => {
  authStore.updateUser(editingUser.oldEmail, {
    name: editingUser.name,
    email: editingUser.email,
    password: editingUser.password,
    profession: editingUser.profession,
    role: editingUser.role,
    status: 'Оффлайн' 
  })
  isEditModalOpen.value = false
}

const handleDelete = () => {
  if (confirm(`Точно удалить ${editingUser.name}?`)) {
    authStore.deleteUser(editingUser.oldEmail)
    isEditModalOpen.value = false
  }
}

const isAddModalOpen = ref(false)
const newUser = reactive({ name: '', email: '', password: '', profession: '', role: 'Обучающийся' })

const openAddModal = () => {
  newUser.name = ''
  newUser.email = ''
  newUser.password = ''
  newUser.profession = ''
  newUser.role = 'Обучающийся'
  isAddModalOpen.value = true
}

const handleAddUser = () => {
  try {
    authStore.addUserByAdmin({...newUser})
    isAddModalOpen.value = false
  } catch (e) {
    alert(e.message)
  }
}
</script>

<style scoped>
/* Центрирование и ограничение ширины */
.users-container {
  max-width: 1200px;
  margin: 0 auto;
  font-family: inherit;
  color: #1a1a1a;
  box-sizing: border-box;
}

.users-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: flex-end; 
  margin-bottom: 24px; 
  gap: 16px;
  flex-wrap: wrap;
}

.users-header h1 { 
  font-size: 28px; 
  font-weight: 700;
  margin: 0 0 8px 0; 
  color: #1a1a1a;
}

.users-header p {
  margin: 0;
  color: #64748b;
  font-size: 15px;
}

.add-user-btn { 
  padding: 12px 24px; 
  background: linear-gradient(100deg, #6E00C1, #00BFFF); 
  color: white; 
  border: none; 
  border-radius: 8px; 
  cursor: pointer; 
  font-weight: 600; 
  font-size: 14px;
  white-space: nowrap;
  transition: opacity 0.2s;
}

.add-user-btn:hover { 
  opacity: 0.9;
}

/* Адаптивная таблица */
.table-container { 
  background: #ffffff;
  border: 1px solid #e2e8f0; 
  border-radius: 8px; 
  overflow-x: auto; 
  width: 100%; 
}

.users-table { 
  width: 100%; 
  border-collapse: collapse; 
  text-align: left; 
  min-width: 600px; 
}

th { 
  padding: 16px 24px; 
  background: #f8fafc; 
  font-size: 12px; 
  font-weight: 600;
  color: #64748b; 
  border-bottom: 1px solid #e2e8f0;
  text-transform: uppercase;
}

td { 
  padding: 16px 24px; 
  border-bottom: 1px solid #f1f5f9; 
  font-size: 14px;
}

tr:hover td {
  background: #fafaff;
}

.user-info { 
  display: flex; 
  gap: 16px; 
  align-items: center; 
}

.avatar-stub { 
  min-width: 40px; 
  height: 40px; 
  border-radius: 50%; 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  font-weight: 700; 
  font-size: 14px;
  color: #1a1a1a;
  flex-shrink: 0;
}

.name { 
  font-weight: 600; 
  color: #1a1a1a;
}

.email { 
  font-size: 13px; 
  color: #64748b; 
}

.role-badge { 
  padding: 4px 12px; 
  background: #f1f5f9; 
  color: #475569;
  border-radius: 6px; 
  font-size: 13px; 
  font-weight: 500;
}

.status { 
  display: flex; 
  align-items: center; 
  gap: 8px; 
  font-size: 13px; 
  color: #334155;
}

.dot { 
  min-width: 8px; 
  height: 8px; 
  border-radius: 50%; 
}

.green { background: #10b981; }
.gray { background: #cbd5e1; }
.yellow { background: #f59e0b; }

.edit-btn { 
  background: transparent; 
  border: none; 
  cursor: pointer; 
  color: #94a3b8; 
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
}

.edit-btn:hover { 
  background: #f1f5f9;
  color: #1a1a1a;
}

/* Модальные окна */
.modal-overlay { 
  position: fixed; 
  inset: 0; 
  background: rgba(15, 23, 42, 0.4); 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  z-index: 1000; 
  padding: 16px;
  box-sizing: border-box;
}

.modal-content { 
  background: white; 
  padding: 32px; 
  border-radius: 12px; 
  width: 100%; 
  max-width: 480px; 
  display: flex; 
  flex-direction: column; 
  gap: 16px; 
  overflow-y: auto; 
  max-height: 90vh;
  box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
  box-sizing: border-box;
}

.modal-content h2 { 
  font-size: 20px; 
  font-weight: 700;
  color: #1a1a1a; 
  margin: 0 0 8px 0;
}

.form-group { 
  display: flex; 
  flex-direction: column; 
  gap: 6px; 
}

.form-group label { 
  font-size: 13px; 
  font-weight: 600; 
  color: #475569; 
}

.form-group select, 
.form-group input { 
  padding: 12px 16px; 
  background: #ffffff; 
  border: 1px solid #cbd5e1; 
  border-radius: 8px; 
  outline: none; 
  font-size: 14px;
  box-sizing: border-box;
  width: 100%;
}
.form-group select:focus, 
.form-group input:focus {
  border-color: #6E00C1;
}

.modal-actions { 
  display: flex; 
  flex-wrap: wrap; 
  gap: 12px; 
  margin-top: 16px; 
  align-items: center;
}

.delete-btn { 
  padding: 12px 20px; 
  background: #fef2f2; 
  color: #ef4444; 
  border: none; 
  border-radius: 8px; 
  cursor: pointer; 
  font-size: 14px;
  font-weight: 600; 
  margin-right: auto;
}
.delete-btn:hover { background: #fee2e2; }

.right-actions { 
  display: flex; 
  gap: 12px; 
  flex-wrap: wrap; 
  justify-content: flex-end;
}

.save-btn { 
  padding: 12px 20px; 
  background: #6E00C1; 
  color: white; 
  border: none; 
  border-radius: 8px; 
  cursor: pointer; 
  font-size: 14px;
  font-weight: 600;
}
.save-btn:hover { opacity: 0.9; }

.save-btn.approve { 
  background: #10b981; 
}

.cancel-btn { 
  padding: 12px 20px; 
  background: #ffffff; 
  color: #475569; 
  border: 1px solid #cbd5e1;
  border-radius: 8px; 
  cursor: pointer; 
  font-size: 14px;
  font-weight: 600;
}
.cancel-btn:hover { background: #f8fafc; }

/* АДАПТИВ */
@media (max-width: 768px) {
  .users-header { 
    flex-direction: column; 
    align-items: flex-start; 
  }
  
  .add-user-btn { 
    width: 100%; 
    text-align: center; 
  }
  
  .modal-actions { 
    flex-direction: column-reverse; 
    align-items: stretch; 
  }
  
  .right-actions { 
    flex-direction: column; 
    align-items: stretch; 
  }
  
  .delete-btn, 
  .save-btn, 
  .cancel-btn { 
    width: 100%; 
    margin: 0; 
    text-align: center; 
  }
}
</style>