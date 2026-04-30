const TOTAL_POKEMON = 1025;

const TYPE_COLORS = {
  normal:'#9ca3af', fire:'#f97316', water:'#3b82f6', electric:'#eab308',
  grass:'#22c55e', ice:'#67e8f9', fighting:'#ef4444', poison:'#a855f7',
  ground:'#d97706', flying:'#818cf8', psychic:'#ec4899', bug:'#84cc16',
  rock:'#78716c', ghost:'#6366f1', dragon:'#7c3aed', dark:'#374151',
  steel:'#6b7280', fairy:'#f9a8d4',
};

const STAT_LABELS = {
  hp:'HP', attack:'攻撃', defense:'防御',
  'special-attack':'特攻', 'special-defense':'特防', speed:'素早さ',
};

const btn     = document.getElementById('summonBtn');
const card    = document.getElementById('card');
const loading = document.getElementById('loading');

btn.addEventListener('click', summon);

async function summon() {
  btn.disabled = true;
  card.hidden  = true;
  loading.hidden = false;

  const id = Math.ceil(Math.random() * TOTAL_POKEMON);

  try {
    const res  = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await res.json();
    render(data);
  } catch {
    alert('通信エラーが発生しました。もう一度お試しください。');
  } finally {
    loading.hidden = true;
    btn.disabled   = false;
  }
}

function render(p) {
  const types     = p.types.map(t => t.type.name);
  const mainColor = TYPE_COLORS[types[0]] ?? '#6b7280';

  // header
  document.getElementById('pokemonId').textContent   = `#${String(p.id).padStart(3,'0')}`;
  document.getElementById('pokemonName').textContent = p.name;
  document.getElementById('cardHeader').style.setProperty('--type-color', mainColor);

  const typesEl = document.getElementById('types');
  typesEl.innerHTML = types
    .map(t => `<span class="type-badge">${t}</span>`)
    .join('');

  // sprite (official artwork → fallback to front_default)
  const spriteUrl =
    p.sprites?.other?.['official-artwork']?.front_default ||
    p.sprites?.front_default;
  const img = document.getElementById('sprite');
  img.src = spriteUrl;
  img.alt = p.name;

  // stats
  const statsEl = document.getElementById('stats');
  statsEl.innerHTML = p.stats.map(s => {
    const key   = s.stat.name;
    const val   = s.base_stat;
    const pct   = Math.min(100, Math.round(val / 255 * 100));
    const label = STAT_LABELS[key] ?? key;
    return `
      <div class="stat-row">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="stat-label">${label}</span>
          <span class="stat-val">${val}</span>
        </div>
        <div class="stat-bar-wrap">
          <div class="stat-bar" style="width:${pct}%;--type-color:${mainColor}"></div>
        </div>
      </div>`;
  }).join('');

  // cry
  const cry = p.cries?.latest;
  if (cry) {
    const audio = new Audio(cry);
    audio.volume = 0.5;
    audio.play().catch(() => {});
  }

  // show card with animation
  card.hidden = false;
  void card.offsetWidth; // force reflow for animation replay
  card.style.animation = 'none';
  requestAnimationFrame(() => { card.style.animation = ''; });
}
