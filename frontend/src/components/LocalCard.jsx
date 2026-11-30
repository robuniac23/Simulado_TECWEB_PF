import { Link } from 'react-router-dom'

export function enderecoCurto(local) {
  const endereco = local.endereco || ''
  const prefixo = `${local.nome}, `
  return endereco.startsWith(prefixo) ? endereco.slice(prefixo.length) : endereco
}

export default function LocalCard({ local, nomeCategoria }) {
  return (
    <Link to={`/locais/${local.place_id}`} state={{ local }} className="card card-local">
      <h3>{local.nome}</h3>
      <p className="texto-fraco">{enderecoCurto(local)}</p>
      {nomeCategoria && <span className="tag">{nomeCategoria}</span>}
    </Link>
  )
}