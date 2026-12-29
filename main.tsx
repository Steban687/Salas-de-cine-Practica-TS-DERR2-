import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CinemaRoom } from './logic.tsx';
import type { SalaConfig } from './logic.tsx';
import './styles.css';

const demoSala: SalaConfig = {
  id: 'sala-demo',
  nombre: 'Sala demo',
  filas: ['A', 'B', 'C', 'D', 'E', 'F'],
  columnas: 10,
  pasillos: [2, 8],
  ocupados: ['A3', 'B5', 'C4', 'C5', 'D6', 'E7'],
};

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz de React.');
}

createRoot(rootElement).render(
  <StrictMode>
    <main className="app">
      <p className="app__eyebrow">Cine · selección de asientos</p>
      <h1>Mapa de butacas</h1>
      <p className="app__intro">
        Haz clic en una butaca disponible para seleccionarla.
      </p>
      <CinemaRoom sala={demoSala} />
    </main>
  </StrictMode>,
);
