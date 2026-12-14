import { useEffect, useState } from 'react'

// Detecta si un contenedor con scroll horizontal (el tablero de piezas, con 6
// columnas) todavía tiene contenido sin scrollear a la derecha y/o a la
// izquierda, para mostrar el degradé que avisa que hay más de cada lado y
// ocultarlo al llegar al final correspondiente.
// Dos estados separados, no uno con ambos: con un objeto, cada "checar" crea
// una referencia nueva aunque los valores no cambien, y como el efecto no
// tiene array de dependencias (debe releer el ref en cada render), eso
// reentra en un loop infinito. Con booleans, React no re-renderiza si el
// valor es el mismo.
export function useDesbordaHorizontal(ref) {
  const [izquierda, setIzquierda] = useState(false)
  const [derecha, setDerecha] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const checar = () => {
      setIzquierda(el.scrollLeft > 1)
      setDerecha(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    }
    checar()
    el.addEventListener('scroll', checar, { passive: true })
    const obs = new ResizeObserver(checar)
    obs.observe(el)
    return () => { el.removeEventListener('scroll', checar); obs.disconnect() }
  })

  return { izquierda, derecha }
}
