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
