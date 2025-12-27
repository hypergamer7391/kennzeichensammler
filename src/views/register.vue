<template>
  <div class="app-wrapper">
    <div class="überschrift">
      <h1>Privat-Registrierung</h1>
    </div>
    <div class="content">
      <form @submit.prevent="registerTeacher" class="register-form">
        <label for="email">E-Mail-Adresse</label>
        <input type="email" id="email" v-model="email" required />

        <label for="password">Passwort</label>
        <input type="password" id="password" v-model="password" required />

        <div class="checkbox-row">
          <input type="checkbox" id="datenschutz" v-model="acceptedPrivacy" />
          <label for="datenschutz" class="checkbox-label">
            Ich akzeptiere die <a href="/datenschutz" target="_blank">Datenschutzerklärung</a>
          </label>
        </div>

        <button class="register-btn" type="submit" :disabled="loading || !acceptedPrivacy">
          {{ loading ? 'Registriere...' : 'Registrieren' }}
        </button>
        <p v-if="error" class="error">{{ error }}</p>
        <p v-if="success" class="success">Registrierung erfolgreich! Du kannst dich jetzt einloggen.</p>
      </form>
    </div>
    <div class="footer">
      <a href="/">Startseite</a>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth'
import { auth, db } from '../firebase'
import { useRouter } from 'vue-router'
import { doc, setDoc } from 'firebase/firestore'

const email = ref('')
const password = ref('')
const error = ref('')
const success = ref(false)
const loading = ref(false)
const acceptedPrivacy = ref(false)

async function registerTeacher() {
  error.value = ''
  success.value = false
  loading.value = true
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value)
    await setDoc(doc(db, "users", userCredential.user.uid), {
      username: email.value,
      role: "privat",
      
      createdAt: new Date()
    });
    success.value = true
    window.location.href = '/'
    email.value = ''
    password.value = ''
    acceptedPrivacy.value = false
  } catch (e) {
    error.value = e.message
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
    font-family: 'Courier New', sans-serif;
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

.register-form {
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

.register-btn {
  background-color: transparent;
  border: 2px solid var(--text-color);
  color: var(--text-color);
  font-family: monospace;
  font-weight: bold;
  font-size: 1.1rem;
  padding: 0.8rem 5rem;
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

.register-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.register-btn:hover:enabled {
  background-color: var(--bg-color);
  color: var(--text-color);
  box-shadow: 0 0 15px var(--text-color);
}

.error {
  color: var(--error-color);
  /* text-shadow: 0 0 6px var(); */
  font-size: 1rem;
  margin-top: 0.5rem;
}

.success {
  color: var(--text-color);
  text-shadow: 0 0 6px var(--shadow-color);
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

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.checkbox-label {
  font-size: 0.95rem;
  color: var(--text-color);
  user-select: none;
}

.checkbox-label a {
  color: var(--text-color);
  text-decoration: underline;
}

.checkbox-label a:hover {
  color: var(--text-color);
}
</style>