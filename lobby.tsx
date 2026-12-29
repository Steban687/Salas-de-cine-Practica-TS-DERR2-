import { Fragment, StrictMode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createSeats, getOccupancy, toggleSeat } from './logic.ts';
import type { Hall, Seat } from './logic.ts';
import './seat-colors.css';

const halls: Hall[] = [
  { id: 'sala-1', name: 'Sala 1 · Gran IMAX', rows: 11, cols: 20, occupiedCount: 102, seatHeight: 'h-3.5' },
  { id: 'sala-2', name: 'Sala 2 · Anfiteatro', rows: 10, cols: 14, occupiedCount: 58, seatHeight: 'h-3' },
  { id: 'sala-3', name: 'Sala 3 · Boutique', rows: 6, cols: 8, occupiedCount: 17, seatHeight: 'h-4' },
  { id: 'sala-4', name: 'Sala 4 · Panorámica', rows: 6, cols: 16, occupiedCount: 24, seatHeight: 'h-3.5' },
  { id: 'sala-5', name: 'Sala 5 · Micro VIP', rows: 4, cols: 6, occupiedCount: 9, seatHeight: 'h-5' },
];

// Columnas después de las cuales va un pasillo
const aisles: Record<string, number[]> = {
  'sala-1': [4, 16],
  'sala-2': [3, 11],
  'sala-3': [2, 6],
  'sala-4': [4, 12],
  'sala-5': [3],
};

interface HallState {
  hall: Hall;
  seats: Seat[];
}

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`No se encontró el elemento ${selector}`);
  }
  return element;
}

const elements = {
  root: requireElement<HTMLElement>('#react-root'),
  maps: halls.map(hall => requireElement<HTMLElement>(`[data-seat-container="${hall.id}"]`)),
  cards: halls.map(hall => requireElement<HTMLElement>(`#hall-card-${hall.id}`)),
  available: halls.map(hall => requireElement<HTMLElement>(`[data-hall-available="${hall.id}"]`)),
  ratios: halls.map(hall => requireElement<HTMLElement>(`[data-hall-ratio="${hall.id}"]`)),
  bars: halls.map(hall => requireElement<HTMLElement>(`[data-hall-bar="${hall.id}"]`)),
  globalAvailable: requireElement<HTMLElement>('#global-available'),
  globalOccupied: requireElement<HTMLElement>('#global-occupied'),
  globalPercent: requireElement<HTMLElement>('#global-percent'),
  inspector: requireElement<HTMLElement>('#seat-inspector-text'),
  simulate: requireElement<HTMLButtonElement>('#btn-simulate-entry'),
  reset: requireElement<HTMLButtonElement>('#btn-reset-all'),
  tabs: Array.from(document.querySelectorAll<HTMLButtonElement>('#hall-filter-tabs [role="tab"]')),
};

function initialState(): HallState[] {
  return halls.map(hall => ({ hall, seats: createSeats(hall) }));
}

function describeSeat(hall: Hall, seat: Seat): string {
  return `${hall.name} · Fila ${seat.row}, Butaca ${seat.col} — Estado: ${
    seat.status === 'occupied' ? 'Ocupado' : 'Disponible'
  }`;
}

