import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => {
    // 1. Дефолтные юзеры теперь все строго Оффлайн (чтобы в инкогнито не было призраков)
    const defaultUsers = [
      { name: 'Дмитрий Романченко', email: 'qscape@yandex.ru', password: '123', role: 'Администратор', status: 'Оффлайн', color: '#EFDBFF', initials: 'ДР' },
      { name: 'Александра Гришагина', email: 'ne_lida@qscape.ru', password: '123', role: 'Обучающийся', status: 'Оффлайн', color: '#C3E8FF', initials: 'АГ' },
      { name: 'Михаил Меднов', email: 'm.mednov@qscape.ru', password: '123', role: 'Обучающийся', status: 'Оффлайн', color: '#FFDCBF', initials: 'ММ' }
    ]

    let storedUsers = JSON.parse(localStorage.getItem('qscape_users')) || defaultUsers

    // 2. Читаем текущего юзера
    const savedUserStr = localStorage.getItem('qscape_current_user')
    const parsedUser = (savedUserStr && savedUserStr !== 'null') ? JSON.parse(savedUserStr) : null

    // 3. ЖЕСТКАЯ СИНХРОНИЗАЦИЯ СТАТУСОВ:
    // Если браузер закрыли некорректно, кто-то мог остаться "Активен".
    // Проходимся по всем юзерам и ставим "Активен" ТОЛЬКО тому, кто реально залогинен сейчас.
    storedUsers = storedUsers.map(u => {
      if (u.status === 'На рассмотрении') return u // Заявки не трогаем
      if (parsedUser && u.email === parsedUser.email) return { ...u, status: 'Активен' }
      return { ...u, status: 'Оффлайн' }
    })

    // Сразу сохраняем вылеченный массив обратно в localStorage
    localStorage.setItem('qscape_users', JSON.stringify(storedUsers))

    return {
      currentUser: parsedUser,
      isAuthenticated: !!parsedUser,
      registeredUsers: storedUsers
    }
  },
  actions: {
    _save() {
      localStorage.setItem('qscape_users', JSON.stringify(this.registeredUsers))
      localStorage.setItem('qscape_current_user', JSON.stringify(this.currentUser))
    },

    login(email, password) {
      const user = this.registeredUsers.find(u => u.email === email && u.password === password)
      if (!user) throw new Error('Неверный email или пароль')
      if (user.status === 'На рассмотрении') throw new Error('Ваша заявка еще на рассмотрении администратором.')

      this.currentUser = user
      this.isAuthenticated = true
      
      // При логине находим юзера в массиве и делаем Активным
      const userInList = this.registeredUsers.find(u => u.email === email)
      if (userInList) userInList.status = 'Активен'
      
      this._save()
    },
    
    logout() {
      if (this.currentUser) {
        const user = this.registeredUsers.find(u => u.email === this.currentUser.email)
        if (user) user.status = 'Оффлайн'
      }
      this.currentUser = null
      this.isAuthenticated = false
      this._save()
    },

    registerRequest(userData) {
      const exists = this.registeredUsers.find(u => u.email === userData.email)
      if (exists) throw new Error('Пользователь с таким email уже существует')

      const initials = userData.fio.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
      this.registeredUsers.push({
        name: userData.fio, 
        email: userData.email, 
        password: userData.password, 
        profession: userData.profession,
        role: 'Обучающийся',
        status: 'На рассмотрении', 
        color: '#E6E8ED', 
        initials
      })
      this._save()
    },

    addUserByAdmin(userData) {
      const exists = this.registeredUsers.find(u => u.email === userData.email)
      if (exists) throw new Error('Пользователь с таким email уже существует')
      
      const initials = userData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
      this.registeredUsers.push({
        ...userData, status: 'Оффлайн', color: '#C3E8FF', initials
      })
      this._save()
    },

    updateUser(oldEmail, updatedData) {
      const index = this.registeredUsers.findIndex(u => u.email === oldEmail)
      if (index !== -1) {
        if (updatedData.name) {
          updatedData.initials = updatedData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
        }
        this.registeredUsers[index] = { ...this.registeredUsers[index], ...updatedData }
        
        // Если обновили себя самого, обновляем и currentUser
        if (this.currentUser && this.currentUser.email === oldEmail) {
          this.currentUser = { ...this.currentUser, ...updatedData }
        }
        
        this._save()
      }
    },

    deleteUser(email) {
      this.registeredUsers = this.registeredUsers.filter(u => u.email !== email)
      if (this.currentUser && this.currentUser.email === email) {
        this.logout()
      } else {
        this._save()
      }
    }
  }
})