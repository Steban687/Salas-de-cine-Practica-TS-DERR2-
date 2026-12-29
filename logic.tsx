import "./index.css"
import './seat-colors.css';
import { useState } from 'react';
import { createSeats, getOccupancy, toggleSeat } from './logic.ts';
import type { Hall, Seat } from './logic.ts';

export function HallSeats({ hall }: { hall: Hall }) {
  const [seats, setSeats] = useState<Seat[]>(() => createSeats(hall));
  const occupancy = getOccupancy(seats);
  return (
    <section className="hall">
      <header className="hall__header">
        <div>
          <h2>{hall.name}</h2>
          <p>
            {occupancy.occupied} ocupadas · {occupancy.available} disponibles
          </p>
        </div>
        <strong>{occupancy.occupiedPercent}% ocupado</strong>
      </header>

      <div
        className="seat-grid"
        style={{ gridTemplateColumns: `repeat(${hall.cols}, minmax(0, 1fr))` }}
        aria-label={`Butacas de ${hall.name}`}
      >
        {seats.map(seat => (
          <button
            className={`seat ${seat.status === 'occupied' ? 'seat--occupied' : 'seat--available'}`}
            key={seat.id} 
            type="button"
            aria-label={`Fila ${seat.row}, butaca ${seat.col}, ${
              seat.status === 'occupied' ? 'ocupada' : 'disponible'
            }`}
            aria-pressed={seat.status === 'occupied'}
            onClick={() => setSeats(current => toggleSeat(current, seat.id))}
          >
            {seat.row}{seat.col}
          </button>
        ))}
      </div>

      <p className="hall__hint">Selecciona una butaca para cambiar su estado.</p>
    </section>
  );
}