import "./index.css"
import './seat-colors.css';
import { useState } from 'react';

interface Props {
  sala: SalaConfig;
}

export function CinemaRoom({ sala }: Props) {
  const [seleccionados, setSeleccionados] = useState<string[]>([]);

  const toggleAsiento = (idAsiento: string) => {
    if (sala.ocupados.includes(idAsiento)) return;
    setSeleccionados((prev) =>
      prev.includes(idAsiento) ? prev.filter((a) => a !== idAsiento) : [...prev, idAsiento]
    );
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-white flex flex-col items-center py-8 px-4">
      <h2 className="text-xl font-semibold mb-6 text-slate-200">{sala.nombre}</h2>

      {/* Pantalla dinámica */}
      <div className="w-full max-w-2xl flex flex-col items-center mb-10">
        <div className="w-4/5 h-2.5 bg-sky-200 rounded-b-full shadow-[0_12px_40px_rgba(56,189,248,0.65)]" />
        <div className="w-full h-20 bg-linear-to-b from-sky-400/15 to-transparent pointer-events-none" />
      </div>

      {/* Cuadrícula de asientos generada por sala */}
      <div className="flex flex-col gap-3">
        {sala.filas.map((fila) => (
          <div key={fila} className="flex items-center gap-2">
            <span className="w-6 text-xs text-slate-400 font-mono">{fila}</span>

            {Array.from({ length: sala.columnas }, (_, index) => {
              const numColumna = index + 1;
              const idAsiento = `${fila}${numColumna}`;
              const estaOcupado = sala.ocupados.includes(idAsiento);
              const estaSeleccionado = seleccionados.includes(idAsiento);
              const tienePasillo = sala.pasillos?.includes(numColumna);

              return (
                <React.Fragment key={idAsiento}>
                  <button
                    disabled={estaOcupado}
                    onClick={() => toggleAsiento(idAsiento)}
                    className={`w-7 h-7 rounded-t-lg text-[10px] font-medium transition ${
                      estaOcupado
                        ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        : estaSeleccionado
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.6)]'
                        : 'bg-rose-700 hover:bg-rose-600 text-white'
                    }`}
                  >
                    {numColumna}
                  </button>

                  {/* Espacio de pasillo configurable */}
                  {tienePasillo && <div className="w-6" />}
                </React.Fragment>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}










import { createSeats, getOccupancy, toggleSeat } from './logic.ts';
import type { Hall, Seat } from './logic.ts';
import React from "react";

















export interface SalaConfig {
  id: string;
  nombre: string;
  filas: string[];       // Ej: ['A', 'B', 'C', 'D']
  columnas: number;      // Ej: 10
  pasillos?: number[];   // Columnas después de las cuales va un pasillo. Ej: [2, 8]
  ocupados: string[];    // Ej: ['A3', 'B5']
}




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