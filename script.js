const monthYearLabel = document.getElementById('monthYear');
const daysGrid = document.getElementById('daysGrid');
const prevMonthButton = document.getElementById('prevMonth');
const nextMonthButton = document.getElementById('nextMonth');
const selectedDateTitle = document.getElementById('selectedDateTitle');
const noteInput = document.getElementById('noteInput');
const saveNoteButton = document.getElementById('saveNoteButton');
const noteList = document.getElementById('noteList');
const emptyState = document.getElementById('emptyState');

const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

let today = new Date();
let currentDate = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = new Date(today);

const storageKey = 'calendario-notas';

function loadNotes() {
  const raw = localStorage.getItem(storageKey);
  return raw ? JSON.parse(raw) : {};
}

function saveNotes(notes) {
  localStorage.setItem(storageKey, JSON.stringify(notes));
}

function formatSelectedDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  return `${day} de ${month} de ${year}`;
}

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  monthYearLabel.textContent = `${monthNames[month]} ${year}`;

  daysGrid.innerHTML = '';
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const totalDays = lastDay.getDate();

  const prevLastDay = new Date(year, month, 0).getDate();
  for (let i = 0; i < startWeekday; i++) {
    const padCell = document.createElement('div');
    padCell.className = 'day-cell inactive';
    padCell.innerHTML = `<span class="day-number">${prevLastDay - startWeekday + i + 1}</span>`;
    daysGrid.appendChild(padCell);
  }

  for (let day = 1; day <= totalDays; day++) {
    const date = new Date(year, month, day);
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'day-cell active';
    if (date.toDateString() === selectedDate.toDateString()) {
      cell.classList.add('selected');
    }
    if (date.toDateString() === today.toDateString()) {
      cell.classList.add('today');
    }
    cell.innerHTML = `
      <div class="day-number">${day}</div>
      <div class="day-name">${date.toLocaleDateString('es-ES', { weekday: 'long' })}</div>
    `;
    cell.addEventListener('click', () => {
      selectedDate = date;
      renderCalendar();
      renderNotes();
    });
    daysGrid.appendChild(cell);
  }

  const totalCells = startWeekday + totalDays;
  const extraCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= extraCells; i++) {
    const padCell = document.createElement('div');
    padCell.className = 'day-cell inactive';
    padCell.innerHTML = `<span class="day-number">${i}</span>`;
    daysGrid.appendChild(padCell);
  }
}

function renderNotes() {
  const notes = loadNotes();
  const key = selectedDate.toISOString().slice(0, 10);
  const dayNotes = notes[key] || [];

  selectedDateTitle.textContent = `Notas para ${formatSelectedDate(selectedDate)}`;
  noteList.innerHTML = '';

  if (dayNotes.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  dayNotes.forEach((note, index) => {
    const item = document.createElement('li');
    item.className = 'note-card';
    item.innerHTML = `
      <div class="note-card-header">
        <p>${note.text}</p>
        <button type="button" class="delete-note" data-index="${index}" aria-label="Borrar nota">✕</button>
      </div>
      <div class="timestamp">Guardada: ${note.time}</div>
    `;

    const deleteButton = item.querySelector('.delete-note');
    deleteButton.addEventListener('click', () => {
      deleteNote(index);
    });

    noteList.appendChild(item);
  });
}

function deleteNote(index) {
  const notes = loadNotes();
  const key = selectedDate.toISOString().slice(0, 10);
  const dayNotes = notes[key] || [];
  dayNotes.splice(index, 1);

  if (dayNotes.length === 0) {
    delete notes[key];
  } else {
    notes[key] = dayNotes;
  }

  saveNotes(notes);
  renderNotes();
}

function addNote() {
  const text = noteInput.value.trim();
  if (text === '') return;

  const notes = loadNotes();
  const key = selectedDate.toISOString().slice(0, 10);
  const time = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  if (!notes[key]) {
    notes[key] = [];
  }

  notes[key].push({ text, time });
  saveNotes(notes);
  noteInput.value = '';
  renderNotes();
}

prevMonthButton.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});

nextMonthButton.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});

saveNoteButton.addEventListener('click', addNote);
noteInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && event.ctrlKey) {
    addNote();
  }
});

renderCalendar();
renderNotes();
