const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']


function partes(data) {
  const [ano, mes, dia] = data.split('-').map(Number)
  return { ano, mes, dia }
}

export function formatarPeriodo(inicio, fim) {
  if (!inicio || !fim) return ''
  const i = partes(inicio)
  const f = partes(fim)
  if (i.ano === f.ano && i.mes === f.mes) {
    return `${i.dia} a ${f.dia} ${MESES[i.mes - 1]}`
  }
  if (i.ano === f.ano) {
    return `${i.dia} ${MESES[i.mes - 1]} a ${f.dia} ${MESES[f.mes - 1]}`
  }
  return `${i.dia} ${MESES[i.mes - 1]} ${i.ano} a ${f.dia} ${MESES[f.mes - 1]} ${f.ano}`
}