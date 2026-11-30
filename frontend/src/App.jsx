import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Rodape from './components/Rodape.jsx'
import Busca from './pages/Busca.jsx'
import DetalheLocal from './pages/DetalheLocal.jsx'
import MeusRoteiros from './pages/MeusRoteiros.jsx'
import DetalheRoteiro from './pages/DetalheRoteiro.jsx'
import FormRoteiro from './pages/FormRoteiro.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <main className="conteudo">
        <Routes>
          <Route path="/" element={<Busca />} />
          <Route path="/locais/:placeId" element={<DetalheLocal />} />
          <Route path="/roteiros" element={<MeusRoteiros />} />
          <Route path="/roteiros/novo" element={<FormRoteiro />} />
          <Route path="/roteiros/:id" element={<DetalheRoteiro />} />
          <Route path="/roteiros/:id/editar" element={<FormRoteiro />} />
        </Routes>
      </main>
      <Rodape />
    </>
  )
}