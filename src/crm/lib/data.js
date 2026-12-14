import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, where, orderBy, onSnapshot, serverTimestamp, increment,
} from 'firebase/firestore'
import { db } from '../firebaseClient.js'

// --- clientes ---
export function escucharClientes(cb) {
  return onSnapshot(query(collection(db, 'clients'), orderBy('name')), (snap) =>
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function obtenerCliente(clientId) {
  const snap = await getDoc(doc(db, 'clients', clientId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

// El nombre del cliente está duplicado en su propio documento de usuario
// (users/{uid}.name y .clientName) para que el cliente vea su nombre en su
// CRM sin tener que leer "clients", a la que no tiene acceso de lectura general.
export async function renombrarCliente(clientId, nombre) {
  await updateDoc(doc(db, 'clients', clientId), { name: nombre })
  const usuarios = await getDocs(query(collection(db, 'users'), where('clientId', '==', clientId)))
  await Promise.all(usuarios.docs.map((u) => updateDoc(u.ref, { name: nombre, clientName: nombre })))
}

// --- piezas ---
const PIEZAS_POR_CLIENTE = (clientId) =>
  query(collection(db, 'pieces'), where('clientId', '==', clientId), orderBy('createdAt', 'desc'))

export function escucharPiezasDeCliente(clientId, cb) {
  return onSnapshot(PIEZAS_POR_CLIENTE(clientId), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
}

export function escucharTodasLasPiezas(cb) {
  return onSnapshot(query(collection(db, 'pieces'), orderBy('createdAt', 'desc')), (snap) =>
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function obtenerPieza(pieceId) {
  const snap = await getDoc(doc(db, 'pieces', pieceId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function crearPieza({
  clientId, title, copy, archivos, origin = 'directo', requestId = null, createdBy,
  status = 'en_diseno', scheduledDates = [], destino = ['feed'],
}) {
  return addDoc(collection(db, 'pieces'), {
    clientId, title, copy, archivos: archivos || [],
    status, scheduledDates: [...scheduledDates].sort(), origin, requestId, destino,
    ronda: 1, createdBy, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
}

export async function actualizarPieza(pieceId, cambios) {
  return updateDoc(doc(db, 'pieces', pieceId), { ...cambios, updatedAt: serverTimestamp() })
}

// Cuando el cliente pide cambios se guarda la ronda de revisión (ver comentarios):
// al marcarla como ajustada se abre la ronda siguiente, para que sus comentarios
// (el pedido original) queden aparte de los de la nueva ronda y se puedan contrastar.
export async function marcarPiezaAjustada(pieceId) {
  return updateDoc(doc(db, 'pieces', pieceId), {
    status: 'en_revision', ronda: increment(1), updatedAt: serverTimestamp(),
  })
}

export async function cambiarEstadoDeVarias(pieceIds, status) {
  await Promise.all(pieceIds.map((id) => actualizarPieza(id, { status })))
}

export async function borrarPieza(pieceId) {
  return deleteDoc(doc(db, 'pieces', pieceId))
}

// --- solicitudes (pedidos de los clientes) ---
export function escucharSolicitudesDeCliente(clientId, cb) {
  return onSnapshot(
    query(collection(db, 'requests'), where('clientId', '==', clientId), orderBy('createdAt', 'desc')),
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export function escucharTodasLasSolicitudes(cb) {
  return onSnapshot(query(collection(db, 'requests'), orderBy('createdAt', 'desc')), (snap) =>
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function crearSolicitud({ clientId, texto, mesObjetivo, createdBy }) {
  return addDoc(collection(db, 'requests'), {
    clientId, texto, mesObjetivo, status: 'pendiente', createdBy, createdAt: serverTimestamp(),
  })
}

export async function actualizarSolicitud(reqId, cambios) {
  return updateDoc(doc(db, 'requests', reqId), cambios)
}

// --- comentarios de una pieza (ronda de revisión) ---
export function escucharComentarios(pieceId, cb) {
  return onSnapshot(
    query(collection(db, 'comments'), where('pieceId', '==', pieceId), orderBy('createdAt', 'asc')),
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function crearComentario({ pieceId, authorUid, authorName, authorRole, text, ronda = 1 }) {
  return addDoc(collection(db, 'comments'), {
    pieceId, authorUid, authorName, authorRole, text, ronda, createdAt: serverTimestamp(),
  })
}

export async function actualizarComentario(commentId, text) {
  return updateDoc(doc(db, 'comments', commentId), { text, editedAt: serverTimestamp() })
}

export const ESTADOS = [
  { id: 'en_diseno', label: 'En diseño' },
  { id: 'en_revision', label: 'En revisión' },
  { id: 'cambios_solicitados', label: 'Cambios solicitados' },
  { id: 'aprobado', label: 'Aprobado' },
  { id: 'programado', label: 'Programado' },
  { id: 'publicado', label: 'Publicado' },
]

// El cliente sólo puede mover su propia pieza entre estos dos estados
// (ver firestore.rules: sólo se le permite tocar el campo "status" y sólo con estos valores).
export async function responderComoCliente(pieceId, status) {
  if (status !== 'aprobado' && status !== 'cambios_solicitados') throw new Error('Estado inválido para el cliente')
  return updateDoc(doc(db, 'pieces', pieceId), { status, updatedAt: serverTimestamp() })
}

export const labelEstado = (id) => ESTADOS.find((e) => e.id === id)?.label || id

// Las piezas guardan sus fechas como "YYYY-MM-DD" (lo que entrega <input type="date">);
// se muestran como dd/mm/yyyy en toda la UI para no mezclar formatos entre pantallas.
export const formatearFecha = (fechaIso) => fechaIso.split('-').reverse().join('/')

// Los comentarios guardan un Timestamp de Firestore (createdAt/editedAt); recién
// llegado por el listener en tiempo real puede todavía no estar resuelto (null).
export function formatearFechaHora(timestamp) {
  if (!timestamp?.toDate) return ''
  const d = timestamp.toDate()
  const fecha = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
  const hora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  return `${fecha} ${hora}`
}

// Entrar a uno de estos estados, o salir de "publicado", es lo bastante importante
// (le llega al cliente o se considera ya publicado) como para pedir confirmación;
// moverse entre los estados de producción interna sigue siendo instantáneo.
export const ESTADOS_RIESGOSOS = ['aprobado', 'programado', 'publicado']

export const DESTINOS = [
  { id: 'feed', label: 'Feed' },
  { id: 'historia', label: 'Historia' },
]

// Las piezas de antes de este campo no tienen "destino" guardado: las tratamos
// como si fueran solo para el Feed, que es el único destino que existía entonces.
export const destinoDePieza = (p) => (p.destino?.length ? p.destino : ['feed'])
