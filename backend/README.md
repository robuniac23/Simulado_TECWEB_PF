# Roteiros de Viagem: Backend

API REST do projeto 2 de Tecnologias Web (Insper, 2026/2). O usuário busca pontos de interesse de uma cidade, monta roteiros de viagem com esses locais e marca o que já visitou.

**Dupla:** Theo Casagrande (backend) e Rodrigo Buniac (frontend)

## Links

| | |
|---|---|
| API em produção | https://two6-2-tecweb-projeto2-backend-theoac.onrender.com/api/ |
| Frontend em produção |  https://roteiros-frontned.vercel.app |
| Repositório do frontend | https://github.com/insper-tecnologias-web/26-2-tecweb-projeto2-frontend-theoac_rodrigofb6 |

> O plano gratuito do Render desliga o servidor depois de 15 minutos sem uso. A primeira requisição depois disso pode levar cerca de 50 segundos.

## Tecnologias

- Django 5.2 + Django REST Framework
- PostgreSQL em produção (Render), SQLite no desenvolvimento
- [Geoapify](https://www.geoapify.com/) como API externa: Geocoding, Places e Place Details. Todas as chamadas à Geoapify são feitas pelo backend, e a chave fica numa variável de ambiente.

## Endpoints

Todas as rotas começam com `/api/`. As respostas são JSON.

### Funcionalidade 1: busca de locais (Geoapify)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/locais/?cidade=<cidade>&categoria=<categoria>` | Pontos de interesse da cidade. `categoria` é opcional; sem ela, vêm todas as categorias juntas |
| GET | `/api/locais/<place_id>/` | Detalhes de um local: endereço, coordenadas, telefone, site, horário e descrição |
| GET | `/api/categorias/` | Categorias aceitas pelo filtro |

**Categorias:** `atracoes`, `museus`, `restaurantes`, `parques`

Exemplo: `GET /api/locais/?cidade=Lisboa&categoria=museus`
```json
[
  {
    "place_id": "511b27f7199a3622c059...",
    "nome": "Núcleo Museológico da Manutenção Militar - EGEAC",
    "categoria": "museus",
    "endereco": "Rua do Grilo, 1950-147 Lisboa, Portugal",
    "lat": 38.7309973,
    "lon": -9.1067103
  }
]
```

Exemplo: `GET /api/locais/<place_id>/`
```json
{
  "place_id": "51671f7585883922c059...",
  "nome": "O germano",
  "categoria": "restaurantes",
  "endereco": "O germano, Rua de Xabregas 71, 1900-439 Lisboa, Portugal",
  "lat": 38.7259029,
  "lon": -9.1123697,
  "telefone": "+351 21 868 1709",
  "site": null,
  "horario": "mo-sa 12:00-15:00 su closed",
  "descricao": null
}
```
Os campos `telefone`, `site`, `horario` e `descricao` vêm como `null` quando a Geoapify não tem a informação.

Exemplo: `GET /api/categorias/`
```json
[
  {"codigo": "atracoes", "nome": "Atrações"},
  {"codigo": "museus", "nome": "Museus"},
  {"codigo": "restaurantes", "nome": "Restaurantes"},
  {"codigo": "parques", "nome": "Parques"}
]
```

### Funcionalidade 2: roteiros (salvos no banco)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/roteiros/` | Lista os roteiros salvos |
| POST | `/api/roteiros/` | Cria um roteiro |
| GET | `/api/roteiros/<id>/` | Retorna um roteiro com os seus locais |
| PATCH | `/api/roteiros/<id>/` | Edita nome, destino e/ou datas |
| DELETE | `/api/roteiros/<id>/` | Exclui o roteiro e os seus locais |
| GET | `/api/roteiros/<id>/locais/` | Lista os locais do roteiro |
| POST | `/api/roteiros/<id>/locais/` | Adiciona um local ao roteiro |
| PATCH | `/api/roteiros/<id>/locais/<local_id>/` | Marca como visitado e/ou edita a anotação |
| DELETE | `/api/roteiros/<id>/locais/<local_id>/` | Remove o local do roteiro |

Exemplo: `POST /api/roteiros/`
```json
{
  "nome": "Férias em Portugal",
  "destino": "Lisboa",
  "data_inicio": "2026-12-01",
  "data_fim": "2026-12-05"
}
```

Exemplo: `POST /api/roteiros/<id>/locais/` (os dados vêm da busca de locais)
```json
{
  "place_id": "511b27f7199a3622c059...",
  "nome": "Núcleo Museológico da Manutenção Militar - EGEAC",
  "categoria": "museus",
  "endereco": "Rua do Grilo, 1950-147 Lisboa, Portugal",
  "lat": 38.7309973,
  "lon": -9.1067103
}
```

Exemplo: `PATCH /api/roteiros/<id>/locais/<local_id>/`
```json
{"visitado": true, "anotacao": "Ir de manhã"}
```

Resposta de `GET /api/roteiros/<id>/`:
```json
{
  "id": 2,
  "nome": "Férias em Portugal",
  "destino": "Lisboa",
  "data_inicio": "2026-12-01",
  "data_fim": "2026-12-05",
  "criado_em": "2026-11-03T17:27:29.186995Z",
  "locais": [
    {
      "id": 1,
      "place_id": "511b27f7199a3622c059...",
      "nome": "Núcleo Museológico da Manutenção Militar - EGEAC",
      "categoria": "museus",
      "endereco": "Rua do Grilo, 1950-147 Lisboa, Portugal",
      "lat": 38.7309973,
      "lon": -9.1067103,
      "visitado": true,
      "anotacao": "Ir de manhã"
    }
  ]
}
```

### Códigos de resposta

| Código | Quando |
|---|---|
| 200 | Sucesso |
| 201 | Roteiro ou local criado |
| 204 | Roteiro ou local excluído |
| 400 | Dados inválidos: falta a cidade, categoria inválida, campo obrigatório ausente, data final antes da inicial ou local repetido no roteiro |
| 404 | Roteiro, local ou cidade não encontrados |
| 405 | Método não permitido na rota |
| 502 | Falha ao consultar a Geoapify |

Os erros vêm no formato `{"erro": "mensagem"}`, ou com os campos inválidos no caso de validação.

## Rodando localmente

```bash
python -m venv env
env\Scripts\activate
pip install -r requirements.txt
```

Crie um arquivo `.env` na raiz, seguindo o `.env.example`:
```
GEOAPIFY_KEY=sua-chave-aqui
DEBUG=True
```

```bash
python manage.py migrate
python manage.py runserver
```

A API fica em http://localhost:8000/api/.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `GEOAPIFY_KEY` | Chave da API da Geoapify |
| `DEBUG` | `True` no desenvolvimento; `False` (o padrão) em produção |
| `SECRET_KEY` | Chave secreta do Django em produção |
| `DATABASE_URL` | URL do PostgreSQL em produção; sem ela, usa o `db.sqlite3` |
