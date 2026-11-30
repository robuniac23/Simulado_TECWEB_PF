import { Link, NavLink } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-conteudo">
        <Link to="/" className="logo">Roteiros</Link>
        <nav>
          <NavLink to="/" end>Buscar</NavLink>
          <NavLink to="/roteiros">Meus roteiros</NavLink>
        </nav>
      </div>
    </header>
  )
}