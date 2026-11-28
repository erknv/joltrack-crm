// JolTrack — CRM агентства трудоустройства за рубежом
const STORAGE_KEY = 'joltrack.candidates';

const STAGES = [
  { id: 'application', title: 'Заявка' },
  { id: 'documents', title: 'Документы' },
  { id: 'training', title: 'Обучение' },
  { id: 'interview', title: 'Собеседование' },
  { id: 'visa', title: 'Виза' },
  { id: 'departed', title: 'Вылет' },
];

const PROGRAMS = {
  ausbildung: 'Ausbildung',
  aupair: 'Au-pair',
  ferienjob: 'Ferienjob',
  work: 'Работа (специалист)',
};

function loadCandidates() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCandidates(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

let candidates = loadCandidates();

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function addCandidate(data) {
  candidates.push({
    id: Date.now(),
    name: data.name.trim(),
    phone: data.phone.trim(),
    program: data.program,
    level: data.level,
    stage: 'application',
    createdAt: new Date().toISOString().slice(0, 10),
  });
  saveCandidates(candidates);
  render();
}

function moveCandidate(id, step) {
  const candidate = candidates.find((c) => c.id === id);
  if (!candidate) return;
  const index = STAGES.findIndex((s) => s.id === candidate.stage);
  const next = index + step;
  if (next < 0 || next >= STAGES.length) return;
  candidate.stage = STAGES[next].id;
  saveCandidates(candidates);
  render();
}

function renderCard(candidate) {
  return `
    <article class="card" data-id="${candidate.id}">
      <div class="card-name">${escapeHtml(candidate.name)}</div>
      <div class="card-meta">${PROGRAMS[candidate.program]} · ${candidate.level}${candidate.phone ? ' · ' + escapeHtml(candidate.phone) : ''}</div>
      <div class="card-actions">
        <button data-action="back" title="Предыдущий этап">←</button>
        <button data-action="next" title="Следующий этап">→</button>
      </div>
    </article>`;
}

function render() {
  const board = document.getElementById('board');
  board.innerHTML = STAGES.map((stage) => {
    const items = candidates.filter((c) => c.stage === stage.id);
    return `
      <div class="column">
        <h3>${stage.title} (${items.length})</h3>
        ${items.map(renderCard).join('')}
      </div>`;
  }).join('');
}

document.getElementById('candidate-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('c-name').value;
  if (!name.trim()) return;
  addCandidate({
    name,
    phone: document.getElementById('c-phone').value,
    program: document.getElementById('c-program').value,
    level: document.getElementById('c-level').value,
  });
  event.target.reset();
});

document.getElementById('board').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.closest('.card').dataset.id);
  if (button.dataset.action === 'next') moveCandidate(id, 1);
  if (button.dataset.action === 'back') moveCandidate(id, -1);
});

render();
