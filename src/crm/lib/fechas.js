export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

// 'YYYY-MM-DD' -> 'YYYY-MM'
export const mesDeFecha = (fechaIso) => fechaIso?.slice(0, 7)

// 'YYYY-MM' -> 'Diciembre 2026'
export const labelMes = (anioMes) => {
  const [anio, mes] = anioMes.split('-')
  return `${MESES[Number(mes) - 1]} ${anio}`
}

// Mes actual en formato 'YYYY-MM', para que los filtros arranquen mostrando el mes en curso.
export const mesActual = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
