<template>
  <div class="container my-2">

    <section class="py-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Управление заявками на бронирование</h2>
      </div>
      <div v-if="error" class="alert alert-danger">{{ error }}</div>
      <table class="table">
        <tr>
          <th>#</th>
          <th>code</th>
          <th>Статус</th>
          <th>Дата заезда</th>
          <th>Дата отъезда</th>
          <th>Категория номера</th>
          <th></th>
        </tr>
        <tr v-for="(b, i) in bookings" :key="b.id">
          <td>{{ i + 1 }}</td>
          <td>{{ b.code }}</td>
          <td>{{ b.status }}</td>
          <td>{{ b.arr_date }}</td>
          <td>{{ b.dep_date }}</td>
          <td>{{ b.room_category }}</td>
          <td>
            <router-link :to="'/booking/' + b.code" class="btn btn-primary btn-sm">Редактировать</router-link>
          </td>
        </tr>
      </table>
    </section>
    <hr>

    <section class="py-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Управление менеджерами</h2>
        <router-link to="/add-manager" class="btn btn-sm btn-success">Добавить менеджера</router-link>
      </div>
      <table class="table">
        <tr>
          <th>#</th>
          <th>ФИО</th>
          <th>login</th>
          <th>Статус</th>
          <th>Фото</th>
          <th></th>
        </tr>
        <tr v-for="(m, i) in managers" :key="m.id">
          <td>{{ i + 1 }}</td>
          <td>{{ m.surname }} {{ m.name }} {{ m.patronymic }}</td>
          <td>{{ m.login }}</td>
          <td>{{ m.status }}</td>
          <td><img :src="photo(m)" class="img-thumbnail" width="100px" alt=""></td>
          <td>
            <button class="btn btn-danger btn-sm" @click="dismissManager(m.id)">Уволить</button>
          </td>
        </tr>
      </table>
    </section>
    <hr>

    <section class="py-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Управление прайсами</h2>
        <router-link to="/add-price" class="btn btn-sm btn-success">Добавить прайс</router-link>
      </div>
      <table class="table">
        <tr>
          <th>#</th>
          <th>code</th>
          <th>Категория номера</th>
          <th>Дата начала действия</th>
          <th>Цена за номер в день</th>
        </tr>
        <tr v-for="(p, i) in prices" :key="p.id">
          <td>{{ i + 1 }}</td>
          <td>{{ p.code }}</td>
          <td>{{ categoryName(p) }}</td>
          <td>{{ p.start_date }}</td>
          <td>
            <form class="d-flex d-inline-flex" @submit.prevent="savePrice(p)">
              <input type="number" class="form-control" v-model="p.newValue">
              <button type="submit" class="btn btn-primary">Сохранить</button>
            </form>
          </td>
        </tr>
      </table>
    </section>
  </div>
</template>

<script>
import { API, authHeaders, getToken, removeToken, fixPhoto } from '../api.js'

export default {
  name: 'ManageView',
  data() {
    return {
      bookings: [],
      managers: [],
      prices: [],
      categories: [],
      error: ''
    }
  },
  async mounted() {
    // без входа на эту страницу нельзя
    if (!getToken()) {
      this.$router.push('/login')
      return
    }
    await Promise.all([
      this.loadBookings(),
      this.loadManagers(),
      this.loadPrices(),
      this.loadCategories()
    ])
  },
  methods: {
    // --- заявки на бронирование ---
    async loadBookings() {
      try {
        const res = await fetch(API + '/booking', { headers: authHeaders() })
        const data = await res.json()
        if (res.ok) {
          this.bookings = data.data
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          this.error = 'Не удалось загрузить заявки'
        }
      } catch (e) {
        this.error = 'Не удалось связаться с сервером'
      }
    },

    // --- менеджеры ---
    async loadManagers() {
      try {
        const res = await fetch(API + '/user', { headers: authHeaders() })
        if (res.ok) {
          this.managers = (await res.json()).data
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          this.error = 'Не удалось загрузить список менеджеров'
        }
      } catch (e) {
        this.error = 'Не удалось связаться с сервером'
      }
    },
    photo(manager) {
      // сервер присылает поле photo_file (иногда пустое)
      return manager.photo_file
        ? fixPhoto(manager.photo_file)
        : '/assets/images/reviews-user-photo.jpg'
    },
    async dismissManager(id) {
      // По Bruno API: GET /user/{id}/to-dismiss
      try {
        const res = await fetch(API + '/user/' + id + '/to-dismiss', {
          headers: authHeaders()
        })
        if (res.ok) {
          await this.loadManagers()
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          this.error = 'Не удалось уволить менеджера'
        }
      } catch (e) {
        this.error = 'Не удалось связаться с сервером'
      }
    },

    // --- прайсы (цены) ---
    async loadPrices() {
      try {
        const res = await fetch(API + '/price', { headers: authHeaders() })
        if (res.ok) {
          // newValue — отдельное поле для редактирования цены в таблице
          this.prices = (await res.json()).data.map(p => ({ ...p, newValue: p.value }))
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          this.error = 'Не удалось загрузить прайсы'
        }
      } catch (e) {
        this.error = 'Не удалось связаться с сервером'
      }
    },
    async loadCategories() {
      try {
        const res = await fetch(API + '/category', { headers: { 'Accept': 'application/json' } })
        if (res.ok) this.categories = (await res.json()).data
      } catch (e) {
        // без списка категорий таблица просто покажет то, что пришло от сервера
      }
    },
    categoryName(price) {
      if (price.room_category) return price.room_category
      const c = this.categories.find(c => c.id === price.room_category_id)
      return c ? c.name : price.room_category_id
    },
    async savePrice(price) {
      // По Bruno API: PATCH /price/{id} с телом { "value": "..." }
      try {
        const res = await fetch(API + '/price/' + price.id, {
          method: 'PATCH',
          headers: authHeaders(),
          body: JSON.stringify({ value: price.newValue })
        })
        if (res.ok) {
          await this.loadPrices()
        } else if (res.status === 401) {
          removeToken()
          this.$router.push('/login')
        } else {
          const data = await res.json()
          this.error = (data.error && data.error.message) || 'Не удалось изменить цену'
        }
      } catch (e) {
        this.error = 'Не удалось связаться с сервером'
      }
    }
  }
}
</script>
