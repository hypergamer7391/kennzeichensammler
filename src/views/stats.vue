<template>
  <h1>Kennzeichensammler</h1>

  <div v-if="loggedIn" class="logged-in">
    <p>Angemeldet als: <strong>{{ user?.email }}</strong></p>
    <button @click="logout" class="btn logout-btn">Abmelden</button>

    <div class="collector">

      <!-- Gesamt-Fortschritt -->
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

      <!-- Freunde -->
      <h2>Freunde</h2>
      <input v-model="friendEmail" placeholder="Freund per E-Mail hinzufügen" />
      <button class="btn add-btn" @click="addFriend">Hinzufügen</button>

      <ul>
        <li v-for="f in friendsData" :key="f.uid">
          <strong>{{ f.email }}</strong> - {{ f.plateCount }} Kennzeichen gesammelt ({{ f.percent.toFixed(1) }}%)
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

      <!-- Bundesland Filter -->
      <select v-model="selectedState" class="state-select">
        <option value="">Alle Bundesländer</option>
        <option v-for="state in uniqueStates" :key="state" :value="state">{{ state }}</option>
      </select>

      <!-- Fortschritt pro Bundesland -->
      <div v-for="state in uniqueStates" :key="'progress-' + state" class="progress-section">
        <p>{{ state }}: {{ stateCollectedCount(state) }} / {{ stateTotalCount(state) }} gesammelt</p>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: stateCollectedPercent(state) + '%' }"></div>
        </div>
        <p>{{ stateCollectedPercent(state).toFixed(1) }}%</p>
      </div>

      <!-- Suche -->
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
import { collection, query, where, getDocs, doc, addDoc, updateDoc, orderBy, getDoc, deleteDoc } from 'firebase/firestore'

// Auth
const loggedIn = ref(false)
const user = ref(null)
const showModal = ref(false)
const search = ref('')
const selectedState = ref('')
const platesJson = ref([])
const userPlates = ref([])

// Freunde
const friendEmail = ref('')
const friendsData = ref([])
let userData = ref(null)

function logout() { signOut(auth).catch(err => console.error(err)) }

// Auth-State
onAuthStateChanged(auth, async (currentUser) => {
  if (currentUser) {
    loggedIn.value = true
    user.value = currentUser

    await loadUserData()
    await fetchUserPlates()
    await loadFriendsData()
  } else {
    loggedIn.value = false
    user.value = null
    userPlates.value = []
    friendsData.value = []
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
  let list = platesJson.value
  if (selectedState.value) list = list.filter(p => p.state === selectedState.value)
  if (search.value) {
    const s = search.value.toLowerCase()
    list = list.filter(p => p.code.toLowerCase().includes(s) || p.city.toLowerCase().includes(s))
  }
  return list
})

// Bundesländer für Dropdown
const uniqueStates = computed(() => [...new Set(platesJson.value.map(p => p.state))])

// Gesamt-Fortschritt
const collectedPercent = computed(() => (userPlates.value.length / platesJson.value.length) * 100)

// Fortschritt pro Bundesland
function stateTotalCount(state) {
  return platesJson.value.filter(p => p.state === state).length
}
function stateCollectedCount(state) {
  return userPlates.value.filter(p => p.state === state).length
}
function stateCollectedPercent(state) {
  const total = stateTotalCount(state)
  if (!total) return 0
  return (stateCollectedCount(state) / total) * 100
}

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
    selectedState.value = ''
    await fetchUserPlates()
  } catch (err) { console.error(err) }
}

// User Kennzeichen laden
async function fetchUserPlates() {
  if (!user.value) return
  const q = query(collection(db, 'plates'), where('userId', '==', user.value.uid), orderBy('timestamp','desc'))
  const snapshot = await getDocs(q)
  userPlates.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

// User Data laden
async function loadUserData() {
  if (!user.value) return
  const userRef = doc(db, 'users', user.value.uid)
  const userSnap = await getDoc(userRef)
  if (userSnap.exists()) {
    userData.value = { ref: userRef, ...userSnap.data() }
  }
}

// Freund hinzufügen
async function addFriend() {
  if (!friendEmail.value || !user.value) return
  const q = query(collection(db, 'users'), where('username', '==', friendEmail.value))
  const snapshot = await getDocs(q)
  if (!snapshot.empty) {
    const friendDoc = snapshot.docs[0]
    const friendId = friendDoc.id
    const friends = userData.value.friends || []
    if (!friends.includes(friendId)) {
      friends.push(friendId)
      await updateDoc(userData.value.ref, { friends })
      friendEmail.value = ''
      await loadFriendsData()
    }
  }
}

// Freunde laden
async function loadFriendsData() {
  friendsData.value = []
  const friends = userData.value?.friends || []
  for (const uid of friends) {
    const platesQuery = query(collection(db,'plates'), where('userId','==',uid))
    const platesSnapshot = await getDocs(platesQuery)
    const plateCount = platesSnapshot.size
    const friendRef = doc(db, 'users', uid)
    const friendSnap = await getDoc(friendRef)
    if (friendSnap.exists()) {
      const data = friendSnap.data()
      friendsData.value.push({
        uid,
        email: data.username,
        plateCount,
        percent: (plateCount / platesJson.value.length) * 100
      })
    }
  }
}

// Kennzeichen löschen
async function deletePlate(id) {
  await deleteDoc(doc(db, 'plates', id))
  await fetchUserPlates()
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
.modal input, .modal select { width:100%; padding:0.5rem; margin-bottom:0.5rem; border-radius:5px; border:1px solid #ccc; font-size:1rem; }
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
