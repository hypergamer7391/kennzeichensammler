<template>
  <div class="app-wrapper">
    <div class="überschrift">
      <h1>Privat-Login</h1>
    </div>
    <div class="content">
      <form @submit.prevent="loginTeacher" class="login-form">
        <label for="email">E-Mail-Adresse</label>
        <input type="email" id="email" v-model="email" required />

        <label for="password">Passwort</label>
        <input type="password" id="password" v-model="password" required />

        <button class="login-btn" type="submit" :disabled="loading">
          {{ loading ? 'Logge ein...' : 'Login' }}
        </button>
        <p v-if="error" class="error">{{ error }}</p>
      </form>
    </div>
    <div class="footer">
      <a href="/">Startseite</a>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'
import { useRouter } from 'vue-router'


const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function loginTeacher() {
  error.value = ''
  loading.value = true

  try {
    
    const userCredential = await signInWithEmailAndPassword(auth, email.value, password.value)



    
    router.push('/') 
  } catch (e) {
    error.value = 'Login fehlgeschlagen: ' + e.message
  }
  loading.value = false
}
</script>
<style>
:root {
  --bg-color: #ffffff;
  --text-color: #000000;
  --shadow-color: #ffffff;
  --error-color: #ff4d4d;
}
</style>

<style scoped>
.app-wrapper {
  background-color: var(--bg-color);
  color: var(--text-color);
  font-family: 'Courier New', monospace;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 2rem 1rem;
  user-select: none;
}

.überschrift {
  margin-bottom: 2rem;
  text-shadow: 0 0 10px var(--shadow-color);
}

h1 {
  font-weight: 900;
  font-size: 2.2rem;
  letter-spacing: 0.15rem;
  text-transform: lowercase;
}

.content {
  max-width: 400px;
  width: 100%;
  margin-bottom: 3rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

label {
  font-weight: bold;
  margin-bottom: 0.2rem;
}

input {
  background: var(--bg-color);
  color: var(--text-color);
  border: 2px solid var(--text-color);
  border-radius: 4px;
  padding: 0.7rem;
  font-family: monospace;
  font-size: 1rem;
  margin-bottom: 0.5rem;
}

input:focus {
  outline: none;
  border-color: var(--text-color);
}

.login-btn {
  background-color: transparent;
  border: 2px solid var(--text-color);
  color: var(--text-color);
  font-family: monospace;
  font-weight: bold;
  font-size: 1.1rem;
  padding: 0.8rem 2rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  text-shadow: 0 0 6px var(--shadow-color);
  align-self: center;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-btn:hover:enabled {
  background-color: var(--bg-color);
  color: var(--text-color);
  box-shadow: 0 0 15px var(--shadow-color);
}

.error {
  color: #ff0000;
  text-shadow: 0 0 6px #ff0000;
  font-size: 1rem;
  margin-top: 0.5rem;
}

a {
  color: var(--text-color);
  text-decoration: underline;
  cursor: pointer;
}

a:hover {
  color: var(--text-color);
}

.footer {
  position: fixed;
  bottom: 2%;
  left: 0;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>