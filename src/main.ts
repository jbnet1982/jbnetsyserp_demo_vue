import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@coreui/coreui/dist/css/coreui.min.css'
import '@coreui/icons/css/all.min.css'
import './styles.scss'

const app = createApp(App)
app.use(router)
app.mount('#app')
