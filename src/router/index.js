import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import ManageView from '../views/ManageView.vue'
import BookingView from '../views/BookingView.vue'
import CategoryView from '../views/CategoryView.vue'
import AddBookingView from '../views/AddBookingView.vue'
import AddManagerView from '../views/AddManagerView.vue'
import AddPriceView from '../views/AddPriceView.vue'

// На GitHub Pages нет правил перезаписи для SPA, поэтому там используем
// hash-режим (#/manage) — он работает без настройки 404.html.
const onGitHubPages =
  import.meta.env.PROD && typeof location !== 'undefined' && location.hostname.endsWith('github.io')

const router = createRouter({
  history: onGitHubPages
    ? createWebHashHistory(import.meta.env.BASE_URL)
    : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/manage', name: 'manage', component: ManageView },
    { path: '/booking/:code?', name: 'booking', component: BookingView },
    { path: '/category/:id', name: 'category', component: CategoryView },
    { path: '/add-booking', name: 'add-booking', component: AddBookingView },
    { path: '/add-manager', name: 'add-manager', component: AddManagerView },
    { path: '/add-price', name: 'add-price', component: AddPriceView }
  ]
})

export default router
