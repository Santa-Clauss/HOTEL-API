<script>
import { API, authHeaders, getToken, removeToken } from './api.js'

export default {
  name: 'App',
  data() {
    return {
      code: '',
      isAuth: !!getToken()
    }
  },
  watch: {
    // при каждом переходе по страницам заново проверяем, есть ли вход
    $route() {
      this.isAuth = !!getToken()
    }
  },
  computed: {
    isHome() {
      return this.$route.path === '/'
    },
    pageStyle() {
      if (!this.isHome) return {}
      return {
        backgroundImage: "url('/assets/images/hotel.jpg')",
        backgroundSize: 'cover',
        minHeight: '100vh'
      }
    },
    shadeStyle() {
      if (!this.isHome) return {}
      return {
        backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.7), rgba(255,255,255,0))'
      }
    }
  },
  methods: {
    search() {
      if (!this.code) return
      this.$router.push('/booking/' + this.code)
    },
    async logout() {
      try {
        await fetch(API + '/logout', { headers: authHeaders() })
      } catch (e) {
        // если сервер недоступен, всё равно выходим у себя
      }
      removeToken()
      this.isAuth = false
      this.$router.push('/login')
    }
  }
}
</script>


<template>
  <div :style="pageStyle">
    <header :class="isHome ? 'text-white' : 'bg-primary text-white'">
      <div class="mask h-100" :style="shadeStyle">
        <div class="container d-flex justify-content-between py-2">
          <router-link to="/" class="navbar-brand text-white">
            <strong>HOTEL</strong>
          </router-link>

          <nav class="nav nav-pills">
            <router-link to="/" class="nav-link text-white" exact-active-class="active">Главная</router-link>


            <router-link v-if="!isAuth" to="/login" class="nav-link text-white" exact-active-class="active">Вход</router-link>
            <a v-else href="#" class="nav-link text-white" @click.prevent="logout">Выход</a>
          </nav>

          <form class="my-2" @submit.prevent="search">
            <div class="input-group">
              <input class="form-control" type="search" placeholder="Поиск заявки по коду"
                     aria-label="Search" v-model="code">
              <button type="submit" class="btn btn-outline-light">Найти</button>
            </div>
          </form>
        </div>
      </div>
    </header>

    <router-view :key="$route.fullPath" />
  </div>
</template>
