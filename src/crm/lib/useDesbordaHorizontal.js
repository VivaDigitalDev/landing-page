import { useEffect, useState } from 'react'

// Detecta si un contenedor con scroll horizontal (el tablero de piezas, con 6
// columnas) todavía tiene contenido sin scrollear a la derecha, para mostrar
// el degradé que avisa que hay más y ocultarlo al llegar al final.
export function useDesbordaHorizontal(ref) {
  const [desborda, setDesborda] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const checar = () => setDesborda(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    checar()
    el.addEventListener('scroll', checar, { passive: true })
    const obs = new ResizeObserver(checar)
    obs.observe(el)
    return () => { el.removeEventListener('scroll', checar); obs.disconnect() }
  })

  return desborda
}
