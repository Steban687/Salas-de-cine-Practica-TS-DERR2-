/// <reference types="vite/client" />

export type SeatStatus = 'occupied' | 'available';

export interface Hall {
  id: string;
  name: string;
  rows: number;
  cols: number;
  occupiedCount: number;
  seatHeight: string;
}

export interface Seat {
  id: string;
  row: string;
  col: number;
  status: SeatStatus;
}

export interface Pelicula {
  id: string;
  titulo: string;
  duracion: number;
  genero: string;
  rated: string;
}

export interface Horario {
  id: string;
  id_sala: string;
  id_pelicula: string;
  hora: string;
}

const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function createSeats(hall: Hall): Seat[] {
  if (!Number.isInteger(hall.rows) || hall.rows < 1 || hall.rows > ROW_LETTERS.length) {
    throw new RangeError(`Número de filas inválido para la sala ${hall.id}`);
  }

  if (!Number.isInteger(hall.cols) || hall.cols < 1) {
    throw new RangeError(`Número de columnas inválido para la sala ${hall.id}`);
  }

  const total = hall.rows * hall.cols;
  if (!Number.isInteger(hall.occupiedCount) || hall.occupiedCount < 0 || hall.occupiedCount > total) {
    throw new RangeError(`Cantidad de butacas ocupadas inválida para la sala ${hall.id}`);
  }

  const seats: Seat[] = [];

  for (let rowIndex = 0; rowIndex < hall.rows; rowIndex++) {
    for (let colIndex = 0; colIndex < hall.cols; colIndex++) {
      seats.push({
        id: `${hall.id}-${ROW_LETTERS[rowIndex]}${colIndex + 1}`,
        row: ROW_LETTERS[rowIndex],
        col: colIndex + 1,
        status: 'available',
      });
    }
  }

  const centerRanked = seats
    .map((seat, index) => {
      const rowIndex = Math.floor(index / hall.cols);
      const colIndex = index % hall.cols;
      const centerBias =
        Math.abs(colIndex - (hall.cols - 1) / 2) +
        Math.abs(rowIndex - (hall.rows - 1) / 2) * 1.4;

      return {
        seat,
        score: centerBias + ((index * 7) % 5) * 0.35,
      };
    })
    .sort((a, b) => a.score - b.score);

  for (const { seat } of centerRanked.slice(0, hall.occupiedCount)) {
    seat.status = 'occupied';
  }

  return seats;
}

export function toggleSeat(seats: Seat[], seatId: string): Seat[] {
  if (!seats.some(seat => seat.id === seatId)) {
    throw new Error(`No existe la butaca ${seatId}`);
  }

  return seats.map(seat =>
    seat.id === seatId
      ? {
          ...seat,
          status: seat.status === 'occupied' ? 'available' : 'occupied',
        }
      : seat
  );
}

export function getOccupancy(seats: Seat[]) {
  const occupied = seats.filter(seat => seat.status === 'occupied').length;
  const total = seats.length;

  return {
    total,
    occupied,
    available: total - occupied,
    occupiedPercent: total === 0 ? 0 : Math.round((occupied / total) * 100),
  };
}

