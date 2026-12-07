// Crear un cliente nuevo (su cuenta de Firebase Auth + sus documentos en Firestore)
// desde el propio navegador de la admin, sin Service Account: el truco es crear el
// usuario de Auth en una app de Firebase "secundaria" (misma config, otra instancia),
// así no se pisa la sesión logueada de la admin en la app principal.
import { initializeApp, deleteApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword, signOut, connectAuthEmulator } from 'firebase/auth'
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db, firebaseConfig, useEmulator } from '../firebaseClient.js'

async function crearUsuarioAuthSinDesloguear({ email, password }) {
  const secundaria = initializeApp(firebaseConfig, `alta-cliente-${Date.now()}`)
  const authSecundaria = getAuth(secundaria)
  if (useEmulator) connectAuthEmulator(authSecundaria, 'http://127.0.0.1:9099', { disableWarnings: true })
  try {
    const cred = await createUserWithEmailAndPassword(authSecundaria, email, password)
    return cred.user.uid
  } finally {
    await signOut(authSecundaria).catch(() => {})
    await deleteApp(secundaria).catch(() => {})
  }
}

export async function crearClienteYUsuario({ nombre, email, password }) {
  const uid = await crearUsuarioAuthSinDesloguear({ email, password })

  const clienteRef = doc(collection(db, 'clients'))
  await setDoc(clienteRef, { name: nombre, createdAt: serverTimestamp() })

  await setDoc(doc(db, 'users', uid), {
    role: 'client',
    clientId: clienteRef.id,
    clientName: nombre,
    email,
    name: nombre,
  })

  return { clientId: clienteRef.id, uid }
}
