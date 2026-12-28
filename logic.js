export function toggleSeat(seats, seatId) {
    return seats.map(seat => seat.id === seatId
        ? {
            ...seat,
            status: seat.status === 'occupied' ? 'available' : 'occupied',
        }
        : seat);
}
export function getOccupancy(seats) {
    const occupied = seats.filter(seat => seat.status === 'occupied').length;
    return {
        total: seats.length,
        occupied,
        available: seats.length - occupied,
    };
}
console.log('Logic module loaded');
