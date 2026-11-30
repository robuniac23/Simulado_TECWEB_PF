import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  detalharLocal, listarCategorias, listarRoteiros, adicionarLocal, mensagemErro,
} from '../api/api.js'
import Mapa from '../components/Mapa.jsx'

export default function DetalheLocal() {
  const { placeId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [local, setLocal] = useState(location.state?.local || null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [categorias, setCategorias] = useState([])

  const [roteiros, setRoteiros] = useState([])
  const [roteiroEscolhido, setRoteiroEscolhido] = useState(location.state?.roteiroSelecionado || '')
  const [mensagem, setMensagem] = useState(null) // { tipo: 'ok' | 'erro', texto, roteiroId }

  useEffect(() => {
    detalharLocal(placeId)
      .then((dados) => setLocal((atual) => ({ ...atual, ...dados })))
      .catch((e) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false))

    listarCategorias().then(setCategorias).catch(() => {})

    listarRoteiros()
      .then((lista) => {
        setRoteiros(lista)
        // Se não veio nenhum selecionado, seleciona o primeiro
        setRoteiroEscolhido((atual) => atual || (lista[0] ? lista[0].id : ''))
      })
      .catch(() => {})
  }, [placeId])

  async function adicionar() {
    setMensagem(null)
    try {
      await adicionarLocal(roteiroEscolhido, local)
      const roteiro = roteiros.find((r) => r.id === Number(roteiroEscolhido))
      setMensagem({ tipo: 'ok', texto: `Adicionado a "${roteiro?.nome}".`, roteiroId: roteiroEscolhido })
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: mensagemErro(e) })
    }
  }

  function criarNovoRoteiro() {
    navigate('/roteiros/novo', { state: { voltarPara: `/locais/${placeId}`, local } })
  }

  if (!local && carregando) return <p className="texto-fraco">Carregando...</p>
  if (!local && erro) return <p className="erro">{erro}</p>

  const categoria = categorias.find((c) => c.codigo === local.categoria)
  const site = local.site && (local.site.startsWith('http') ? local.site : `https://${local.site}`)

  return (
    <section>
      <button className="link-voltar" onClick={() => navigate(-1)}>← Voltar</button>

      <div className="detalhe">
        <Mapa lat={local.lat} lon={local.lon} />

        <div>
          <h1>{local.nome}</h1>
          {categoria && <span className="tag">{categoria.nome}</span>}
          <p className="texto-fraco">{local.endereco}</p>

          {local.descricao && <p>{local.descricao}</p>}

          <ul className="infos">
            {local.horario && <li><strong>Horário:</strong> {local.horario}</li>}
            {local.telefone && <li><strong>Telefone:</strong> <a href={`tel:${local.telefone}`}>{local.telefone}</a></li>}
            {site && <li><strong>Site:</strong> <a href={site} target="_blank" rel="noreferrer">{local.site}</a></li>}
          </ul>
          {carregando && <p className="texto-fraco">Buscando mais informações...</p>}
          {!carregando && !local.horario && !local.telefone && !site && (
            <p className="texto-fraco">Sem informações de contato para este local.</p>
          )}

          <div className="card caixa-adicionar">
            <h3>Adicionar a um roteiro</h3>
            {roteiros.length > 0 ? (
              <div className="linha">
                <select value={roteiroEscolhido} onChange={(e) => setRoteiroEscolhido(e.target.value)}>
                  {roteiros.map((r) => (
                    <option key={r.id} value={r.id}>{r.nome}</option>
                  ))}
                </select>
                <button className="botao botao-primario" onClick={adicionar}>Adicionar</button>
              </div>
            ) : (
              <p className="texto-fraco">Você ainda não tem roteiros.</p>
            )}
            <button className="link" onClick={criarNovoRoteiro}>+ criar novo roteiro</button>

            {mensagem?.tipo === 'ok' && (
              <p className="sucesso">
                {mensagem.texto} <Link to={`/roteiros/${mensagem.roteiroId}`}>Ver roteiro</Link>
              </p>
            )}
            {mensagem?.tipo === 'erro' && <p className="erro">{mensagem.texto}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}