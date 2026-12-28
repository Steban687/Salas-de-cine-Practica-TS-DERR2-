(function () {
      const Halls = [
        { id: 'sala-1', name: 'Sala 1 · Gran IMAX', rows: 11, cols: 20, occupiedCount: 102, seatHeight: 'h-3.5' },
        { id: 'sala-2', name: 'Sala 2 · Anfiteatro', rows: 10, cols: 14, occupiedCount: 58, seatHeight: 'h-3' },
        { id: 'sala-3', name: 'Sala 3 · Boutique', rows: 6, cols: 8, occupiedCount: 17, seatHeight: 'h-4' },
        { id: 'sala-4', name: 'Sala 4 · Panorámica', rows: 6, cols: 16, occupiedCount: 24, seatHeight: 'h-3.5' },
        { id: 'sala-5', name: 'Sala 5 · Micro VIP', rows: 4, cols: 6, occupiedCount: 9, seatHeight: 'h-5' }
      ];

      const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const state = {};

      function buildInitialState() {
        Halls.forEach(function (hall) {
          const total = hall.rows * hall.cols;
          const seats = [];
          // Deterministic initial pattern concentrated toward center rows
          for (let r = 0; r < hall.rows; r++) {
            for (let c = 0; c < hall.cols; c++) {
              const idx = r * hall.cols + c;
              const centerBias = Math.abs(c - (hall.cols - 1) / 2) + Math.abs(r - (hall.rows - 1) / 2) * 1.4;
              seats.push({
                id: hall.id + '-' + ROW_LETTERS[r] + (c + 1),
                row: ROW_LETTERS[r],
                col: c + 1,
                occupied: false,
                score: centerBias + ((idx * 7) % 5) * 0.35
              });
            }
          }
          const sorted = seats.slice().sort(function (a, b) { return a.score - b.score; });
          for (let i = 0; i < hall.occupiedCount && i < sorted.length; i++) {
            sorted[i].occupied = true;
          }
          state[hall.id] = { meta: hall, seats: seats };
        });
      }

      function renderHallSeats(hallId) {
        const container = document.querySelector('[data-seat-container="' + hallId + '"]');
        if (!container) return;
        const entry = state[hallId];
        container.innerHTML = '';

        entry.seats.forEach(function (seat) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('data-seat-id', seat.id);
          btn.setAttribute('data-hall-id', hallId);
          btn.setAttribute('data-row', seat.row);
          btn.setAttribute('data-col', String(seat.col));
          btn.setAttribute('data-seat-state', seat.occupied ? 'occupied' : 'available');
          btn.setAttribute(
            'aria-label',
            entry.meta.name + ' Fila ' + seat.row + ' Asiento ' + seat.col + (seat.occupied ? ' Ocupado' : ' Disponible')
          );

          btn.className =
            'w-full ' +
            entry.meta.seatHeight +
            ' rounded-xs transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-surface ' +
            (seat.occupied
              ? 'bg-light-primary hover:bg-light-primary-container'
              : 'bg-light-tertiary hover:bg-light-on-tertiary-container');

          btn.addEventListener('click', function () {
            seat.occupied = !seat.occupied;
            renderHallSeats(hallId);
            updateCounters();
            updateInspector(entry.meta.name, seat);
          });

          btn.addEventListener('mouseenter', function () {
            updateInspector(entry.meta.name, seat);
          });

          container.appendChild(btn);
        });
      }

      function updateInspector(hallName, seat) {
        const el = document.getElementById('seat-inspector-text');
        if (!el) return;
        el.textContent =
          hallName +
          ' · Fila ' +
          seat.row +
          ', Butaca ' +
          seat.col +
          ' — Estado: ' +
          (seat.occupied ? 'Ocupado' : 'Disponible');
      }

      function updateCounters() {
        let totalCapacity = 0;
        let totalOccupied = 0;

        Halls.forEach(function (Hall) {
          const seats = state[Hall.id].seats;
          const cap = seats.length;
          const occ = seats.filter(function (s) { return s.occupied; }).length;
          const avail = cap - occ;
          const availPct = Math.round((avail / cap) * 100);

          totalCapacity += cap;
          totalOccupied += occ;

          const availEl = document.querySelector('[data-hall-available="' + Hall.id + '"]');
          const ratioEl = document.querySelector('[data-hall-ratio="' + Hall.id + '"]');
          const barEl = document.querySelector('[data-hall-bar="' + Hall.id + '"]');

          if (availEl) availEl.textContent = String(avail);
          if (ratioEl) ratioEl.textContent = occ + ' / ' + cap;
          if (barEl) barEl.style.width = availPct + '%';
        });

        const totalAvail = totalCapacity - totalOccupied;
        const occPct = Math.round((totalOccupied / totalCapacity) * 100);

        const gAvail = document.getElementById('global-available');
        const gOcc = document.getElementById('global-occupied');
        const gPct = document.getElementById('global-percent');

        if (gAvail) gAvail.textContent = String(totalAvail);
        if (gOcc) gOcc.textContent = String(totalOccupied);
        if (gPct) gPct.textContent = occPct + '%';
      }

      function setupTabs() {
        const tabs = document.querySelectorAll('#hall-filter-tabs [role="tab"]');
        tabs.forEach(function (tab) {
          tab.addEventListener('click', function () {
            const target = tab.getAttribute('data-filter-hall');
            tabs.forEach(function (t) {
              const active = t === tab;
              t.setAttribute('aria-selected', active ? 'true' : 'false');
              t.setAttribute('tabindex', active ? '0' : '-1');
              if (active) {
                t.classList.add('bg-light-primary', 'text-light-on-primary');
                t.classList.remove('text-light-on-surface-variant');
              } else {
                t.classList.remove('bg-light-primary', 'text-light-on-primary');
                t.classList.add('text-light-on-surface-variant');
              }
            });

            const cards = document.querySelectorAll('[data-hall-id][id^="hall-card-"]');
            cards.forEach(function (card) {
              const hid = card.getAttribute('data-hall-id');
              if (target === 'all' || hid === target) {
                card.classList.remove('hidden');
                if (target !== 'all') {
                  card.classList.add('ring-2', 'ring-light-primary');
                } else {
                  card.classList.remove('ring-2', 'ring-light-primary');
                }
              } else {
                card.classList.add('hidden');
                card.classList.remove('ring-2', 'ring-light-primary');
              }
            });
          });
        });
      }

      function setupActions() {
        const simBtn = document.getElementById('btn-simulate-entry');
        const resetBtn = document.getElementById('btn-reset-all');

        if (simBtn) {
          simBtn.addEventListener('click', function () {
            // Simulate 3 spectators entering a random hall with available seats
            const availableHalls = Halls.filter(function (h) {
              return state[h.id].seats.some(function (s) { return !s.occupied; });
            });
            if (availableHalls.length === 0) return;
            const pick = availableHalls[Math.floor(Math.random() * availableHalls.length)];
            const freeSeats = state[pick.id].seats.filter(function (s) { return !s.occupied; });
            const batch = Math.min(3, freeSeats.length);
            for (let i = 0; i < batch; i++) {
              freeSeats[i].occupied = true;
            }
            renderHallSeats(pick.id);
            updateCounters();
            updateInspector(pick.name, freeSeats[0]);
          });
        }

        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            buildInitialState();
            Halls.forEach(function (h) { renderHallSeats(h.id); });
            updateCounters();
          });
        }
      }

      buildInitialState();
      Halls.forEach(function (h) { renderHallSeats(h.id); });
      updateCounters();
      setupTabs();
      setupActions();
    })();