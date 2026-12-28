import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HallSeats } from './logic.tsx';
import type { Hall } from './logic.ts';
import './styles.css';

const demoHall: Hall = {
  id: 'sala-demo',
  name: 'Sala demo',
  rows: 6,
  cols: 8,
  occupiedCount: 17,
  seatHeight: 'h-4',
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
        Haz clic en una butaca disponible u ocupada para cambiar su estado.
      </p>
      <HallSeats hall={demoHall} />
    </main>
  </StrictMode>,
);
