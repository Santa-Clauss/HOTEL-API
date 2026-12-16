<template>
  <section class="container p-5 border bg-light col-4 mt-4">
    <div class="mb-4 d-flex justify-content-between align-items-center">
      <h2>Добавление прайса</h2>
    </div>
    <form class="rounded-3" @submit.prevent="submit">
      <div class="mb-3">
        <label>Категория номера</label>
        <select class="form-select" v-model="roomCategoryId">
          <option selected disabled value="">Выбор категории номера</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
      <div class="mb-3">
        <label>Сумма</label>
        <input type="number" class="form-control" placeholder="Введите сумму" v-model="value">
      </div>
      <div class="mb-3">
        <label>Дата начала действия</label>
        <input type="date" class="form-control" v-model="startDate">
      </div>
      <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>
      <button type="submit" class="btn btn-success mt-3">Добавить</button>
    </form>
  </section>
</template>

<script>
import { API, authHeaders, getToken, removeToken } from '../api.js'

export default {
  name: 'AddPriceView',
  data() {
    return {
      categories: [],
      roomCategoryId: '',
      value: '',
      startDate: '',
      error: ''
    }
  },
  async mounted() {
    if (!getToken()) {
      this.$router.push('/login')
      return
    }
    // Чтобы выбрать категорию по id, загружаем список категорий из API
    try {
      const res = await fetch(API + '/category', { headers: { 'Accept': 'application/json' } })
      if (res.ok) {
        this.categories = (await res.json()).data
      } else {
        this.error = 'Не удалось загрузить категории номеров'
      }
    } catch (e) {
      this.error = 'Не удалось связаться с сервером'
    }
  },
  methods: {
    async submit() {
      this.error = ''
      if (!this.roomCategoryId || !this.value || !this.startDate) {
        this.error = 'Заполните все поля'
        return
      }

      // POST /price по Bruno: room_category_id, value, start_date
      try {
        const res = await fetch(API + '/price', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            room_category_id: this.roomCategoryId,
            value: this.value,
            start_date: this.startDate
          })
        })
        if (res.ok) {
          this.$router.push('/manage')
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          const data = await res.json()
          this.error = (data.error && data.error.message) || 'Не удалось добавить прайс'
        }
      } catch (e) {
        this.error = 'Не удалось связаться с сервером'
      }
    }
  }
}
</script>
