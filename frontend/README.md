# Roteiros de Viagem: Frontend

Frontend do projeto 2 de Tecnologias Web (Insper, 2026/2). O usuário busca pontos de interesse de uma cidade, monta roteiros de viagem com esses locais e marca o que já visitou.

**Dupla:** Theo Casagrande (backend) e Rodrigo Buniac (frontend)

## Links

| | |
|---|---|
| Frontend em produção | https://roteiros-frontned.vercel.app |
| API em produção | https://two6-2-tecweb-projeto2-backend-theoac.onrender.com/api/ |
| Repositório do backend | https://github.com/insper-tecnologias-web/26-2-tecweb-projeto2-backend-theoac_rodrigofb6 |

> O backend está no plano gratuito do Render, que desliga o servidor depois de 15 minutos sem uso. A primeira requisição depois disso pode levar cerca de 50 segundos.

## Tecnologias

- React + Vite
- React Router para a navegação entre as telas
- Axios para as requisições ao backend
- [Leaflet](https://leafletjs.com/) + OpenStreetMap para o mapa dos locais
- CSS próprio, responsivo

O frontend só conversa com o nosso backend. Todas as chamadas à Geoapify são feitas pelo backend, então a chave da API nunca chega ao navegador.

## Telas

Todas as telas têm a navbar (Buscar · Meus roteiros) e o rodapé com os créditos da Geoapify e do OpenStreetMap.

### Funcionalidade 1: busca de locais (Geoapify)

| Rota | Tela | O que dá pra fazer |
|---|---|---|
| `/?cidade=<cidade>&categoria=<categoria>` | Busca | Buscar uma cidade, filtrar por categoria ("Todas", Atrações, Museus, Restaurantes, Parques) e abrir um local. A busca fica na URL, então voltar da tela de detalhes mantém os resultados |
| `/locais/<place_id>` | Detalhes do local | Ver o mapa, a categoria, o endereço, a descrição e o contato (horário, telefone, site). Adicionar o local a um roteiro ou criar um roteiro novo |

### Funcionalidade 2: roteiros (salvos no banco)

| Rota | Tela | O que dá pra fazer |
|---|---|---|
| `/roteiros` | Meus roteiros | Ver todos os roteiros com destino, datas e progresso. Abrir, editar ou excluir |
| `/roteiros/novo` | Novo roteiro | Criar um roteiro (nome, destino e datas). Se veio do detalhe de um local, volta para ele com o roteiro novo já selecionado |
| `/roteiros/<id>` | Detalhe do roteiro | Marcar locais como visitados, escrever anotações, remover locais, editar ou excluir o roteiro |
| `/roteiros/<id>/editar` | Editar roteiro | O mesmo formulário do "novo", já preenchido |

O formulário valida no React que o nome é obrigatório e que a data final não vem antes da inicial. O backend faz a mesma validação e devolve 400 se algo passar.

## Endpoints consumidos

Todas as chamadas ficam em `src/api/api.js`. A documentação completa da API está no [README do backend](https://github.com/insper-tecnologias-web/26-2-tecweb-projeto2-backend-theoac_rodrigofb6).

| Método | Rota | Usada em |
|---|---|---|
| GET | `/api/locais/?cidade=&categoria=` | Busca |
| GET | `/api/locais/<place_id>/` | Detalhes do local |
| GET | `/api/categorias/` | Busca e detalhes do local |
| GET | `/api/roteiros/` | Meus roteiros e detalhes do local (lista do "adicionar a um roteiro") |
| POST | `/api/roteiros/` | Novo roteiro |
| GET | `/api/roteiros/<id>/` | Detalhe do roteiro e editar roteiro |
| PATCH | `/api/roteiros/<id>/` | Editar roteiro |
| DELETE | `/api/roteiros/<id>/` | Meus roteiros e detalhe do roteiro |
| POST | `/api/roteiros/<id>/locais/` | Detalhes do local |
| PATCH | `/api/roteiros/<id>/locais/<local_id>/` | Detalhe do roteiro (visitado e anotação) |
| DELETE | `/api/roteiros/<id>/locais/<local_id>/` | Detalhe do roteiro |

Os erros do backend (`{"erro": "mensagem"}` ou os campos inválidos) são mostrados na tela.

## Estrutura

```
src/
├── api/api.js            # todas as chamadas ao backend
├── components/
│   ├── Navbar.jsx
│   ├── Rodape.jsx
│   ├── LocalCard.jsx     # card de um local na busca
│   └── Mapa.jsx          # mapa Leaflet com o marcador
├── pages/
│   ├── Busca.jsx
│   ├── DetalheLocal.jsx
│   ├── MeusRoteiros.jsx
│   ├── DetalheRoteiro.jsx
│   └── FormRoteiro.jsx   # novo e editar
├── utils/datas.js        # formata o período ("12 a 16 mar")
├── App.jsx               # rotas
├── main.jsx
└── index.css
```

## Rodando localmente

Com o backend rodando em http://localhost:8000 (veja o README do backend):

```bash
npm install
```

Crie um arquivo `.env` na raiz:
```
VITE_API_URL=http://localhost:8000
```

```bash
npm run dev
```

O site fica em http://localhost:5173.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `VITE_API_URL` | Endereço do backend, sem barra no final. Em produção, configurada na Vercel |

## Deploy

Publicado na Vercel pela linha de comando:

```bash
npx vercel --prod
```

O `vercel.json` redireciona todas as rotas para o `index.html`, para o React Router funcionar ao recarregar uma página interna.