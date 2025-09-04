// Veo counter PWA - salva contatori giornalieri per gusto
const flavors = ["Sour Pink Twist", "Blossom Twist", "Summer Twist", "Tropical Twist", "Polar Twist", "Violet (Purple Click)", "Ruby Twist", "Green Click", "Arctic Click"];

const grid = document.getElementById('grid');
const totalEl = document.getElementById('total');
const resetBtn = document.getElementById('resetMidnight');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

// Key stores date and counts
function todayKey() { 
  const d = new Date();
  return 'veo_counts_' + d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}

let counts = JSON.parse(localStorage.getItem(todayKey()) || 'null');
if (!counts) counts = Object.fromEntries(flavors.map(f => [f, 0]));

function save() { localStorage.setItem(todayKey(), JSON.stringify(counts)); render(); }

function render() { 
  grid.innerHTML = '';
  flavors.forEach(f => {
    const card = document.createElement('div'); card.className='card';
    const title = document.createElement('div'); title.textContent = f;
    const btn = document.createElement('button'); btn.className='btn'; btn.textContent = 'Aggiungi 1';
    btn.addEventListener('click', () => { counts[f] += 1; save(); });
    const minus = document.createElement('button'); minus.className='btn small'; minus.textContent='-1';
    minus.addEventListener('click', () => { if (counts[f]>0) { counts[f]-=1; save(); } });
    const cnt = document.createElement('div'); cnt.className='count'; cnt.id = 'c-'+f.replace(/\s+/g,'_'); cnt.textContent = counts[f];
    const row = document.createElement('div'); row.style.display='flex'; row.style.gap='8px'; row.style.marginTop='8px';
    row.appendChild(btn); row.appendChild(minus);
    card.appendChild(title); card.appendChild(cnt); card.appendChild(row);
    grid.appendChild(card);
  });
  totalEl.textContent = Object.values(counts).reduce((a,b)=>a+b,0);
}

// Midnight auto-reset: compute ms until next local midnight
function scheduleMidnightReset() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1, 0,0,5); // 5s after midnight
  const ms = next - now;
  setTimeout(() => { counts = Object.fromEntries(flavors.map(f => [f,0])); save(); scheduleMidnightReset(); }, ms);
}

resetBtn.addEventListener('click', () => {
  if (confirm('Azzero i conteggi di oggi?')) { counts = Object.fromEntries(flavors.map(f => [f,0])); save(); }
});

exportBtn.addEventListener('click', () => {
  const data = { date: new Date().toISOString().slice(0,10), counts };
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `veo_counts_${data.date}.json`; document.body.appendChild(a); a.click();
  a.remove(); URL.revokeObjectURL(url);
});

importBtn.addEventListener('click', () => importFile.click());
importFile.addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (obj.counts) {
        if (confirm('Sovrascrivere i conteggi di oggi con quelli importati?')) {
          counts = obj.counts;
          save();
        }
      } else alert('File non valido');
    } catch (err) { alert('Impossibile leggere il file'); }
  };
  reader.readAsText(f);
});

render();
scheduleMidnightReset();
