import { useState } from 'react'
import axios from 'axios'

export default function FormPromocional() {
    const [nome, setNome] = useState('')
    const [email, setEmail] = useState('')
    const [mensagem,setMensagem] = useState('')
    const [cadastro,setCadastro] = useState(false)

    function enviar(e) {
        e.preventDefault()

        if (cadastro) {                                           // NOVO: checkbox marcado
            axios.post(`http://127.0.0.1:8000/api/emails/${email}/`) //   rota do 2.4, CRASE, sem corpo
                .then(() => {
                    setMensagem('Email descadastrado com sucesso!')   //   mensagem DIFERENTE
                    setNome('')
                    setEmail('')
                    setCadastro(false)                            //   desmarca
                })
        } else {                                                      // NOVO: desmarcado = cadastro normal
            axios.post('http://127.0.0.1:8000/api/emails/', { nome, email })
                .then(() => {
                    console.log('Email cadastrado com sucesso')
                    setMensagem('Email cadastrado com sucesso!')
                    setNome('')
                    setEmail('')
                })
        }
    }


    return (
        <form className="card form" onSubmit={enviar}>
            <label>
                Nome
                <input placeholder="Digite seu nome" value={nome}
                   onChange={(e) => setNome(e.target.value)} />
            </label>

            <label>
                Email
                <input placeholder="Digite seu email" value={email}
                    onChange={(e) => setEmail(e.target.value)} />
            </label>
            <button type="submit" className="botao botao-primario">Salvar</button>
            {mensagem && <p className="sucesso">{mensagem}</p>}
            <label className="linha">
                <input type="checkbox" checked={cadastro}
                    onChange={(e) => setCadastro(e.target.checked)} />
                Descadastrar
            </label>
        </form>
    )
}



