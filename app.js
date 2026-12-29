'use strict';
const STORAGE = 'petelka-project-v1';
const defaults = { stitches: 96, hatRows: 60, gaugeStitches: 22, gaugeRows: 30, patternCols: 16, patternRows: 12, maker: '', yarn: '', composition: '', length: '', weight: '', colors: ['#f5f0e2', '#344f57', '#d5836a', '#a8b9a3'] };
const $ = id => document.getElementById(id);
function example(cols, rows) {
  const cells = Array.from({length: rows}, () => Array(cols).fill(0));
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const dx = Math.abs((x % 8) - 3.5);
    if ((y === 2 || y === 9) && x % 2 === 0) cells[y][x] = 2;
    if (y >= 4 && y <= 8 && Math.abs(y - 6) + dx < 3.4) cells[y][x] = 1;
    if (y === 6 && (x % 8 === 3 || x % 8 === 4)) cells[y][x] = 2;
  }
  return cells;
}
let state = {...defaults, colors: [...defaults.colors], cells: example(defaults.patternCols, defaults.patternRows)};
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE));
  if (saved && Array.isArray(saved.cells) && Array.isArray(saved.colors) && saved.colors.length === 4 && saved.colors.every(c => /^#[0-9a-f]{6}$/i.test(c)) && Number.isInteger(saved.patternCols) && saved.patternCols >= 2 && saved.patternCols <= 32 && Number.isInteger(saved.patternRows) && saved.patternRows >= 2 && saved.patternRows <= 24 && saved.cells.length === saved.patternRows && saved.cells.every(row => Array.isArray(row) && row.length === saved.patternCols && row.every(n => Number.isInteger(n) && n >= 0 && n < 4))) state = {...state, ...saved};
} catch (error) { $('saved').textContent = 'Не удалось прочитать сохранённый проект'; }
let active = 1, drawing = false;
const fields = ['stitches','hatRows','gaugeStitches','gaugeRows','patternCols','patternRows','maker','yarn','composition','length','weight'];
function save() {
  try { localStorage.setItem(STORAGE, JSON.stringify(state)); $('saved').textContent = '● Сохраняется на этом устройстве'; }
  catch (error) { $('saved').textContent = 'Не удалось сохранить проект на устройстве'; }
}
function setFields() { fields.forEach(id => { $(id).value = state[id]; }); }
function valid(id) {
  const el = $(id);
  return el.value !== '' && el.validity.valid && Number.isFinite(Number(el.value));
}
function renderPalette() {
  const palette = $('palette'); palette.replaceChildren();
  state.colors.forEach((color, i) => {
    const swatch = document.createElement('button');
    swatch.type = 'button'; swatch.className = 'swatch' + (i === active ? ' selected' : '');
    swatch.style.background = color; swatch.setAttribute('aria-label', `Выбрать цвет ${i + 1}`); swatch.setAttribute('aria-pressed', String(i === active));
    swatch.addEventListener('click', () => { active = i; renderPalette(); });
    const picker = document.createElement('input'); picker.type = 'color'; picker.value = color; picker.setAttribute('aria-label', `Изменить цвет ${i + 1}`);
    picker.addEventListener('click', e => e.stopPropagation());
    picker.addEventListener('input', () => { state.colors[i] = picker.value; active = i; renderGrid(); renderPreview(); save(); swatch.style.background = picker.value; });
    const group = document.createElement('div'); group.className = 'color-group'; group.append(swatch, picker); palette.append(group);
  });
}
function paint(cell) {
  const y = Number(cell.dataset.y), x = Number(cell.dataset.x);
  if (state.cells[y][x] === active) return;
  state.cells[y][x] = active; cell.style.backgroundColor = state.colors[active]; renderPreview(); save();
}
function renderGrid() {
  const grid = $('grid'); grid.replaceChildren();
  grid.style.gridTemplateColumns = `repeat(${state.patternCols}, 22px)`;
  for (let y = 0; y < state.patternRows; y++) for (let x = 0; x < state.patternCols; x++) {
    const cell = document.createElement('button'); cell.type = 'button'; cell.className = 'cell'; cell.dataset.x = x; cell.dataset.y = y;
    cell.style.backgroundColor = state.colors[state.cells[y][x]]; cell.setAttribute('aria-label', `Ряд ${state.patternRows-y}, петля ${x+1}`);
    cell.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); drawing = true; paint(cell); });
    cell.addEventListener('pointerenter', () => { if (drawing) paint(cell); });
    cell.addEventListener('click', e => { if (e.detail === 0) paint(cell); });
    grid.append(cell);
  }
  $('gridSize').textContent = `${state.patternCols} ПЕТЕЛЬ × ${state.patternRows} РЯДОВ`;
}
window.addEventListener('pointerup', () => { drawing = false; });
window.addEventListener('pointercancel', () => { drawing = false; });
function renderPreview() {
  const svg = $('hat'), ns = 'http://www.w3.org/2000/svg';
  svg.replaceChildren();
  function node(name, attrs, parent = svg) { const el = document.createElementNS(ns, name); Object.entries(attrs).forEach(([k,v]) => el.setAttribute(k, v)); parent.appendChild(el); return el; }
  const defs = node('defs', {}); const clip = node('clipPath', {id:'hatClip'}, defs);
  node('path', {d:'M48 242 L48 164 C48 77 88 34 150 34 C212 34 252 77 252 164 L252 242 Z'}, clip);
  node('path', {d:'M48 242 L48 164 C48 77 88 34 150 34 C212 34 252 77 252 164 L252 242 Z', fill:state.colors[0]}, svg);
  const group = node('g', {'clip-path':'url(#hatClip)'});
  const count = Number.isInteger(state.stitches) && state.stitches >= 8 && state.stitches <= 300 ? state.stitches : 96;
  const totalRows = Number.isInteger(state.hatRows) && state.hatRows >= 1 && state.hatRows <= 300 ? state.hatRows : 60;
  const visible = Math.ceil(count / 2), cellW = 204 / (count / 2), cellH = 208 / totalRows;
  for (let row = 0; row < totalRows; row++) for (let col = 0; col < visible; col++) {
    const index = state.cells[(state.patternRows - 1 - (row % state.patternRows) + state.patternRows) % state.patternRows][col % state.patternCols];
    node('rect', {x:48+col*cellW,y:242-(row+1)*cellH,width:cellW+.2,height:cellH+.2,fill:state.colors[index]}, group);
  }
  node('path', {d:'M48 242 L48 164 C48 77 88 34 150 34 C212 34 252 77 252 164 L252 242',fill:'none',stroke:'#60746e','stroke-width':'2'}, svg);
  node('rect', {x:42,y:231,width:216,height:44,rx:9,fill:state.colors[0],stroke:'#60746e','stroke-width':'2'}, svg);
  const ribs = node('g', {stroke:'#71847b','stroke-width':'1',opacity:'.45'});
  for(let x=51;x<255;x+=7) node('line',{x1:x,y1:237,x2:x,y2:269},ribs);
  node('ellipse',{cx:150,cy:293,rx:95,ry:7,fill:'#c9d8cf',opacity:'.55'});
}
function renderCalculations() {
  const allValid = ['stitches','hatRows','gaugeStitches','gaugeRows'].every(valid);
  $('validation').textContent = allValid ? '' : 'Введите допустимые значения во все поля размера и плотности.';
  $('circumference').textContent = valid('stitches') && valid('gaugeStitches') ? `${(state.stitches / state.gaugeStitches * 10).toFixed(1).replace('.', ',')} см` : '—';
  $('height').textContent = valid('hatRows') && valid('gaugeRows') ? `${(state.hatRows / state.gaugeRows * 10).toFixed(1).replace('.', ',')} см` : '—';
  $('summaryStitches').textContent = valid('stitches') ? `${state.stitches} п.` : '—';
  $('summaryPattern').textContent = `${state.patternCols} п. × ${state.patternRows} р.`;
  if (valid('stitches')) {
    const whole = Math.floor(state.stitches / state.patternCols), rest = state.stitches % state.patternCols;
    $('repeats').textContent = `${whole}${rest ? ` + ${rest} п.` : ''}`;
    $('repeatNote').textContent = rest ? `Раппорт не укладывается целиком: останется ${rest} п. Проверьте стык узора.` : 'Раппорт укладывается по кругу без остатка.';
  } else { $('repeats').textContent = '—'; $('repeatNote').textContent = ''; }
}
function resizeGrid(cols, rows) {
  const next = Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => {
    const oldY = state.patternRows - rows + y;
    return oldY >= 0 && oldY < state.patternRows && x < state.patternCols ? state.cells[oldY][x] : 0;
  }));
  state.patternCols = cols; state.patternRows = rows; state.cells = next;
}
fields.forEach(id => $(id).addEventListener('input', () => {
  const el = $(id);
  if (id === 'patternCols' || id === 'patternRows') {
    $('gridError').textContent = valid('patternCols') && valid('patternRows') ? '' : 'Введите размер раппорта: от 2 до 32 петель и от 2 до 24 рядов.';
    if (valid(id)) { resizeGrid(id === 'patternCols' ? Number(el.value) : state.patternCols, id === 'patternRows' ? Number(el.value) : state.patternRows); renderGrid(); renderPreview(); renderCalculations(); save(); }
    return;
  }
  if (['maker','yarn','composition'].includes(id)) state[id] = el.value;
  else if (['length','weight'].includes(id)) {
    $('yarnError').textContent = ['length','weight'].every(key => $(key).value === '' || valid(key)) ? '' : 'Метраж и вес должны быть целыми числами от 1 до 10 000.';
    if (el.value === '') state[id] = ''; else if (valid(id)) state[id] = Number(el.value); else return;
  }
  else if (valid(id)) state[id] = Number(el.value);
  renderCalculations(); renderPreview(); save();
}));
$('clear').addEventListener('click', () => { state.cells = Array.from({length:state.patternRows}, () => Array(state.patternCols).fill(0)); renderGrid(); renderPreview(); save(); });
$('reset').addEventListener('click', () => { if (!confirm('Начать новый проект? Текущий рисунок и данные будут заменены.')) return; state = {...defaults, colors:[...defaults.colors], cells:example(defaults.patternCols, defaults.patternRows)}; active = 1; setFields(); $('gridError').textContent = ''; $('yarnError').textContent = ''; renderPalette(); renderGrid(); renderCalculations(); renderPreview(); save(); });
setFields(); renderPalette(); renderGrid(); renderCalculations(); renderPreview();
