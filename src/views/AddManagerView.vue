<template>
  <section class="container p-5 border bg-light col-4 mt-4">
    <div class="mb-4 d-flex justify-content-between align-items-center">
      <h2>Добавление менеджера</h2>
    </div>
    <form class="rounded-3" @submit.prevent="submit">
      <div class="mb-3">
        <label>Фамилия</label>
        <input type="text" class="form-control" placeholder="Фамилия" v-model="surname">
      </div>
      <div class="mb-3">
        <label>Имя*</label>
        <input type="text" class="form-control" placeholder="Имя" v-model="name">
      </div>
      <div class="mb-3">
        <label>Отчество</label>
        <input type="text" class="form-control" placeholder="Отчество" v-model="patronymic">
      </div>
      <div class="mb-3">
        <label>Логин*</label>
        <input type="text" class="form-control" placeholder="Логин" v-model="login">
      </div>
      <div class="mb-3">
        <label>Пароль*</label>
        <input type="password" class="form-control" placeholder="Пароль" v-model="password">
      </div>
      <div class="mb-3">
        <label>Фото (необязательно)</label>
        <input type="file" class="form-control" @change="onFile">
      </div>
      <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>
      <button type="submit" class="btn btn-success mt-3">Добавить</button>
    </form>
  </section>
</template>

<script>
import { API, authHeadersFile, getToken, removeToken } from '../api.js'

export default {
  name: 'AddManagerView',
  data() {
    return {
      surname: '',
      name: '',
      patronymic: '',
      login: '',
      password: '',
      photoFile: null,
      error: ''
    }
  },
  mounted() {
    // добавлять менеджеров может только вошедший пользователь (админ)
    if (!getToken()) this.$router.push('/login')
  },
  methods: {
    onFile(event) {
      this.photoFile = event.target.files[0] || null
    },
    async submit() {
      this.error = ''
      if (!this.name || !this.login || !this.password) {
        this.error = 'Заполните обязательные поля: имя, логин и пароль'
        return
      }

      // По Bruno API запрос POST /user — multipart-form, поэтому FormData, а не JSON.
      // Фото можно не выбирать: в Bruno поле photo_file тоже отправляется пустым.
      const form = new FormData()
      form.append('name', this.name)
      form.append('surname', this.surname)
      form.append('patronymic', this.patronymic)
      form.append('login', this.login)
      form.append('password', this.password)
      form.append('photo_file', this.photoFile || '')

      try {
        const res = await fetch(API + '/user', {
          method: 'POST',
          headers: authHeadersFile(),
          body: form
        })
        if (res.ok) {
          this.$router.push('/manage')
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          const data = await res.json()
          this.error = (data.error && data.error.message) || 'Не удалось добавить менеджера'
        }
      } catch (e) {
        this.error = 'Не удалось связаться с сервером'
      }
    }
  }
}
</script>
