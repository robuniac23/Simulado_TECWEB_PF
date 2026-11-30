import axios from 'axios'
import { useState, useEffect } from 'react'


const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
})

/* ---------- Funcionalidade 1 ---------- */

export async function buscarLocais(cidade, categoria) {
  const params = { cidade }
  if (categoria) params.categoria = categoria
  const resposta = await api.get('/api/locais/', { params })
  return resposta.data
}

export async function detalharLocal(placeId) {
  const resposta = await api.get(`/api/locais/${encodeURIComponent(placeId)}/`)
  return resposta.data
}

export async function listarCategorias() {
  const resposta = await api.get('/api/categorias/')
  return resposta.data
}

/* ---------- Funcionalidade 2 ---------- */

export async function listarRoteiros() {
  const resposta = await api.get('/api/roteiros/')
  return resposta.data
}

export async function criarRoteiro(dados) {
  const resposta = await api.post('/api/roteiros/', dados)
  return resposta.data
}

export async function obterRoteiro(id) {
  const resposta = await api.get(`/api/roteiros/${id}/`)
  return resposta.data
}

export async function editarRoteiro(id, dados) {
  const resposta = await api.patch(`/api/roteiros/${id}/`, dados)
  return resposta.data
}

export async function excluirRoteiro(id) {
  await api.delete(`/api/roteiros/${id}/`)
}

export async function adicionarLocal(roteiroId, local) {
  const resposta = await api.post(`/api/roteiros/${roteiroId}/locais/`, {
    place_id: local.place_id,
    nome: local.nome,
    categoria: local.categoria,
    endereco: local.endereco,
    lat: local.lat,
    lon: local.lon,
  })
  return resposta.data
}

export async function editarLocal(roteiroId, localId, dados) {
  const resposta = await api.patch(`/api/roteiros/${roteiroId}/locais/${localId}/`, dados)
  return resposta.data
}

export async function removerLocal(roteiroId, localId) {
  await api.delete(`/api/roteiros/${roteiroId}/locais/${localId}/`)
}

/* ---------- Erros ---------- */

export function mensagemErro(erro) {
  if (!erro.response) {
    return 'Não foi possível conectar ao servidor. O back está rodando?'
  }
  const dados = erro.response.data
  if (dados && typeof dados === 'object') {
    if (dados.erro) return dados.erro
    if (dados.detail) return dados.detail
    const primeiro = Object.values(dados)[0]
    if (Array.isArray(primeiro)) return primeiro[0]
    if (typeof primeiro === 'string') return primeiro
  }
  return `Erro ${erro.response.status} no servidor.`
}