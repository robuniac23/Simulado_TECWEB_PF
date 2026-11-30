import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { obterRoteiro, criarRoteiro, editarRoteiro, mensagemErro } from '../api/api.js'

export default function FormRoteiro() {
  const { id } = useParams() 
  const editando = Boolean(id)
  const navigate = useNavigate()
  const location = useLocation()
  const voltarPara = location.state?.voltarPara
  const localDeOrigem = location.state?.local

  const [form, setForm] = useState({ nome: '', destino: '', data_inicio: '', data_fim: '' })
  const [carregando, setCarregando] = useState(editando)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!editando) return
    obterRoteiro(id)
      .then((r) => setForm({
        nome: r.nome,
        destino: r.destino,
        data_inicio: r.data_inicio,
        data_fim: r.data_fim,
      }))
      .catch((e) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false))
  }, [id, editando])

  function mudar(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value })
  }

  async function salvar(evento) {
    evento.preventDefault()
    setErro('')

    if (!form.nome.trim()) {
      setErro('O nome do roteiro é obrigatório.')
      return
    }
    if (form.data_fim < form.data_inicio) {
      setErro('A data de fim não pode ser antes da data de início.')
      return
    }

    setSalvando(true)
    try {
      if (editando) {
        await editarRoteiro(id, form)
        navigate(`/roteiros/${id}`) // 5 -> 4
      } else {
        const novo = await criarRoteiro(form)
        if (voltarPara) {
          navigate(voltarPara, {
            replace: true,
            state: { local: localDeOrigem, roteiroSelecionado: novo.id },
          })
        } else {
          navigate('/roteiros') // 5 -> 3
        }
      }
    } catch (e) {
      setErro(mensagemErro(e))
    } finally {
      setSalvando(false)
    }
  }

  if (carregando) return <p className="texto-fraco">Carregando...</p>

  return (
    <section className="form-pagina">
      <h1>{editando ? 'Editar roteiro' : 'Novo roteiro'}</h1>

      <form className="card form" onSubmit={salvar}>
        <label>
          Nome do roteiro
          <input name="nome" value={form.nome} onChange={mudar} placeholder="Ex.: Lisboa em março" />
        </label>

        <label>
          Destino
          <input name="destino" value={form.destino} onChange={mudar} placeholder="Ex.: Lisboa, Portugal" required />
        </label>

        <div className="linha">
          <label>
            Início
            <input type="date" name="data_inicio" value={form.data_inicio} onChange={mudar} required />
          </label>
          <label>
            Fim
            <input type="date" name="data_fim" value={form.data_fim} onChange={mudar} required />
          </label>
        </div>

        {erro && <p className="erro">{erro}</p>}

        <div className="linha">
          <button type="submit" className="botao botao-primario" disabled={salvando}>
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
          <button type="button" className="botao" onClick={() => navigate(-1)}>
            Cancelar
          </button>
        </div>
      </form>
    </section>
  )
}