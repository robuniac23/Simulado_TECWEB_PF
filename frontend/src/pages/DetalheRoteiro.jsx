import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  obterRoteiro, excluirRoteiro, editarLocal, removerLocal, mensagemErro,
} from '../api/api.js'
import { formatarPeriodo } from '../utils/datas.js'

function ItemLocal({ local, onMudar, onRemover }) {
  const [anotacao, setAnotacao] = useState(local.anotacao || '')

  function salvarAnotacao() {
    if (anotacao !== (local.anotacao || '')) {
      onMudar({ anotacao })
    }
  }

  return (
    <li className={local.visitado ? 'card item-local visitado' : 'card item-local'}>
      <div className="item-local-topo">
        <label className="item-local-nome">
          <input
            type="checkbox"
            checked={local.visitado}
            onChange={(e) => onMudar({ visitado: e.target.checked })}
          />
          <Link to={`/locais/${local.place_id}`} state={{ local }}>{local.nome}</Link>
        </label>
        <button className="botao" onClick={onRemover}>Remover</button>
      </div>
      <input
        className="anotacao"
        value={anotacao}
        onChange={(e) => setAnotacao(e.target.value)}
        onBlur={salvarAnotacao}
        placeholder="Escreva uma anotação..."
      />
    </li>
  )
}

export default function DetalheRoteiro() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [roteiro, setRoteiro] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    obterRoteiro(id)
      .then(setRoteiro)
      .catch((e) => setErro(mensagemErro(e)))
  }, [id])

  // Atualiza um local na tela na hora e manda o PATCH pro back.
  // Se o back falhar, desfaz a mudança.
  async function mudarLocal(local, campos) {
    const anterior = roteiro
    setRoteiro({
      ...roteiro,
      locais: roteiro.locais.map((l) => (l.id === local.id ? { ...l, ...campos } : l)),
    })
    try {
      await editarLocal(id, local.id, campos)
    } catch (e) {
      setRoteiro(anterior)
      setErro(mensagemErro(e))
    }
  }

  async function tirarLocal(local) {
    if (!window.confirm(`Remover "${local.nome}" do roteiro?`)) return
    try {
      await removerLocal(id, local.id)
      setRoteiro({ ...roteiro, locais: roteiro.locais.filter((l) => l.id !== local.id) })
    } catch (e) {
      setErro(mensagemErro(e))
    }
  }

  async function excluir() {
    if (!window.confirm(`Excluir o roteiro "${roteiro.nome}"? Isso não pode ser desfeito.`)) return
    try {
      await excluirRoteiro(id)
      navigate('/roteiros') // 4 -> 3
    } catch (e) {
      setErro(mensagemErro(e))
    }
  }

  if (erro && !roteiro) return <p className="erro">{erro}</p>
  if (!roteiro) return <p className="texto-fraco">Carregando...</p>

  const total = roteiro.locais.length
  const visitados = roteiro.locais.filter((l) => l.visitado).length
  const porcentagem = total > 0 ? (visitados / total) * 100 : 0
  const linkBusca = `/?cidade=${encodeURIComponent(roteiro.destino)}`

  return (
    <section>
      <Link to="/roteiros" className="link-voltar">← Meus roteiros</Link>

      <div className="cabecalho-pagina">
        <div>
          <h1>{roteiro.nome}</h1>
          <p className="texto-fraco">
            {formatarPeriodo(roteiro.data_inicio, roteiro.data_fim)} · {visitados} de {total} visitados
          </p>
        </div>
        <div className="linha">
          <Link to={`/roteiros/${id}/editar`} className="botao">Editar</Link>
          <button className="botao" onClick={excluir}>Excluir</button>
        </div>
      </div>

      <div className="progresso">
        <div className="progresso-barra" style={{ width: `${porcentagem}%` }} />
      </div>

      {erro && <p className="erro">{erro}</p>}

      {total === 0 ? (
        <div className="vazio">
          <p>Nenhum local neste roteiro ainda.</p>
          <Link to={linkBusca}>Buscar lugares em {roteiro.destino}</Link>
        </div>
      ) : (
        <ul className="lista-locais">
          {roteiro.locais.map((local) => (
            <ItemLocal
              key={local.id}
              local={local}
              onMudar={(campos) => mudarLocal(local, campos)}
              onRemover={() => tirarLocal(local)}
            />
          ))}
        </ul>
      )}

      <Link to={linkBusca} className="link">+ adicionar mais locais</Link>
    </section>
  )
}