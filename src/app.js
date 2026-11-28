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

function render() {
  const board = document.getElementById('board');
  board.innerHTML = STAGES.map((stage) => {
    const items = candidates.filter((c) => c.stage === stage.id);
    return `
      <div class="column">
        <h3>${stage.title} (${items.length})</h3>
      </div>`;
  }).join('');
}

render();
