<template>
  <div class="container d-flex justify-content-center ">
      <form class="bg-dark rounded-3 p-5 position-absolute top-50 start-50 translate-middle"
            style="--bs-bg-opacity: .7;" @submit.prevent="book">
          <h3 class="text-white">Бронирование номера</h3>
          <div class="row">
              <div class="col-4">
                  <div class="form-outline mb-4">
                      <label class="form-label text-white-50">Дата заезда*</label>
                      <input type="date" class="form-control" v-model="arrDate">
                  </div>
              </div>
              <div class="col-4">
                  <div class="form-outline mb-4">
                      <label class="form-label text-white-50">Дата выезда*</label>
                      <input type="date" class="form-control" v-model="depDate"/>
                  </div>
              </div>
              <div class="col-4">
                  <div class="form-outline mb-4">
                      <label class="form-label text-white-50">Количество гостей*</label>
                      <select class="form-select" v-model="guests">
                          <option disabled value="">Количество</option>
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                      </select>
                  </div>
              </div>
          </div>
          <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>
          <div class="d-flex justify-content-end">
              <button type="submit" class="btn btn-success btn-block">Бронировать</button>
          </div>
      </form>
  </div>
</template>

<script>
export default {
  name: 'HomeView',
  data() {
    return {
      arrDate: '',
      depDate: '',
      guests: '',
      error: ''
    }
  },
  methods: {
    book() {
      if (!this.arrDate || !this.depDate || !this.guests) {
        this.error = 'Заполните все поля'
        return
      }
      this.$router.push({
        path: '/add-booking',
        query: { arr_date: this.arrDate, dep_date: this.depDate, guests: this.guests }
      })
    }
  }
}
</script>
