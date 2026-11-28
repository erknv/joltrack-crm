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

const DOCUMENTS = ['Паспорт', 'Диплом / справка', 'Фото', 'CV'];

function loadCandidates() {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    // кандидаты, сохранённые до появления чек-листа, не имеют поля docs
    return list.map((c) => ({ docs: [], ...c }));
  } catch (e) {
    return [];
  }
}

function saveCandidates(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

let candidates = loadCandidates();
const filters = { query: '', program: 'all' };

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showNotice(message) {
  const notice = document.getElementById('notice');
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => { notice.hidden = true; }, 3000);
}

function addCandidate(data) {
  candidates.push({
    id: Date.now(),
    name: data.name.trim(),
    phone: data.phone.trim(),
    program: data.program,
    level: data.level,
    stage: 'application',
    docs: [],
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
  if (STAGES[next].id === 'training' && candidate.docs.length < DOCUMENTS.length) {
    showNotice('Нельзя перевести на обучение: собраны не все документы.');
    return;
  }
  candidate.stage = STAGES[next].id;
  saveCandidates(candidates);
  render();
}

function toggleDocument(id, doc) {
  const candidate = candidates.find((c) => c.id === id);
  if (!candidate) return;
  candidate.docs = candidate.docs.includes(doc)
    ? candidate.docs.filter((d) => d !== doc)
    : [...candidate.docs, doc];
  saveCandidates(candidates);
  render();
}

function deleteCandidate(id) {
  candidates = candidates.filter((c) => c.id !== id);
  saveCandidates(candidates);
  render();
}

function matchesFilters(candidate) {
  const query = filters.query.toLowerCase();
  const byQuery = !query
    || candidate.name.toLowerCase().includes(query)
    || candidate.phone.includes(query);
  const byProgram = filters.program === 'all' || candidate.program === filters.program;
  return byQuery && byProgram;
}

function renderCard(candidate) {
  const docsHtml = DOCUMENTS.map((doc) => `
      <li><label><input type="checkbox" data-doc="${doc}" ${candidate.docs.includes(doc) ? 'checked' : ''}> ${doc}</label></li>`).join('');
  return `
    <article class="card" data-id="${candidate.id}">
      <div class="card-name">${escapeHtml(candidate.name)}</div>
      <div class="card-meta">${PROGRAMS[candidate.program]} · ${candidate.level}${candidate.phone ? ' · ' + escapeHtml(candidate.phone) : ''}</div>
      <ul class="docs">${docsHtml}</ul>
      <div class="card-actions">
        <button data-action="back" title="Предыдущий этап">←</button>
        <button data-action="next" title="Следующий этап">→</button>
        <button data-action="delete" class="btn-delete" title="Удалить">✕</button>
      </div>
    </article>`;
}

function renderStats(visible) {
  const stats = document.getElementById('stats');
  const departed = visible.filter((c) => c.stage === 'departed').length;
  stats.innerHTML = `
    <span class="stat">Всего: ${visible.length}</span>
    <span class="stat">В работе: ${visible.length - departed}</span>
    <span class="stat">Улетели: ${departed}</span>`;
}

function render() {
  const board = document.getElementById('board');
  const visible = candidates.filter(matchesFilters);
  board.innerHTML = STAGES.map((stage) => {
    const items = visible.filter((c) => c.stage === stage.id);
    return `
      <div class="column">
        <h3>${stage.title} (${items.length})</h3>
        ${items.map(renderCard).join('')}
      </div>`;
  }).join('');
  renderStats(visible);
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
  if (button.dataset.action === 'delete') deleteCandidate(id);
});

document.getElementById('board').addEventListener('change', (event) => {
  if (!event.target.dataset.doc) return;
  const id = Number(event.target.closest('.card').dataset.id);
  toggleDocument(id, event.target.dataset.doc);
});

document.getElementById('search').addEventListener('input', (event) => {
  filters.query = event.target.value;
  render();
});

document.getElementById('filter-program').addEventListener('change', (event) => {
  filters.program = event.target.value;
  render();
});

render();
