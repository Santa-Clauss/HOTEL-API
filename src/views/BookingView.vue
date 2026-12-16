<template>
  <div class="container w-50 border bg-light mt-5">
      <section class="p-5">
          <div class="d-flex justify-content-between">
              <h2>Заявка на бронирование номера</h2>
              <div class="badge bg-primary" v-if="booking"><h2>{{ booking.code }}</h2></div>
          </div>

          <p v-if="!$route.params.code" class="mt-3">Введите код заявки в поиск сверху.</p>
          <div v-if="error" class="alert alert-danger mt-3">{{ error }}</div>

          <div v-if="booking">
              <div class="my-2"><b>Категория номера:</b> {{ booking.room_category }}</div>
              <div class="my-2"><b>Email:</b> {{ booking.email }}</div>
              <div class="my-2"><b>Телефон:</b> {{ booking.phone }}</div>
              <div class="my-2"><b>Город:</b> {{ booking.city }}</div>
              <div class="my-2"><b>Дата заезда:</b> {{ booking.arr_date }}</div>
              <div class="my-2"><b>Дата отъезда:</b> {{ booking.dep_date }}</div>
              <div class="my-2"><b>Статус заявки:</b> {{ statuses[booking.status] || booking.status }}</div>

              <div class="row mt-4">
                  <div class="col-6" v-for="(g, i) in booking.guests" :key="g.id">
                      <div class="card mb-4">
                          <div class="card-header bg-secondary bg-opacity-75 text-white">
                              <h5 class="card-title">Гость №{{ i + 1 }}</h5>
                          </div>
                          <div class="card-body">
                              <div><b>ФИО: </b>{{ g.surname }} {{ g.name }} {{ g.patronymic }}</div>
                              <div><b>Дата рождения: </b>{{ g.birthday }}</div>
                              <div><b>Пол: </b>{{ g.gender }}</div>
                              <div><b>Тип документа: </b>{{ g.document_type }}</div>
                              <div><b>Номер документа: </b>{{ g.document_number }}</div>
                          </div>
                      </div>
                  </div>
              </div>

              <!-- смена статуса видна только тому, кто вошёл (менеджер, админ) -->
              <form v-if="isAuth" @submit.prevent="saveStatus">
                  <label class="form-label"><b>Новый статус заявки: </b></label>
                  <select class="form-select" v-model="statusId">
                      <option disabled value="">Статус заявки</option>
                      <option value="1">Ожидание</option>
                      <option value="2">Согласована</option>
                      <option value="3">Отклонена</option>
                  </select>
                  <div v-if="saveError" class="alert alert-danger mt-3">{{ saveError }}</div>
                  <button type="submit" class="btn btn-success mt-4">Сохранить</button>
              </form>
          </div>
      </section>
  </div>
</template>

<script>
import { API, authHeaders, getToken, removeToken } from '../api.js'

export default {
  name: 'BookingView',
  data() {
    return {
      booking: null,
      error: '',
      statuses: { 1: 'Ожидание', 2: 'Согласована', 3: 'Отклонена' },
      isAuth: !!getToken(),
      statusId: '',
      saveError: ''
    }
  },
  async mounted() {
    const code = this.$route.params.code
    if (!code) return
    try {
      const res = await fetch(API + '/booking/' + code, {
        headers: { 'Accept': 'application/json' }
      })
      const data = await res.json()
      if (res.ok) {
        this.booking = data.data
      } else {
        this.error = 'Заявка с таким кодом не найдена'
      }
    } catch (e) {
      this.error = 'Не удалось связаться с сервером'
    }
  },
  methods: {
    async saveStatus() {
      this.saveError = ''
      if (!this.statusId) {
        this.saveError = 'Выберите статус'
        return
      }
      try {
        const res = await fetch(API + '/booking/' + this.booking.id, {
          method: 'PATCH',
          headers: authHeaders(),
          body: JSON.stringify({ booking_status_id: this.statusId })
        })
        const data = await res.json()
        if (res.ok) {
          this.$router.push('/manage')
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          this.saveError = data.error.message
        }
      } catch (e) {
        this.saveError = 'Не удалось связаться с сервером'
      }
    }
  }
}
</script>