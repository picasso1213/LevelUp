import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import RutaPrivada from './RutaPrivada.jsx'

function montar(props) {
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/" element={<p>Inicio</p>} />
        <Route path="/login" element={<p>Pantalla login</p>} />
        <Route element={<RutaPrivada {...props} rolesPermitidos={['ADMIN']} />}>
          <Route path="/admin" element={<p>Panel admin</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('<RutaPrivada /> con roles', () => {
  it('sin sesión redirige a login', () => {
    montar({ autenticado: false })
    expect(screen.getByText('Pantalla login')).toBeInTheDocument()
  })

  it('un CLIENTE no entra a una ruta de ADMIN y ve el aviso de "sin permiso"', () => {
    montar({ autenticado: true, rol: 'CLIENTE' })
    expect(screen.getByRole('alert')).toHaveTextContent('No tienes permiso para ver esta página.')
    expect(screen.queryByText('Panel admin')).not.toBeInTheDocument()
  })

  it('un ADMIN entra al panel', () => {
    montar({ autenticado: true, rol: 'ADMIN' })
    expect(screen.getByText('Panel admin')).toBeInTheDocument()
  })
})