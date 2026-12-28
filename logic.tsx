import { useState } from 'react';
import { createSeats, getOccupancy, toggleSeat } from './logic';
import type { Hall, Seat } from './logic';

export function HallSeats({ hall }: { hall: Hall }) {
  const [seats, setSeats] = useState<Seat[]>(() => createSeats(hall));
  const occupancy = getOccupancy(seats);

  return (
    <section>
      <p>Ocupadas: {occupancy.occupied} · Disponibles: {occupancy.available} · {occupancy.occupiedPercent}%</p>
      <div>
        {seats.map(seat => (
          <button
            key={seat.id}
            type="button"
            aria-label={`Fila ${seat.row}, butaca ${seat.col}, ${seat.status}`}
            onClick={() => setSeats(current => toggleSeat(current, seat.id))}
          >
            {seat.row}{seat.col} — {seat.status}
          </button>
        ))}
      </div>
    </section>
  );
}