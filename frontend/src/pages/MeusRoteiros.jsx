import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarRoteiros, excluirRoteiro, mensagemErro } from '../api/api.js'
import { formatarPeriodo } from '../utils/datas.js'

export default function MeusRoteiros() {
  const [roteiros, setRoteiros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    listarRoteiros()
      .then(setRoteiros)
      .catch((e) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false))
  }, [])

  async function excluir(roteiro) {
    if (!window.confirm(`Excluir o roteiro "${roteiro.nome}"? Isso não pode ser desfeito.`)) return
    try {
      await excluirRoteiro(roteiro.id)
      // Tira da lista na tela sem precisar buscar tudo de novo
      setRoteiros(roteiros.filter((r) => r.id !== roteiro.id))
    } catch (e) {
      setErro(mensagemErro(e))
    }
  }

  return (
    <section>
      <div className="cabecalho-pagina">
        <h1>Meus roteiros</h1>
        <Link to="/roteiros/novo" className="botao botao-primario">+ Novo roteiro</Link>
      </div>

      {carregando && <p className="texto-fraco">Carregando...</p>}
      {erro && <p className="erro">{erro}</p>}

      {!carregando && !erro && roteiros.length === 0 && (
        <div className="vazio">
          <p>Nenhum roteiro ainda.</p>
          <Link to="/roteiros/novo">Criar meu primeiro roteiro</Link>
          {' ou '}
          <Link to="/">buscar lugares</Link>
        </div>
      )}

      <div className="lista-roteiros">
        {roteiros.map((roteiro) => {
          const total = roteiro.locais.length
          const visitados = roteiro.locais.filter((l) => l.visitado).length
          const porcentagem = total > 0 ? (visitados / total) * 100 : 0

          return (
            <article key={roteiro.id} className="card card-roteiro">
              <Link to={`/roteiros/${roteiro.id}`} className="card-roteiro-info">
                <h3>{roteiro.nome}</h3>
                <p className="texto-fraco">
                  {roteiro.destino} · {formatarPeriodo(roteiro.data_inicio, roteiro.data_fim)}
                </p>
                <div className="progresso">
                  <div className="progresso-barra" style={{ width: `${porcentagem}%` }} />
                </div>
                <p className="texto-fraco pequeno">
                  {total} {total === 1 ? 'local' : 'locais'} · {visitados} {visitados === 1 ? 'visitado' : 'visitados'}
                </p>
              </Link>

              <div className="card-roteiro-acoes">
                <Link to={`/roteiros/${roteiro.id}/editar`} className="botao">Editar</Link>
                <button className="botao" onClick={() => excluir(roteiro)}>Excluir</button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}