function Lobby() {
  const [hallStates, setHallStates] = useState(initialState);
  const [filter, setFilter] = useState('all');
  const [inspector, setInspector] = useState(
    'Pasa el cursor o haz clic sobre cualquier butaca para inspeccionar o actualizar su disponibilidad.'
  );

  useEffect(() => {
    let total = 0;
    let occupied = 0;

    hallStates.forEach(({ seats }, index) => {
      const count = getOccupancy(seats);
      total += count.total;
      occupied += count.occupied;
      elements.available[index].textContent = String(count.available);
      elements.ratios[index].textContent = `${count.occupied} / ${count.total}`;
      elements.bars[index].style.width = `${Math.round((count.available / count.total) * 100)}%`;
    });

    elements.globalAvailable.textContent = String(total - occupied);
    elements.globalOccupied.textContent = String(occupied);
    elements.globalPercent.textContent = `${Math.round((occupied / total) * 100)}%`;
  }, [hallStates]);

  useEffect(() => {
    elements.inspector.textContent = inspector;
  }, [inspector]);

  useEffect(() => {
    elements.tabs.forEach(tab => {
      const active = tab.dataset.filterHall === filter;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.classList.toggle('bg-light-primary', active);
      tab.classList.toggle('text-light-on-primary', active);
      tab.classList.toggle('text-light-on-surface-variant', !active);
    });
    elements.cards.forEach((card, index) => {
      const visible = filter === 'all' || halls[index].id === filter;
      card.classList.toggle('hidden', !visible);
      card.classList.toggle('ring-2', visible && filter !== 'all');
      card.classList.toggle('ring-light-primary', visible && filter !== 'all');
    });
  }, [filter]);

  useEffect(() => {
    const listeners = elements.tabs.map(tab => {
      const onClick = () => {
        const target = tab.dataset.filterHall;
        if (!target) throw new Error('La pestaña no tiene una sala asignada');
        setFilter(target);
      };
      tab.addEventListener('click', onClick);
      return () => tab.removeEventListener('click', onClick);
    });
    return () => listeners.forEach(remove => remove());
  }, []);

  useEffect(() => {
    const simulate = () => {
      const availableHalls = hallStates.filter(({ seats }) =>
        seats.some(seat => seat.status === 'available')
      );
      if (availableHalls.length === 0) {
        setInspector('No hay butacas disponibles.');
        return;
      }

      const selected = availableHalls[Math.floor(Math.random() * availableHalls.length)];
      const freeSeats = selected.seats.filter(seat => seat.status === 'available').slice(0, 3);
      const selectedIds = freeSeats.map(seat => seat.id);
      const updatedSeats = selected.seats.map(seat =>
        selectedIds.includes(seat.id) ? { ...seat, status: 'occupied' as const } : seat
      );
      setHallStates(current => current.map(entry =>
        entry.hall.id === selected.hall.id ? { ...entry, seats: updatedSeats } : entry
      ));
      setInspector(describeSeat(selected.hall, { ...freeSeats[0], status: 'occupied' }));
    };
    const reset = () => setHallStates(initialState());
    elements.simulate.addEventListener('click', simulate);
    elements.reset.addEventListener('click', reset);
    return () => {
      elements.simulate.removeEventListener('click', simulate);
      elements.reset.removeEventListener('click', reset);
    };
  }, [hallStates]);

  const renderSeat = (hall: Hall, seat: Seat) => (
    <button
      type="button"
      data-seat-id={seat.id}
      data-hall-id={hall.id}
      data-row={seat.row}
      data-col={seat.col}
      data-seat-state={seat.status}
      aria-label={`${hall.name} Fila ${seat.row} Asiento ${seat.col} ${seat.status === 'occupied' ? 'Ocupado' : 'Disponible'}`}
      aria-pressed={seat.status === 'occupied'}
      className={`flex-1 min-w-[1rem] max-w-[1.75rem] aspect-square p-0 rounded-t-[0.5rem] rounded-b-[2px] text-[8px] font-medium leading-none transition hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${seat.status === 'occupied' ? 'seat--occupied text-white' : 'seat--available text-slate-950'}`}
      onMouseEnter={() => setInspector(describeSeat(hall, seat))}
      onClick={() => {
        const nextStatus = seat.status === 'occupied' ? 'available' : 'occupied';
        setHallStates(current => current.map(entry =>
          entry.hall.id === hall.id ? { ...entry, seats: toggleSeat(entry.seats, seat.id) } : entry
        ));
        setInspector(describeSeat(hall, { ...seat, status: nextStatus }));
      }}
    >
      {seat.col}
    </button>
  );

  return hallStates.map(({ hall, seats }, index) =>
    createPortal(
      Array.from({ length: hall.rows }, (_, rowIndex) => {
        const rowSeats = seats.slice(rowIndex * hall.cols, (rowIndex + 1) * hall.cols);
        const row = rowSeats[0].row;

        return (
          <div key={row} className="flex items-center justify-[safe_center] gap-0.5">
            <span className="w-3 shrink-0 text-[10px] font-mono text-slate-400" aria-hidden="true">{row}</span>
            {rowSeats.map(seat => (
              <Fragment key={seat.id}>
                {renderSeat(hall, seat)}
                {aisles[hall.id].includes(seat.col) && <span className="w-2 shrink-0" aria-hidden="true" />}
              </Fragment>
            ))}
          </div>
        );
      }),
      elements.maps[index],
      hall.id
    )
  );
}

createRoot(elements.root).render(
  <StrictMode>
    <Lobby />
  </StrictMode>
);
