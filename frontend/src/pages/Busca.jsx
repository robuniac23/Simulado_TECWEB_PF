import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { buscarLocais, listarCategorias, mensagemErro } from '../api/api.js'
import LocalCard from '../components/LocalCard.jsx'
import FormEmail from '../components/FormEmail.jsx' 

export default function Busca() {
  const [params, setParams] = useSearchParams()
  const cidade = params.get('cidade') || ''
  const categoria = params.get('categoria') || '' // '' = Todas

  const [texto, setTexto] = useState(cidade)
  const [categorias, setCategorias] = useState([])
  const [locais, setLocais] = useState([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    listarCategorias()
      .then(setCategorias)
      .catch(() => setCategorias([]))
  }, [])

  useEffect(() => {
    if (!cidade) return
    let ativo = true 
    setCarregando(true)
    setErro('')
    buscarLocais(cidade, categoria)
      .then((dados) => { if (ativo) setLocais(dados) })
      .catch((e) => { if (ativo) { setLocais([]); setErro(mensagemErro(e)) } })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [cidade, categoria])

  function atualizarBusca(novaCidade, novaCategoria) {
    const novos = {}
    if (novaCidade) novos.cidade = novaCidade
    if (novaCategoria) novos.categoria = novaCategoria
    setParams(novos)
  }

  function enviar(evento) {
    evento.preventDefault()
    const c = texto.trim()
    if (c) atualizarBusca(c, categoria)
  }

  function nomeDaCategoria(codigo) {
    const encontrada = categorias.find((c) => c.codigo === codigo)
    return encontrada ? encontrada.nome : ''
  }

  return (
    <section>
      <FormEmail />
      <form className="busca" onSubmit={enviar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Digite uma cidade, ex.: Lisboa"
        />
        <button type="submit" className="botao botao-primario">Buscar</button>
      </form>
      <div className="filtros">
        <button
          className={categoria === '' ? 'filtro ativo' : 'filtro'}
          onClick={() => atualizarBusca(cidade, '')}
        >
          Todas
        </button>
        
        {categorias.map((c) => (
          <button
            key={c.codigo}
            className={categoria === c.codigo ? 'filtro ativo' : 'filtro'}
            onClick={() => atualizarBusca(cidade, c.codigo)}
          >
            {c.nome}
          </button>
          
        ))}
      </div>

      {!cidade && <p className="vazio">Digite uma cidade para ver os pontos turísticos.</p>}
      {carregando && <p className="texto-fraco">Buscando locais...</p>}
      {erro && <p className="erro">{erro}</p>}
      {cidade && !carregando && !erro && locais.length === 0 && (
        <p className="vazio">Nenhum local encontrado. Tente outra categoria ou cidade.</p>
      )}

      {!carregando && !erro && (
        <div className="grade">
          {locais.map((local) => (
            <LocalCard key={local.place_id} local={local} nomeCategoria={nomeDaCategoria(local.categoria)} />
          ))}
        </div>
      )}
    </section>
  )
}