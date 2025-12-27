<template>
  <h1>Kennzeichensammler</h1>

  <div v-if="loggedIn" class="logged-in">
    <p>Angemeldet als: <strong>{{ user?.email }}</strong></p>
    <button @click="logout" class="btn logout-btn">Abmelden</button>

    <div class="collector">
      <!-- Fortschritt -->
      <div class="progress-section">
        <p>Du hast <strong>{{ userPlates.length }}</strong> von <strong>{{ platesJson.length }}</strong> Kennzeichen gesammelt</p>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: collectedPercent + '%' }"></div>
        </div>
        <p>{{ collectedPercent.toFixed(1) }}% gesammelt</p>
      </div>

      <!-- Modal öffnen -->
      <button class="btn add-btn" @click="showModal = true">Kennzeichen hinzufügen</button>

      <!-- Eigene Kennzeichen -->
      <h2>Meine Kennzeichen</h2>
      <ul class="user-list">
        <li v-for="plate in userPlates" :key="plate.id">
          <div>
            <strong>{{ plate.code }}</strong> – {{ plate.city }} ({{ plate.state }})
          </div>
          <button @click="deletePlate(plate.id)" class="delete-btn">Löschen</button>
        </li>
      </ul>
    </div>
  </div>

  <div v-else class="logged-out">
    <a href="/register" class="btn">Registrieren</a>
    <a href="/login" class="btn">Einloggen</a>
  </div>

  <!-- Modal -->
  <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
    <div class="modal">
      <h3>Kennzeichen auswählen</h3>
      <input v-model="search" type="text" placeholder="Suche Kennzeichen..." />

      <div class="plates-list-wrapper">
        <ul class="plates-list">
          <li v-for="plate in filteredPlates" :key="plate.code" @click="selectPlate(plate)">
            <strong>{{ plate.code }}</strong> – {{ plate.city }} ({{ plate.state }})
          </li>
        </ul>
      </div>

      <button class="btn cancel-btn" @click="showModal = false">Abbrechen</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, db } from '../firebase'
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, orderBy } from 'firebase/firestore'

// Auth
const loggedIn = ref(false)
const user = ref(null)
const showModal = ref(false)
const search = ref('')
const platesJson = ref([])
const userPlates = ref([])

function logout() { signOut(auth).catch(err => console.error(err)) }

onAuthStateChanged(auth, async (currentUser) => {
  if (currentUser) {
    loggedIn.value = true
    user.value = currentUser
    await fetchUserPlates()
  } else {
    loggedIn.value = false
    user.value = null
    userPlates.value = []
  }
})

// JSON laden
onMounted(async () => {
  try {
    const res = await fetch('/kennzeichen.json')
    platesJson.value = await res.json()
  } catch (err) { console.error(err) }
})

// Filter
const filteredPlates = computed(() => {
  if (!search.value) return platesJson.value
  const s = search.value.toLowerCase()
  return platesJson.value.filter(p =>
    p.code.toLowerCase().includes(s) ||
    p.city.toLowerCase().includes(s)
  )
})

// Fortschritt
const collectedPercent = computed(() => {
  if (!platesJson.value.length) return 0
  return (userPlates.value.length / platesJson.value.length) * 100
})

// Kennzeichen hinzufügen
async function selectPlate(plate) {
  if (!user.value) return
  try {
    await addDoc(collection(db, 'plates'), {
      userId: user.value.uid,
      code: plate.code,
      city: plate.city.trim(),
      state: plate.state.trim(),
      timestamp: Date.now()
    })
    showModal.value = false
    search.value = ''
    fetchUserPlates()
  } catch (err) { console.error(err) }
}

// User Kennzeichen laden
async function fetchUserPlates() {
  if (!user.value) return
  const q = query(
    collection(db, 'plates'),
    where('userId', '==', user.value.uid),
    orderBy('timestamp', 'desc')
  )
  const snapshot = await getDocs(q)
  userPlates.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

// Löschen
async function deletePlate(id) {
  await deleteDoc(doc(db, 'plates', id))
  fetchUserPlates()
}
</script>

<style scoped>
h1 { text-align:center; margin-bottom:1rem; font-family: 'Poppins', sans-serif; color:#1976d2; }
.logged-in, .logged-out { text-align:center; margin-top:1rem; }
.btn { margin:0.3rem; padding:0.5rem 1rem; border-radius:6px; border:none; cursor:pointer; font-weight:500; }
.logout-btn { background:#d32f2f; color:white; }
.logout-btn:hover { background:#a62828; }
.add-btn { background:#1976d2; color:white; }
.add-btn:hover { background:#115293; }

.collector { margin-top:2rem; text-align:left; max-width:500px; margin:auto; font-family: 'Roboto', sans-serif; }
.progress-section { margin-bottom:1rem; }
.progress-bar { width:100%; background:#eee; border-radius:10px; height:20px; margin-bottom:0.3rem; }
.progress-fill { height:100%; background:#1976d2; border-radius:10px 0 0 10px; transition: width 0.5s; }

.user-list { list-style:none; padding:0; max-height:300px; overflow-y:auto; }
.user-list li { padding:0.5rem; border-bottom:1px solid #eee; display:flex; justify-content:space-between; align-items:center; }

.delete-btn { padding:0.2rem 0.5rem; background-color:#d32f2f; color:white; border-radius:4px; border:none; cursor:pointer; }
.delete-btn:hover { background-color:#a62828; }

/* Modal */
.modal-overlay {
  position: fixed; top:0; left:0; width:100%; height:100%;
  background: rgba(0,0,0,0.6); display:flex; justify-content:center; align-items:center;
  padding:1rem; overflow-y:auto; z-index:1000;
}
.modal {
  background:white; padding:1rem 1.5rem; border-radius:15px; max-width:400px; width:100%;
  max-height:90vh; display:flex; flex-direction:column; box-shadow:0 5px 15px rgba(0,0,0,0.3);
}
.modal input[type="text"] { width:100%; padding:0.5rem; margin-bottom:1rem; border-radius:5px; border:1px solid #ccc; font-size:1rem; }
.plates-list-wrapper { flex:1; overflow-y:auto; margin-bottom:1rem; }
.plates-list { list-style:none; padding:0; margin:0; }
.plates-list li { padding:0.5rem; border-bottom:1px solid #eee; cursor:pointer; }
.plates-list li:hover { background:#f0f0f0; }

/* Mobile */
@media (max-width:500px){
  .modal { max-width:95%; }
  .user-list { max-height:200px; }
}
</style>
