'use strict';
const STORAGE = 'petelka-project-v1';
const defaults = { stitches: '', hatRows: 60, hatHeight: 20, heightSource: 'cm', gaugeStitches: 22, gaugeRows: 30, headCircumference: 56, swatchNeedle: 4, needleSize: 4, hatStyle: '', brim: 'yes', brimHeight: 5, stretch: 10, patternCols: 16, patternRows: 12, patternPreset: '', patternLocked: false, patternOffset: 0, repeatHeight: '', repeatWidth: '', maker: '', yarn: '', composition: '', length: '', weight: '', colors: ['#f5f0e2', '#344f57', '#d5836a', '#a8b9a3'] };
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
let active = 1, drawing = false, strokeRecorded = false;
const patternHistory = [];
const presets = [
  ['diamonds', 'Ромбы'], ['zigzag', 'Зигзаг'], ['checker', 'Шахматный'],
  ['dots', 'Горошек'], ['stripes', 'Горизонтальные полосы'], ['vertical', 'Вертикальные полосы'],
  ['diagonal', 'Диагональные полосы'], ['cross', 'Крестики'], ['heart', 'Сердечки'],
  ['snowflake', 'Снежинка'], ['star', 'Звезда'], ['leaf', 'Лист'], ['fir', 'Ёлочка'],
  ['flower', 'Цветок'], ['braid', 'Плетёнка'], ['waves', 'Волны'], ['rosette', 'Розетка']
];
const fields = ['stitches','hatRows','hatHeight','gaugeStitches','gaugeRows','headCircumference','swatchNeedle','needleSize','hatStyle','brim','brimHeight','stretch','patternCols','patternRows','patternOffset','repeatHeight','repeatWidth','maker','yarn','composition','length','weight'];
// Field limits come from the inputs; setFields() later replaces the values probed here.
function savedFieldValid(id, value) {
  const el = $(id);
  if (value === '') return id !== 'patternOffset';
  if (el.tagName === 'SELECT') return [...el.options].some(option => option.value === value);
  if (el.type === 'text') return typeof value === 'string' && value.length <= el.maxLength;
  if (typeof value !== 'number') return false;
  el.value = value;
  return valid(id);
}
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE));
  if (saved && Array.isArray(saved.cells) && Array.isArray(saved.colors) && saved.colors.length === 4 && saved.colors.every(c => /^#[0-9a-f]{6}$/i.test(c)) && Number.isInteger(saved.patternCols) && saved.patternCols >= 2 && saved.patternCols <= 32 && Number.isInteger(saved.patternRows) && saved.patternRows >= 2 && saved.patternRows <= 24 && saved.cells.length === saved.patternRows && saved.cells.every(row => Array.isArray(row) && row.length === saved.patternCols && row.every(n => Number.isInteger(n) && n >= 0 && n < 4))) {
    Object.assign(state, {hatRows: '', hatHeight: '', heightSource: 'rows', gaugeStitches: '', gaugeRows: '', headCircumference: '', swatchNeedle: '', needleSize: '', colors: saved.colors, cells: saved.cells});
    const present = fields.filter(id => Object.hasOwn(saved, id));
    const accepted = present.filter(id => savedFieldValid(id, saved[id]));
    accepted.forEach(id => { state[id] = saved[id]; });
    // Older projects had one needle size, and the sample gauge is for 4 mm needles.
    if (!Object.hasOwn(saved, 'swatchNeedle')) {
      if (state.needleSize === '' && state.gaugeStitches === defaults.gaugeStitches && state.gaugeRows === defaults.gaugeRows) state.needleSize = defaults.needleSize;
      state.swatchNeedle = state.needleSize;
    }
    // Older projects could leave the brim unset; it was drawn as a brim.
    if (state.brim === '') state.brim = 'yes';
    if (['cm','rows'].includes(saved.heightSource)) state.heightSource = saved.heightSource;
    if (presets.some(([kind]) => kind === saved.patternPreset)) state.patternPreset = saved.patternPreset;
    state.patternLocked = saved.patternLocked === true;
    if (accepted.length < present.length) setSaved('Часть сохранённых настроек повреждена и сброшена. Проверьте мерки', true);
  } else if (saved !== null) {
    setSaved('Не удалось прочитать сохранённый проект', true);
  }
} catch (error) { setSaved('Не удалось прочитать сохранённый проект', true); }
function setSaved(text, problem = false) {
  const saved = $('saved');
  if (saved.textContent !== text) saved.textContent = text;
  saved.classList.toggle('problem', problem);
}
function save() {
  try { localStorage.setItem(STORAGE, JSON.stringify(state)); setSaved('● Сохраняется на этом устройстве'); }
  catch (error) { setSaved('Не удалось сохранить проект на устройстве', true); }
}
function setFields() { fields.forEach(id => { $(id).value = state[id]; }); showYarn(); }
function valid(id) {
  const el = $(id);
  return el.value !== '' && el.validity.valid && Number.isFinite(Number(el.value));
}
const checkedFields = ['headCircumference','hatHeight','hatRows','gaugeStitches','gaugeRows','stretch','swatchNeedle','needleSize','stitches','length','weight'];
let typingField = '', helpField = '';
const resultIds = ['calculatedStitches','circumference','height','repeats','rowRepeats','summaryBrim'];
function fieldError(id) {
  const el = $(id);
  if (valid(id)) return '';
  if (el.value === '' && !el.validity.badInput) {
    if (id === 'stretch') return 'Укажите растяжение: 0, если оно не нужно';
    return id === 'hatHeight' && $('hatRows').value === '' && !$('hatRows').validity.badInput ? 'Укажите высоту шапки в сантиметрах или рядах' : '';
  }
  const limit = value => Number(value).toLocaleString('ru-RU');
  return `${el.step === 'any' ? 'Число' : 'Целое число'} от ${limit(el.min)} до ${limit(el.max)}`;
}
function renderFieldErrors() {
  checkedFields.forEach(id => {
    const el = $(id), label = el.closest('label');
    let message = label.querySelector('.field-error');
    if (!message) {
      message = document.createElement('span');
      message.className = 'field-error message'; message.setAttribute('role', 'status');
      label.append(message);
    }
    let error = fieldError(id);
    // A half-typed number is not a mistake yet: wait until the user leaves the field.
    if (id === typingField && !message.textContent) error = '';
    if (message.textContent !== error) message.textContent = error;
    el.setAttribute('aria-invalid', String(Boolean(error)));
  });
}
// Messages have fixed places, so a changed value never moves the fields:
// the status line names the wrong fields, the help area explains one of them.
function updateMessages() {
  const names = [...document.querySelectorAll('.settings [aria-invalid=true]')]
    .map(el => el.dataset.name || el.closest('label').firstChild.textContent.trim());
  const status = names.length ? `Проверьте: ${names[0]}${names.length > 1 ? ` и ещё ${names.length - 1}` : ''}` : '';
  if ($('validation').textContent !== status) $('validation').textContent = status;
  $('validation').title = names.join(', ');
  const problems = checkedFields.map(id => [[id], $(id).closest('label').querySelector('.field-error')?.textContent]);
  problems.push(
    [['patternCols','patternRows'], $('gridError').textContent],
    [['brimHeight','brim'], $('brimError').textContent],
    [['patternOffset','repeatHeight','repeatWidth'], $('placementError').textContent]
  );
  if (!$('heightHelp').classList.contains('quiet')) problems.push([['hatHeight','hatRows','gaugeRows'], $('heightHelp').textContent]);
  const problem = problems.find(([ids, text]) => text && (!helpField || ids.includes(helpField)));
  const help = $('fieldHelp');
  help.classList.toggle('problem', Boolean(problem));
  if (problem) { help.textContent = problem[1]; return; }
  help.replaceChildren(...[formulaLine(helpField), helpText(helpField)].filter(Boolean));
}
function helpText(id) {
  if (!id) return 'Выберите поле, чтобы увидеть расчёт с вашими числами и связанные значения.';
  if (id === 'yarnSearch') {
    const yarn = chosenYarn();
    return yarn ? `По этикетке: спицы ${needleRange(yarn)}, ${yarnGauge(yarn)} в 10 см. Свяжите образец и поправьте числа.` : $(id).closest('label').querySelector('.hint').textContent;
  }
  if (!fields.includes(id)) return 'Подсвечены значения, от которых зависит этот результат.';
  if (['headCircumference','stretch'].includes(id) && valid('stitches')) return `Сейчас вручную задано ${$('stitches').value} п. Новое значение вернёт расчёт.`;
  if (['swatchNeedle','needleSize'].includes(id)) {
    if (valid('swatchNeedle') !== valid('needleSize')) return `Укажите и спицы ${valid('needleSize') ? 'образца' : 'шапки'}: без них размер не влияет на расчёт.`;
    if (needlesDiffer()) return 'Это оценка: у каждой пряжи и руки своя. Точнее — новый образец.';
  }
  return $(id).closest('label').querySelector('.hint')?.textContent || '';
}
// A formula is a list of plain strings and [text, ids] terms; the last term is the result.
function formula(id) {
  const manual = $('stitches').value !== '';
  const number = (value, digits = 3) => value.toLocaleString('ru-RU', {maximumFractionDigits: digits});
  const value = field => Number($(field).value);
  const equals = (exact, shown) => Math.abs(exact - shown) < 1e-6 ? ' = ' : ' ≈ ';
  const needles = needlesDiffer() ? ['swatchNeedle','needleSize'] : [];
  const perCm = (field, unit) => [`${number(gauge(field) / 10, needles.length ? 2 : 3)} ${unit}/см`, [field, ...needles]];
  const count = stitchCount(), ratio = brimRatio();
  if (['swatchNeedle','needleSize'].includes(id)) {
    if (!needles.length || !valid('gaugeStitches') || !valid('gaugeRows')) return null;
    return [[`${number(value('gaugeStitches'))} п. × ${number(value('gaugeRows'))} р.`, ['gaugeStitches','gaugeRows']], ' → ', [`${number(gauge('gaugeStitches'), 1)} п. × ${number(gauge('gaugeRows'), 1)} р.`, []], ' в 10 см'];
  }
  if (['headCircumference','stretch'].includes(id) || (!manual && ['gaugeStitches','calculatedStitches'].includes(id))) {
    const exact = measuredStitches();
    if (Number.isNaN(exact)) return null;
    return [[`${number(value('headCircumference'))} см`, ['headCircumference']], ' × ', [`${number(100 - value('stretch'))}%`, ['stretch']], ' × ', perCm('gaugeStitches', 'п.'), equals(exact, Math.round(exact)), [`${Math.round(exact)} п.`, []]];
  }
  if (['stitches','gaugeStitches','circumference'].includes(id)) {
    if (count === null || !valid('gaugeStitches')) return null;
    const exact = count / gauge('gaugeStitches') * 10;
    return [[`${count} п.`, ['stitches']], ' ÷ ', perCm('gaugeStitches', 'п.'), equals(exact, Number(exact.toFixed(1))), [`${number(exact, 1)} см`, []]];
  }
  if (['hatHeight','hatRows','gaugeRows','height'].includes(id)) {
    if (!['hatHeight','hatRows','gaugeRows'].every(valid)) return null;
    const density = perCm('gaugeRows', 'р.'), rows = value('hatRows'), cm = value('hatHeight');
    if (id === 'hatRows' || (id !== 'hatHeight' && state.heightSource === 'rows')) return [[`${rows} р.`, ['hatRows']], ' ÷ ', density, equals(rows * 10 / gauge('gaugeRows'), cm), [`${number(cm)} см`, []]];
    return [[`${number(cm)} см`, ['hatHeight']], ' × ', density, equals(cm * gauge('gaugeRows') / 10, rows), [`${rows} р.`, []]];
  }
  if (['brim','brimHeight','summaryBrim'].includes(id)) {
    if (!ratio) return null;
    const percent = Number((ratio * 100).toFixed(1));
    return [[`${number(value('brimHeight'))} см`, ['brim','brimHeight']], ' ÷ ', [`${number(value('hatHeight'))} см`, ['hatHeight']], equals(ratio * 100, percent), [`${number(percent)}%`, []]];
  }
  const placement = placementSettings();
  const repeats = (total, size, unit, chosen, sizeId, chosenId, totalTerm) => {
    if (total < 1 || chosen === undefined) return null;
    if (chosen !== null) return [[`${chosen}`, [chosenId]], ' × ', [`${size} ${unit}`, [sizeId]], ' = ', [`${Math.min(total, chosen * size)} ${unit}`, []], ` из ${total}`];
    const rest = total % size;
    return [...totalTerm, ' ÷ ', [`${size} ${unit}`, [sizeId]], ' = ', [`${Math.floor(total / size)} повт.${rest ? ` + ${rest} ${unit}` : ''}`, []]];
  };
  if (['patternCols','repeatWidth','repeats'].includes(id)) {
    return count === null ? null : repeats(count, state.patternCols, 'п.', placement.width, 'patternCols', 'repeatWidth', [[`${count} п.`, []]]);
  }
  if (['patternRows','repeatHeight','patternOffset','rowRepeats'].includes(id)) {
    if (!valid('hatRows') || ratio === null || placement.offset === undefined) return null;
    const total = visiblePatternRows(value('hatRows'), ratio);
    const term = placement.offset ? ['(', [`${total}`, ['hatRows']], ' − ', [`${placement.offset}`, ['patternOffset']], ') р.'] : [[`${total} р.`, ['hatRows']]];
    return repeats(total - placement.offset, state.patternRows, 'р.', placement.height, 'patternRows', 'repeatHeight', term);
  }
  return null;
}
function formulaLine(id) {
  const parts = id && formula(id);
  if (!parts) return null;
  const line = document.createElement('span'); line.className = 'formula';
  const resultTerm = parts.findLast(Array.isArray);
  line.append(...parts.map(part => {
    if (!Array.isArray(part)) return part;
    const term = document.createElement('span');
    term.textContent = part[0];
    term.className = part === resultTerm ? 'term-result' : part[1].includes(id) ? 'term-active' : 'term-source';
    return term;
  }));
  return line;
}
// Briefly outlines the values that a change has recalculated.
const shownResults = new Map();
function markChangedResults() {
  const first = shownResults.size === 0, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  [...resultIds, 'hatHeight', 'hatRows'].forEach(id => {
    const el = $(id), text = el.value ?? el.parentElement.textContent, changed = shownResults.get(id) !== text;
    shownResults.set(id, text);
    if (first || !changed || calm || el === document.activeElement) return;
    (el.matches('input') ? el : el.parentElement).animate([{outline: '3px solid #e48b71', outlineOffset: '3px'}, {outline: '3px solid #e48b7100', outlineOffset: '3px'}], {duration: 900, easing: 'ease-in'});
  });
}
checkedFields.forEach(id => $(id).addEventListener('change', () => { typingField = ''; renderFieldErrors(); updateMessages(); }));
// How strongly gauge follows the needle size, fitted to published swatches; see docs/development.md.
const needleEffect = {gaugeStitches: 0.6, gaugeRows: 0.7};
function needlesDiffer() {
  return valid('swatchNeedle') && valid('needleSize') && Number($('swatchNeedle').value) !== Number($('needleSize').value);
}
// The swatch gauge, adjusted when the hat is knitted with other needles than the swatch.
function gauge(id) {
  const measured = Number($(id).value);
  return needlesDiffer() ? measured * (Number($('swatchNeedle').value) / Number($('needleSize').value)) ** needleEffect[id] : measured;
}
function syncHeight() {
  const help = $('heightHelp');
  // Routine notes stay hidden: the field hints already explain them.
  help.classList.remove('quiet');
  if (state.heightSource === 'cm') {
    let rows = null;
    if (valid('hatHeight') && valid('gaugeRows')) {
      rows = Math.round(Number($('hatHeight').value) * gauge('gaugeRows') / 10);
    }
    state.hatRows = rows !== null && rows >= 1 && rows <= 300 ? rows : '';
    $('hatRows').value = state.hatRows;
    if ($('hatHeight').value !== '' && !valid('hatHeight')) {
      help.textContent = 'Укажите высоту от 0,1 до 3000 см.';
    } else if (valid('hatHeight') && !valid('gaugeRows')) {
      help.textContent = 'Укажите плотность по рядам, чтобы рассчитать число рядов.';
    } else if (rows !== null && (rows < 1 || rows > 300)) {
      help.textContent = 'Расчёт должен давать от 1 до 300 рядов. Измените высоту или плотность.';
    } else {
      help.textContent = 'Ряды рассчитываются по плотности и округляются. Дополнительная длина на подворот не учитывается.';
      help.classList.add('quiet');
    }
  } else {
    state.hatHeight = valid('hatRows') && valid('gaugeRows')
      ? Number((Number($('hatRows').value) * 10 / gauge('gaugeRows')).toFixed(2))
      : '';
    $('hatHeight').value = state.hatHeight;
    help.textContent = valid('hatRows') && !valid('gaugeRows')
      ? 'Укажите плотность по рядам, чтобы рассчитать высоту в сантиметрах.'
      : 'Высота рассчитывается по плотности образца. Дополнительная длина на подворот и убавки не учитываются.';
    help.classList.toggle('quiet', !valid('hatRows') || valid('gaugeRows'));
  }
}
function stitchCount() {
  if ($('stitches').value !== '') return valid('stitches') ? Number($('stitches').value) : null;
  const count = Math.round(measuredStitches());
  return count >= 8 && count <= 300 ? count : null;
}
function measuredStitches() {
  if (!['headCircumference', 'gaugeStitches', 'stretch'].every(valid)) return NaN;
  return Number($('headCircumference').value) * (1 - Number($('stretch').value) / 100) * gauge('gaugeStitches') / 10;
}
function brimError() {
  if (state.brim === 'no') return '';
  if (!valid('brimHeight')) return 'Укажите высоту подворота больше нуля.';
  if (!valid('hatHeight')) return 'Укажите высоту шапки, чтобы рассчитать подворот.';
  if (Number($('brimHeight').value) >= Number($('hatHeight').value)) return 'Высота подворота должна быть меньше высоты шапки.';
  return '';
}
function brimRatio() {
  if (state.brim === 'no') return 0;
  return brimError() ? null : Number($('brimHeight').value) / Number($('hatHeight').value);
}
function visiblePatternRows(totalRows, ratio) {
  return Math.round(totalRows * (1 - ratio));
}
function placementSettings() {
  const optional = id => {
    const el = $(id);
    if (el.validity.badInput || (el.value !== '' && !valid(id))) return undefined;
    return el.value === '' ? null : Number(el.value);
  };
  return {
    offset: valid('patternOffset') ? Number($('patternOffset').value) : undefined,
    height: optional('repeatHeight'),
    width: optional('repeatWidth')
  };
}
function colorName(hex) {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), range = max - min, light = (max + min) / 2;
  if (light > 0.95) return 'белый';
  if (light < 0.08) return 'чёрный';
  const saturation = range / (1 - Math.abs(2 * light - 1));
  const shade = light < 0.35 ? 'тёмно-' : light > 0.72 ? 'светло-' : '';
  if (saturation < 0.1) return `${shade}серый`;
  const hue = ((max === r ? (g - b) / range : max === g ? (b - r) / range + 2 : (r - g) / range + 4) * 60 + 360) % 360;
  if (light > 0.85 && hue >= 20 && hue < 70) return 'кремовый';
  if (light < 0.4 && hue >= 12 && hue < 45) return 'коричневый';
  const name = [[12, 'красный'], [42, 'оранжевый'], [68, 'жёлтый'], [165, 'зелёный'], [200, 'бирюзовый'], [255, 'синий'], [295, 'фиолетовый'], [345, 'розовый'], [361, 'красный']].find(([limit]) => hue < limit)[1];
  return `${shade || (saturation < 0.2 ? 'серо-' : '')}${name}`;
}
function colorLabel(index) { return `цвет ${index + 1}, ${colorName(state.colors[index])}`; }
function labelSwatch(swatch, picker, index) {
  swatch.setAttribute('aria-label', `Рисовать: ${colorLabel(index)}`); swatch.title = colorName(state.colors[index]);
  const [r, g, b] = [1, 3, 5].map(at => parseInt(state.colors[index].slice(at, at + 2), 16));
  swatch.style.color = r * .299 + g * .587 + b * .114 > 140 ? '#22374a' : '#fff';
  picker.setAttribute('aria-label', `Изменить оттенок: ${colorLabel(index)}`);
}
function selectColor(index) {
  active = index;
  document.querySelectorAll('.swatch').forEach((swatch, i) => {
    swatch.classList.toggle('selected', i === active);
    swatch.setAttribute('aria-pressed', String(i === active));
  });
}
function renderPalette() {
  const palette = $('palette'); palette.replaceChildren();
  state.colors.forEach((color, i) => {
    const swatch = document.createElement('button');
    swatch.type = 'button'; swatch.className = 'swatch' + (i === active ? ' selected' : '');
    swatch.style.background = color; swatch.setAttribute('aria-pressed', String(i === active));
    swatch.textContent = i + 1; swatch.setAttribute('aria-keyshortcuts', i + 1);
    swatch.addEventListener('click', () => selectColor(i));
    const picker = document.createElement('input'); picker.type = 'color'; picker.value = color; labelSwatch(swatch, picker, i);
    picker.addEventListener('click', e => e.stopPropagation());
    picker.addEventListener('input', () => {
      state.colors[i] = picker.value; selectColor(i);
      renderGrid(); renderPreview(); save(); swatch.style.background = picker.value; labelSwatch(swatch, picker, i);
    });
    const group = document.createElement('div'); group.className = 'color-group'; group.append(swatch, picker); palette.append(group);
  });
}
function updatePatternControls() {
  $('patternLock').textContent = state.patternLocked ? 'Рисунок защищён' : 'Защитить рисунок';
  $('patternLock').setAttribute('aria-pressed', String(state.patternLocked));
  $('patternStatus').textContent = state.patternLocked
    ? 'Защита включена: заготовки и очистка недоступны. Рисовать вручную можно.'
    : 'Защитите рисунок, чтобы готовый узор или очистка его не заменили.';
  $('patternLock').title = $('patternStatus').textContent;
  $('clear').disabled = state.patternLocked;
  $('clear').title = state.patternLocked ? 'Сначала снимите защиту рисунка' : '';
  $('reset').disabled = state.patternLocked;
  $('reset').title = state.patternLocked ? 'Сначала снимите защиту рисунка' : '';
  $('undoPattern').disabled = patternHistory.length === 0;
}
function rememberPattern() {
  patternHistory.push({
    cells: state.cells.map(row => [...row]),
    patternCols: state.patternCols,
    patternRows: state.patternRows,
    patternPreset: state.patternPreset
  });
  if (patternHistory.length > 50) patternHistory.shift();
  updatePatternControls();
}
function paint(cell) {
  const y = Number(cell.dataset.y), x = Number(cell.dataset.x);
  if (state.cells[y][x] === active) return;
  if (!strokeRecorded) { rememberPattern(); strokeRecorded = true; }
  // A hand-edited preset becomes a custom drawing, so resizing must not regenerate it.
  if (state.patternPreset) {
    state.patternPreset = '';
    document.querySelectorAll('input[name=patternPreset]').forEach(input => { input.checked = false; });
  }
  state.cells[y][x] = active; cell.style.backgroundColor = state.colors[active]; labelCell(cell); renderPreview(); save();
}
// Only one cell is a tab stop; arrow keys move it.
const gridCursor = {x: 0, y: 0};
function labelCell(cell) {
  const x = Number(cell.dataset.x), y = Number(cell.dataset.y);
  cell.setAttribute('aria-label', `Ряд ${state.patternRows - y}, петля ${x + 1}, ${colorLabel(state.cells[y][x])}`);
}
function setGridCursor(x, y) {
  const cells = $('grid').children;
  const previous = cells[gridCursor.y * state.patternCols + gridCursor.x];
  if (previous) previous.tabIndex = -1;
  gridCursor.x = Math.min(Math.max(x, 0), state.patternCols - 1);
  gridCursor.y = Math.min(Math.max(y, 0), state.patternRows - 1);
  const cell = cells[gridCursor.y * state.patternCols + gridCursor.x];
  cell.tabIndex = 0;
  return cell;
}
$('grid').addEventListener('focusin', e => setGridCursor(Number(e.target.dataset.x), Number(e.target.dataset.y)));
$('grid').addEventListener('keydown', e => {
  const {x, y} = gridCursor;
  const target = {ArrowLeft: [x - 1, y], ArrowRight: [x + 1, y], ArrowUp: [x, y - 1], ArrowDown: [x, y + 1], Home: [0, y], End: [state.patternCols - 1, y]}[e.key];
  if (!target || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); setGridCursor(...target).focus();
});
function startStroke(cell, e) {
  if (e.button !== 0) return;
  e.preventDefault();
  // Commit a pending field edit first: it may rebuild the grid.
  document.activeElement?.blur();
  if (!cell.isConnected) return;
  drawing = true; strokeRecorded = false; paint(cell);
}
function renderGrid(updatePresets = true) {
  const grid = $('grid'), hadFocus = grid.contains(document.activeElement); grid.replaceChildren();
  grid.style.setProperty('--cols', state.patternCols);
  for (let y = 0; y < state.patternRows; y++) for (let x = 0; x < state.patternCols; x++) {
    const cell = document.createElement('button'); cell.type = 'button'; cell.className = 'cell'; cell.dataset.x = x; cell.dataset.y = y;
    cell.style.backgroundColor = state.colors[state.cells[y][x]]; cell.tabIndex = -1; labelCell(cell);
    cell.addEventListener('pointerdown', e => startStroke(cell, e));
    cell.addEventListener('pointerenter', () => { if (drawing) paint(cell); });
    cell.addEventListener('click', e => { if (e.detail === 0) { strokeRecorded = false; paint(cell); strokeRecorded = false; } });
    grid.append(cell);
  }
  const current = setGridCursor(gridCursor.x, gridCursor.y);
  if (hadFocus) current.focus({preventScroll: true});
  $('gridSize').textContent = `Раппорт: ${state.patternCols} п. × ${state.patternRows} р.`;
  if (updatePresets) renderPresets();
}
window.addEventListener('pointerup', () => { drawing = false; strokeRecorded = false; });
window.addEventListener('pointercancel', () => { drawing = false; strokeRecorded = false; });
function crownScale(y) {
  if (y >= 164) return 1;
  let low = 0, high = 1;
  for (let i = 0; i < 16; i++) {
    const t = (low + high) / 2, u = 1 - t;
    const curveY = u ** 3 * 164 + 3 * u ** 2 * t * 77 + 3 * u * t ** 2 * 34 + t ** 3 * 34;
    if (curveY > y) low = t; else high = t;
  }
  const t = (low + high) / 2, u = 1 - t;
  const curveX = u ** 3 * 48 + 3 * u ** 2 * t * 48 + 3 * u * t ** 2 * 88 + t ** 3 * 150;
  return Math.max(0, (150 - curveX) / 102);
}
function renderPreview() {
  const svg = $('hat'), ns = 'http://www.w3.org/2000/svg';
  svg.replaceChildren();
  const scene = document.createElementNS(ns, 'g'); scene.id = 'hatScene'; svg.append(scene);
  function node(name, attrs, parent = scene) { const el = document.createElementNS(ns, name); Object.entries(attrs).forEach(([k,v]) => el.setAttribute(k, v)); parent.appendChild(el); return el; }
  const hasBrim = state.brim !== 'no';
  const error = brimError();
  $('brimSettings').hidden = !hasBrim;
  $('brimError').textContent = error;
  $('brimHeight').setAttribute('aria-invalid', String(Boolean(error) && (valid('hatHeight') || !valid('brimHeight'))));
  const ratio = brimRatio() ?? 0;
  $('summaryBrim').textContent = ratio ? `${Number($('brimHeight').value).toLocaleString('ru-RU')} см` : hasBrim ? '—' : 'нет';
  $('brimNote').textContent = ratio ? `${(ratio * 100).toLocaleString('ru-RU', {maximumFractionDigits: 1})}% высоты шапки` : '';
  const top = 34, hatBottom = 275, brimTop = hatBottom - (hatBottom - top) * ratio;
  const outline = `M48 ${hatBottom} L48 164 C48 77 88 ${top} 150 ${top} C212 ${top} 252 77 252 164 L252 ${hatBottom} Z`;
  const defs = node('defs', {}); const clip = node('clipPath', {id:'hatClip'}, defs);
  node('path', {d:outline}, clip);
  node('path', {d:outline, fill:state.colors[0]});
  const group = node('g', {'clip-path':'url(#hatClip)'});
  const count = stitchCount() ?? 96;
  const totalRows = Number.isInteger(state.hatRows) && state.hatRows >= 1 && state.hatRows <= 300 ? state.hatRows : 60;
  $('previewAssumptions').textContent = [
    stitchCount() === null || !valid('hatRows') ? 'Для отсутствующих данных на схеме условно используются 96 петель и/или 60 рядов.' : '',
    error ? 'Подворот не показан: ' + error : ''
  ].filter(Boolean).join(' ');
  const rotation = Number($('previewRotation').value) % 360;
  const start = rotation * count / 360, half = count / 2, end = start + half;
  const visibleRows = visiblePatternRows(totalRows, ratio);
  const cellH = visibleRows ? (brimTop - top) / visibleRows : 0;
  const placement = placementSettings();
  const invalidPlacement = Object.values(placement).some(value => value === undefined);
  const firstRow = invalidPlacement ? visibleRows : Math.min(placement.offset, visibleRows);
  const endRow = placement.height === null ? visibleRows : Math.min(visibleRows, firstRow + (placement.height || 0) * state.patternRows);
  const endStitch = placement.width === null ? count : Math.min(count, (placement.width || 0) * state.patternCols);
  const columns = [];
  for (let col = Math.floor(start); col < Math.ceil(end); col++) {
    const left = Math.max(col, start), right = Math.min(col + 1, end);
    const x1 = 150 + 102 * Math.sin((left - start) / half * Math.PI - Math.PI / 2);
    const x2 = 150 + 102 * Math.sin((right - start) / half * Math.PI - Math.PI / 2);
    columns.push({stitch: col % count, x: x1, width: Math.min(252, x2 + 0.05) - x1});
  }
  for (let row = 0; row < Math.min(endRow - firstRow, state.patternRows); row++) {
    const patternRow = state.cells[(state.patternRows - 1 - (row % state.patternRows) + state.patternRows) % state.patternRows];
    const rowGroup = node('g', {id:`hatPatternRow${row}`}, defs);
    const paths = state.colors.map(() => []);
    for (const column of columns) {
      const index = column.stitch < endStitch ? patternRow[column.stitch % state.patternCols] : 0;
      paths[index].push(`M${column.x.toFixed(3)} 0h${column.width.toFixed(3)}v${(1 + 0.05 / cellH).toFixed(3)}h-${column.width.toFixed(3)}z`);
    }
    paths.forEach((segments, color) => {
      if (segments.length) node('path', {d:segments.join(''), fill:state.colors[color]}, rowGroup);
    });
  }
  for (let row = firstRow; row < endRow; row++) {
    const y = brimTop - (row + 1) * cellH;
    const scale = crownScale((Math.max(top, y) + y + cellH) / 2);
    node('use', {href:`#hatPatternRow${(row - firstRow) % state.patternRows}`, transform:`translate(${150 * (1 - scale)} ${y}) scale(${scale} ${cellH})`}, group);
  }
  node('path', {d:outline,fill:'none',stroke:'#60746e','stroke-width':'2'});
  if (ratio) {
    const height = hatBottom - brimTop, inset = Math.min(6, height / 4);
    const brimGroup = node('g', brimTop < 164 ? {'clip-path':'url(#hatClip)'} : {});
    node('rect', {x:42,y:brimTop,width:216,height,rx:Math.min(9, height / 2),fill:state.colors[0],stroke:'#60746e','stroke-width':'2'}, brimGroup);
    const ribs = node('g', {stroke:'#71847b','stroke-width':'1',opacity:'.45'}, brimGroup);
    for(let x=51;x<255;x+=7) node('line',{x1:x,y1:brimTop + inset,x2:x,y2:hatBottom - inset},ribs);
  }
  node('ellipse',{cx:150,cy:293,rx:95,ry:7,fill:'#c9d8cf',opacity:'.55'});
  updateMessages();
}
$('previewRotation').addEventListener('input', () => {
  const angle = $('previewRotation').value;
  $('rotationValue').textContent = `${angle}°`;
  $('previewAngleLabel').textContent = `Поворот ${angle}°`;
  renderPreview();
});
function renderCalculations() {
  const count = stitchCount();
  const ratio = brimRatio();
  const totalPatternRows = valid('hatRows') && ratio !== null ? visiblePatternRows(Number($('hatRows').value), ratio) : null;
  const placement = placementSettings();
  const invalidPlacement = Object.values(placement).some(value => value === undefined);
  const rows = totalPatternRows !== null && placement.offset !== undefined ? Math.max(0, totalPatternRows - placement.offset) : null;
  const offsetOverflow = totalPatternRows !== null && placement.offset > 0 && placement.offset >= totalPatternRows;
  const heightOverflow = rows !== null && placement.height != null && placement.height * state.patternRows > rows;
  const widthOverflow = count !== null && placement.width != null && placement.width * state.patternCols > count;
  const messages = [];
  if (invalidPlacement) messages.push('Укажите целый отступ от 0 до 300 и число повторов от 1 до 150 или оставьте его пустым.');
  if (offsetOverflow) messages.push('Отступ выходит за высоту шапки.');
  if (heightOverflow) messages.push('Повторы по высоте не помещаются целиком.');
  if (widthOverflow) messages.push('Повторы по кругу не помещаются целиком.');
  if (!invalidPlacement && ((count === null && placement.width !== null) || (rows === null && (placement.height !== null || placement.offset > 0)))) messages.push('Укажите размеры шапки для проверки размещения.');
  $('placementError').textContent = messages.join(' ');
  $('patternOffset').setAttribute('aria-invalid', String(placement.offset === undefined || offsetOverflow));
  $('repeatHeight').setAttribute('aria-invalid', String(placement.height === undefined || heightOverflow));
  $('repeatWidth').setAttribute('aria-invalid', String(placement.width === undefined || widthOverflow));
  renderFieldErrors();
  $('calculatedStitches').textContent = count === null ? '—' : `${count} п.`;
  $('circumference').textContent = count !== null && valid('gaugeStitches') ? `≈ ${(count / gauge('gaugeStitches') * 10).toFixed(1).replace('.', ',')} см` : '—';
  $('height').textContent = valid('hatRows') ? `${$('hatRows').value} р.` : '—';
  if ($('stitches').value !== '' && valid('stitches')) {
    $('calculationNote').textContent = 'Задано вручную';
  } else if (count !== null) {
    $('calculationNote').textContent = needlesDiffer() ? 'С поправкой на спицы, примерно' : 'Расчёт по меркам и плотности';
  } else if (['headCircumference','gaugeStitches','stretch'].every(valid) && $('stitches').value === '') {
    $('calculationNote').textContent = 'Вышло не 8–300 петель: проверьте мерки';
  } else {
    $('calculationNote').textContent = 'Укажите обхват, растяжение и плотность';
  }
  $('stitchesAuto').hidden = $('stitches').value === '';
  $('stitchesAuto').title = `Убрать заданные ${$('stitches').value} п. и рассчитать петли по обхвату, растяжению и плотности`;
  renderFit(invalidPlacement, count, rows, placement);
  renderSizes('repeatSuggestions', count, 32, state.patternCols, size => `Раппорт шириной ${size} п.`, size => applyPatternSize(size, state.patternRows));
  $('suggestionNote').textContent = $('repeatSuggestions').childElementCount ? '' : count === null ? 'Сначала укажите мерки.' : `Нет подходящих для ${count} п. (от 2 до 32).`;
  renderStitchSuggestions(count, placement.width);
  renderSizes('rowRepeatSuggestions', invalidPlacement ? null : rows, 24, state.patternRows, size => `Раппорт высотой ${size} р.`, size => applyPatternSize(state.patternCols, size));
  if (rows !== null && rows > 0 && !invalidPlacement) {
    $('rowSuggestionNote').textContent = $('rowRepeatSuggestions').childElementCount ? '' : `Нет подходящих для ${rows} р. (от 2 до 24).`;
  } else {
    $('rowSuggestionNote').textContent = invalidPlacement ? 'Проверьте отступ и число повторов.' : rows === 0 && placement.offset ? 'После отступа не осталось рядов.' : rows === 0 ? 'Над подворотом меньше одного ряда.' : state.brim === 'no' ? 'Укажите число рядов.' : 'Укажите ряды, высоту и подворот.';
  }
  updateMessages();
  queueMicrotask(markChangedResults);
}
function plural(number, one, few, many) {
  const tens = number % 100, ones = number % 10;
  return ones === 1 && tens !== 11 ? one : ones >= 2 && ones <= 4 && (tens < 12 || tens > 14) ? few : many;
}
function repeatsText(number) {
  return `${number} ${number < 100 ? plural(number, 'повтор', 'повтора', 'повторов') : 'повт.'}`;
}
// Says in words whether the repeat fits: in the notice above the grid and next to the hat.
function renderFit(invalidPlacement, count, rows, placement) {
  const around = {
    name: 'По кругу', total: count, size: state.patternCols, chosen: placement.width, unit: 'п.', missing: 'укажите обхват и плотность',
    extra: rest => `${rest} ${plural(rest, 'лишняя петля', 'лишние петли', 'лишних петель')}`,
    effect: 'на стыке рисунок собьётся', place: 'на стыке', value: $('repeats'), note: $('repeatNote')
  };
  const upward = {
    name: 'В высоту', total: rows, size: state.patternRows, chosen: placement.height, unit: 'р.', missing: 'укажите высоту, плотность и подворот',
    extra: rest => `${rest} ${plural(rest, 'лишний ряд', 'лишних ряда', 'лишних рядов')}`,
    effect: 'верхний повтор обрежется', place: 'сверху', value: $('rowRepeats'), note: $('rowRepeatNote')
  };
  const lines = [around, upward].map(side => {
    const {total, size, chosen} = side;
    let value = '—', note = '', line = `${side.name}: ${side.missing}`, tone = '';
    if (!invalidPlacement && total !== null) {
      const fits = Math.floor(total / size), rest = total % size;
      value = repeatsText(chosen === null ? fits : Math.min(chosen, fits));
      if (total === 0) {
        tone = 'warn'; note = 'Нет места для узора'; line = `${side.name}: для узора не осталось места`;
      } else if (chosen !== null && chosen > fits) {
        tone = 'warn'; note = `Задано ${chosen}: не помещаются`; line = `${side.name}: задано ${repeatsText(chosen)}, целиком помещается ${fits}`;
      } else if (chosen !== null) {
        tone = 'ok'; note = `${chosen * size} из ${total} ${side.unit}, дальше однотонно`; line = `${side.name}: ${repeatsText(chosen)}, дальше однотонно`;
      } else if (rest) {
        tone = 'warn'; note = `+ ${side.extra(rest)} ${side.place}`; line = `${side.name}: ${side.extra(rest)} — ${side.effect}`;
      } else {
        tone = 'ok'; note = 'Без остатка'; line = `${side.name}: ровно ${repeatsText(fits)}`;
      }
    }
    side.value.textContent = value; side.note.textContent = note; side.note.className = tone;
    return {line, tone};
  });
  const tones = lines.map(({tone}) => tone);
  const tone = tones.includes('warn') ? 'warn' : tones.includes('') ? '' : 'ok';
  const title = invalidPlacement ? 'Проверьте отступ и число повторов' : tone === 'warn' ? 'Узор не укладывается: подберите размер слева' : tone === 'ok' ? 'Узор укладывается ровно' : 'Пока нельзя проверить, уложится ли узор';
  const shown = [title, ...(invalidPlacement ? [] : lines.map(({line, tone}) => `${{warn: '! ', ok: '✓ '}[tone] || ''}${line}`))];
  const notice = $('fitNotice');
  notice.className = `fit-notice ${tone}`.trim();
  // A live region: rewrite it only when the words change.
  if ([...notice.children].map(el => el.textContent).join('\n') === shown.join('\n')) return;
  notice.replaceChildren(...shown.map((text, i) => {
    const el = document.createElement(i ? 'p' : 'strong'); el.textContent = text; return el;
  }));
}
function renderSizes(listId, total, limit, current, label, choose) {
  const list = $(listId), focused = list.contains(document.activeElement);
  list.replaceChildren();
  for (let size = 2; total && size <= limit; size++) {
    if (total % size !== 0) continue;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'repeat-choice'; button.textContent = size;
    button.setAttribute('aria-label', label(size)); button.setAttribute('aria-pressed', String(size === current));
    button.addEventListener('click', () => choose(size));
    list.append(button);
  }
  if (focused) (list.querySelector('[aria-pressed=true]') || list.firstChild)?.focus();
}
function setStitches(value) {
  $('stitches').value = value; $('stitches').dispatchEvent(new Event('input'));
}
$('stitchesAuto').addEventListener('click', () => setStitches(''));
// Offers the closest stitch counts that hold whole repeats of the current width.
function renderStitchSuggestions(count, chosenWidth) {
  const list = $('stitchSuggestions'), size = state.patternCols; list.replaceChildren();
  const exact = count !== null && count % size === 0;
  if (count !== null && chosenWidth === null && !exact) {
    const lower = Math.floor(count / size) * size;
    [lower, lower + size].filter(value => value >= Math.max(8, size) && value <= 300)
      .sort((a, b) => Math.abs(a - count) - Math.abs(b - count))
      .forEach(value => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'repeat-choice'; button.textContent = `${value} п. — ${repeatsText(value / size)}`;
        button.addEventListener('click', () => setStitches(value));
        list.append(button);
      });
  }
  $('stitchNote').textContent = list.childElementCount ? '' : count === null ? 'Сначала укажите мерки.' : exact ? `✓ ${count} п. — ровно ${repeatsText(count / size)}` : chosenWidth !== null ? 'Не нужно: число повторов задано.' : 'Нет подходящих от 8 до 300 п.';
}
function showSizeError() {
  const wrong = ['patternCols','patternRows'].filter(id => {
    $(id).setAttribute('aria-invalid', String(!valid(id)));
    return !valid(id);
  });
  $('gridError').textContent = wrong.length ? 'Введите размер раппорта: от 2 до 32 петель и от 2 до 24 рядов.' : '';
  updateMessages();
}
function resizeGrid(cols, rows) {
  const next = Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => {
    const oldY = state.patternRows - rows + y;
    return oldY >= 0 && oldY < state.patternRows && x < state.patternCols ? state.cells[oldY][x] : 0;
  }));
  state.patternCols = cols; state.patternRows = rows; state.cells = next;
}
function applyPatternSize(cols, rows) {
  const removesDrawing = state.cells.some((row, y) => row.some((cell, x) => cell !== 0 && (x >= cols || y < state.patternRows - rows)));
  if (state.patternLocked && removesDrawing) {
    $('patternCols').value = state.patternCols; $('patternRows').value = state.patternRows;
    $('gridError').textContent = 'Размер удалит часть защищённого рисунка. Сначала снимите защиту.'; updateMessages();
    return;
  }
  $('gridError').textContent = '';
  $('patternCols').value = cols; $('patternRows').value = rows; showSizeError();
  if (cols === state.patternCols && rows === state.patternRows) return;
  rememberPattern();
  if (state.patternPreset && !state.patternLocked) {
    state.cells = generatePattern(state.patternPreset, cols, rows);
    state.patternCols = cols; state.patternRows = rows;
  } else {
    resizeGrid(cols, rows);
  }
  renderGrid(); renderPreview(); renderCalculations(); save();
}
fields.forEach(id => $(id).addEventListener('input', () => {
  const el = $(id);
  if (id === 'patternCols' || id === 'patternRows') {
    if (valid('patternCols') && valid('patternRows')) showSizeError();
    return;
  }
  typingField = document.activeElement === el ? id : '';
  if (['patternOffset','repeatHeight','repeatWidth'].includes(id)) {
    const optionalEmpty = id !== 'patternOffset' && el.value === '' && !el.validity.badInput;
    if (!optionalEmpty && !valid(id)) { renderCalculations(); renderPreview(); return; }
    state[id] = optionalEmpty ? '' : Number(el.value);
    renderCalculations(); renderPreview(); save();
    return;
  }
  // A manual stitch count ignores these two, so editing them means "calculate again".
  if (['headCircumference','stretch'].includes(id) && valid(id)) { $('stitches').value = ''; state.stitches = ''; }
  if (id === 'hatRows') state.heightSource = 'rows';
  if (id === 'hatHeight') state.heightSource = 'cm';
  if (['maker','yarn','composition','hatStyle','brim'].includes(id)) state[id] = el.value;
  else state[id] = valid(id) ? Number(el.value) : '';
  if (['hatRows','hatHeight','gaugeRows','swatchNeedle','needleSize'].includes(id)) syncHeight();
  renderCalculations(); renderPreview(); save();
}));
['patternCols','patternRows'].forEach(id => $(id).addEventListener('change', () => {
  showSizeError();
  if (valid('patternCols') && valid('patternRows')) applyPatternSize(Number($('patternCols').value), Number($('patternRows').value));
}));
let focusedRelation = '', hoveredRelation = '', hoverTimer = 0;
// sources take part in the calculation, results change when the field does.
function relations(id) {
  const manual = $('stitches').value !== '', rowsFirst = state.heightSource === 'rows';
  const needles = ['swatchNeedle','needleSize'];
  const measured = ['headCircumference','stretch','gaugeStitches', ...needles];
  const brim = state.brim === 'no' ? [] : ['brimHeight'], brimResult = brim.length ? ['summaryBrim'] : [];
  const rowSources = ['hatRows', ...brim, 'patternOffset', 'patternRows', 'repeatHeight'];
  const width = ['calculatedStitches','circumference','repeats'];
  const needleRelation = [
    ['gaugeStitches','gaugeRows', ...needles],
    [...(manual ? ['circumference'] : width), ...(rowsFirst ? ['hatHeight'] : ['hatRows','height']), 'rowRepeats', ...(rowsFirst ? brimResult : [])]
  ];
  return {
    yarnSearch: [[], ['swatchNeedle','needleSize','gaugeStitches','gaugeRows']],
    swatchNeedle: needleRelation,
    needleSize: needleRelation,
    headCircumference: [measured, width],
    stretch: [measured, width],
    gaugeStitches: manual ? [['stitches', ...needles], ['circumference']] : [measured, width],
    stitches: [['gaugeStitches', ...needles], width],
    hatHeight: [['gaugeRows', ...needles], ['hatRows','height','rowRepeats', ...brimResult]],
    hatRows: [['gaugeRows', ...needles], ['hatHeight','height','rowRepeats', ...brimResult]],
    gaugeRows: rowsFirst ? [['hatRows', ...needles], ['hatHeight','rowRepeats', ...brimResult]] : [['hatHeight', ...needles], ['hatRows','height','rowRepeats']],
    brim: [brim.length ? ['brimHeight','hatHeight'] : [], ['summaryBrim','rowRepeats']],
    brimHeight: [['hatHeight'], ['summaryBrim','rowRepeats']],
    patternCols: [['calculatedStitches','repeatWidth'], ['repeats']],
    repeatWidth: [['calculatedStitches','patternCols'], ['repeats']],
    patternRows: [rowSources, ['rowRepeats']],
    repeatHeight: [rowSources, ['rowRepeats']],
    patternOffset: [rowSources, ['rowRepeats']],
    calculatedStitches: [manual ? ['stitches'] : measured, []],
    circumference: [manual ? ['stitches','gaugeStitches', ...needles] : measured, []],
    height: [rowsFirst ? ['hatRows'] : ['hatHeight','gaugeRows', ...needles], []],
    repeats: [['calculatedStitches','patternCols','repeatWidth'], []],
    rowRepeats: [rowSources, []],
    summaryBrim: [[...brim, 'hatHeight'], []]
  }[id] || [[], []];
}
function relationBox(id) { return fields.includes(id) ? $(id).closest('label') : $(id).parentElement; }
function showRelations(id) {
  helpField = id; updateMessages();
  const roles = ['relation-active', 'relation-source', 'relation-result'];
  document.querySelectorAll(roles.map(role => `.${role}`).join()).forEach(el => el.classList.remove(...roles));
  if (!id) return;
  const mark = (target, role) => {
    if (target === id && role !== 'relation-active') return;
    const box = relationBox(target), details = box.closest('details:not([open])');
    box.classList.add(role);
    if (details) details.querySelector('summary').classList.add(role);
  };
  const [sources, results] = relations(id);
  sources.forEach(source => mark(source, 'relation-source'));
  results.forEach(result => mark(result, 'relation-result'));
  mark(id, 'relation-active');
}
// The short delay keeps the panel calm while the pointer only passes over it.
function hoverRelation(id) {
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => { hoveredRelation = id; showRelations(hoveredRelation || focusedRelation); }, 120);
}
[...fields, ...resultIds].forEach(id => {
  const box = relationBox(id);
  box.addEventListener('pointerenter', event => { if (['mouse','pen'].includes(event.pointerType)) hoverRelation(id); });
  box.addEventListener('pointerleave', event => { if (['mouse','pen'].includes(event.pointerType)) hoverRelation(''); });
});
fields.forEach(id => {
  $(id).addEventListener('focus', () => { focusedRelation = id; showRelations(id); });
  $(id).addEventListener('blur', () => { focusedRelation = ''; showRelations(hoveredRelation); });
  // Typing matters more than a resting pointer.
  $(id).addEventListener('input', () => {
    if (focusedRelation) { clearTimeout(hoverTimer); hoveredRelation = ''; }
    showRelations(focusedRelation || hoveredRelation);
  });
});
// Yarn search: picking a yarn fills the needles and the gauge printed on its label.
const yarns = yarnBrands.flatMap(({brand, alias, yarns}) => yarns.map(([name, from, to, stitches, rows]) => (
  {brand, name, from, to, stitches, rows, words: searchable(`${brand} ${name} ${alias}`)}
)));
let yarnOptions = [], yarnCursor = -1;
function searchable(text) { return text.toLowerCase().replaceAll('ё', 'е').normalize('NFD').replace(/[\u0300-\u0305]/g, ''); }
function chosenYarn() { return yarns.find(({brand, name}) => brand === state.maker && name === state.yarn); }
function showYarn() { $('yarnSearch').value = [state.maker, state.yarn].filter(Boolean).join(' '); }
function needleRange({from, to}) { return `${[...new Set([from, to])].map(size => size.toLocaleString('ru-RU')).join('–')} мм`; }
function yarnGauge({stitches, rows}) { return `${stitches.toLocaleString('ru-RU')} п. × ${rows.toLocaleString('ru-RU')} р.`; }
function closeYarns() {
  const list = $('yarnList');
  if (list.matches(':popover-open')) list.hidePopover();
  $('yarnSearch').setAttribute('aria-expanded', 'false'); $('yarnSearch').removeAttribute('aria-activedescendant');
  yarnCursor = -1;
}
function openYarns(query) {
  const list = $('yarnList'), field = $('yarnSearch'), words = searchable(query).split(/\s+/).filter(Boolean);
  yarnOptions = yarns.filter(yarn => words.every(word => yarn.words.includes(word)));
  list.replaceChildren(...yarnOptions.map((yarn, i) => {
    const option = document.createElement('li'), name = document.createElement('strong'), details = document.createElement('span');
    option.id = `yarn${i}`; option.setAttribute('role', 'option'); option.setAttribute('aria-selected', 'false');
    name.textContent = `${yarn.brand} ${yarn.name}`; details.textContent = `${needleRange(yarn)}, ${yarnGauge(yarn)}`;
    option.append(name, ' ', details);
    option.addEventListener('click', () => chooseYarn(yarn));
    return option;
  }));
  if (!yarnOptions.length) {
    const empty = document.createElement('li');
    empty.className = 'empty'; empty.setAttribute('role', 'option'); empty.setAttribute('aria-disabled', 'true');
    empty.textContent = 'Этой пряжи нет в списке. Впишите спицы и плотность с этикетки.';
    list.append(empty);
  }
  if (!list.matches(':popover-open')) list.showPopover();
  const box = field.getBoundingClientRect();
  list.style.top = `${box.bottom + 4}px`; list.style.left = `${box.left}px`;
  list.style.maxHeight = `${Math.max(120, Math.min(320, innerHeight - box.bottom - 16))}px`;
  list.scrollTop = 0;
  field.setAttribute('aria-expanded', 'true');
  moveYarnCursor(words.length && yarnOptions.length ? 0 : -1);
}
function moveYarnCursor(index) {
  const options = $('yarnList').querySelectorAll('[aria-selected]');
  options.forEach((option, i) => option.setAttribute('aria-selected', String(i === index)));
  yarnCursor = index;
  if (index < 0) { $('yarnSearch').removeAttribute('aria-activedescendant'); return; }
  $('yarnSearch').setAttribute('aria-activedescendant', options[index].id);
  options[index].scrollIntoView({block: 'nearest'});
}
function chooseYarn(yarn) {
  // Half-millimetre sizes are the ones actually sold.
  const needle = yarn.from === yarn.to ? yarn.from : Math.round(yarn.from + yarn.to) / 2;
  // A manual stitch count was meant for the previous gauge.
  Object.assign(state, {maker: yarn.brand, yarn: yarn.name, swatchNeedle: needle, needleSize: needle, gaugeStitches: yarn.stitches, gaugeRows: yarn.rows, stitches: ''});
  ['maker','yarn','swatchNeedle','needleSize','gaugeStitches','gaugeRows','stitches'].forEach(id => { $(id).value = state[id]; });
  showYarn(); closeYarns(); syncHeight(); renderCalculations(); renderPreview(); save();
}
$('yarnSearch').addEventListener('input', () => openYarns($('yarnSearch').value));
$('yarnSearch').addEventListener('click', () => { if (!$('yarnList').matches(':popover-open')) openYarns(''); });
$('yarnSearch').addEventListener('focus', () => { $('yarnSearch').select(); focusedRelation = 'yarnSearch'; showRelations(focusedRelation); });
$('yarnSearch').addEventListener('blur', () => { closeYarns(); showYarn(); focusedRelation = ''; showRelations(hoveredRelation); });
$('yarnSearch').addEventListener('keydown', e => {
  const open = $('yarnList').matches(':popover-open'), step = {ArrowDown: 1, ArrowUp: -1}[e.key];
  if (step) {
    e.preventDefault();
    if (!open) openYarns('');
    if (yarnOptions.length) moveYarnCursor(yarnCursor < 0 && step < 0 ? yarnOptions.length - 1 : (yarnCursor + step + yarnOptions.length) % yarnOptions.length);
  } else if (e.key === 'Enter' && open && yarnCursor >= 0) { e.preventDefault(); chooseYarn(yarnOptions[yarnCursor]); }
  else if (e.key === 'Escape' && open) { e.preventDefault(); closeYarns(); showYarn(); }
});
// Keep the focus in the field while the list is clicked or scrolled.
$('yarnList').addEventListener('pointerdown', e => e.preventDefault());
$('yarnList').addEventListener('mousedown', e => e.preventDefault());
document.querySelector('.settings-scroll').addEventListener('scroll', closeYarns);
window.addEventListener('resize', closeYarns);
['maker','yarn'].forEach(id => $(id).addEventListener('input', showYarn));
function generatePattern(kind, cols, rows) {
  const cells = Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => {
    if (kind === 'checker') return (Math.floor(x * 2 / cols) + Math.floor(y * 2 / rows)) % 2;
    if (kind === 'zigzag') {
      const wave = (1 - Math.abs(2 * ((x + 0.5) / cols) - 1)) * (rows - 1);
      return Math.abs(y - wave) < 1 ? 1 : 0;
    }
    if (kind === 'stripes') return y < rows / 2 ? 1 : 0;
    if (kind === 'vertical') return x < cols / 2 ? 1 : 0;
    if (kind === 'diagonal') return ((x / cols + y / rows) % 1) < 0.5 ? 1 : 0;
    const nx = (x + 0.5) / cols * 2 - 1;
    const ny = (y + 0.5) / rows * 2 - 1;
    if (kind === 'dots') return [-0.5, 0.5].some(center => Math.hypot(nx - center, ny - center) < 0.34) ? 1 : 0;
    if (kind === 'cross') return Math.abs(nx) < 0.25 || Math.abs(ny) < 0.25 ? 1 : 0;
    if (kind === 'heart') {
      const side = Math.abs(nx);
      if (ny < -0.25) return ((side - 0.46) / 0.46) ** 2 + ((ny + 0.25) / 0.7) ** 2 < 1 ? 1 : 0;
      return side < 0.92 * (0.95 - ny) / 1.2 ? 1 : 0;
    }
    const radius = Math.hypot(nx, ny), angle = Math.atan2(ny, nx);
    if (kind === 'snowflake') {
      const line = Math.min(Math.abs(nx), Math.abs(ny), Math.abs(Math.abs(nx) - Math.abs(ny)));
      const branches = Math.abs(Math.abs(nx) + Math.abs(ny) - 0.75) < 0.12;
      return radius < 0.85 && (line < 0.12 || (branches && Math.max(Math.abs(nx), Math.abs(ny)) > 0.28)) ? 1 : 0;
    }
    if (kind === 'star') return radius < 0.48 + 0.22 * Math.cos(5 * angle + Math.PI / 2) ? 1 : 0;
    if (kind === 'leaf') {
      if (Math.abs(nx) > 0.7 * (1 - Math.abs(ny))) return 0;
      return Math.abs(nx) < 0.12 ? 2 : 1;
    }
    if (kind === 'fir') {
      if (ny > 0.55) return Math.abs(nx) < 0.13 && ny < 0.9 ? 2 : 0;
      const level = ((ny + 1) * 2.5) % 1;
      return ny > -0.85 && Math.abs(nx) < (0.25 + (ny + 1) * 0.3) * (0.5 + level * 0.5) ? 1 : 0;
    }
    if (kind === 'flower') {
      if (radius < 0.18) return 2;
      return radius < 0.40 + 0.22 * Math.cos(6 * angle) ? 1 : 0;
    }
    if (kind === 'braid') {
      const curve = 0.42 * Math.sin((ny + 1) * Math.PI);
      if (Math.abs(nx - curve) < 0.17) return 1;
      return Math.abs(nx + curve) < 0.17 ? 2 : 0;
    }
    if (kind === 'waves') return Math.abs(ny - 0.45 * Math.sin(nx * Math.PI)) < 0.18 ? 1 : 0;
    if (kind === 'rosette') {
      if (radius < 0.18) return 2;
      return radius < 0.65 && (Math.abs(nx) < 0.15 || Math.abs(ny) < 0.15 || Math.abs(Math.abs(nx) - Math.abs(ny)) < 0.14) ? 1 : 0;
    }
    const dx = Math.abs((x + 0.5) / cols - 0.5) * 2;
    const dy = Math.abs((y + 0.5) / rows - 0.5) * 2;
    return dx + dy < 0.75 ? 1 : 0;
  }));
  if (cells.every(row => row.every(cell => cell === cells[0][0]))) {
    return Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => (x + y) % 2));
  }
  return cells;
}
function renderPresets() {
  const list = $('patternPresets'), ns = 'http://www.w3.org/2000/svg';
  const scrolled = list.scrollLeft;
  list.replaceChildren();
  presets.forEach(([kind, name]) => {
    const label = document.createElement('label');
    label.className = 'preset';
    const input = document.createElement('input');
    input.type = 'radio'; input.name = 'patternPreset'; input.value = kind; input.checked = kind === state.patternPreset;
    input.disabled = state.patternLocked;
    input.addEventListener('click', () => {
      if (state.patternLocked) return;
      const next = generatePattern(kind, state.patternCols, state.patternRows);
      if (kind === state.patternPreset && next.every((row, y) => row.every((cell, x) => cell === state.cells[y][x]))) return;
      rememberPattern();
      state.patternPreset = kind;
      state.cells = next;
      renderGrid(false); renderPreview(); save();
    });
    const content = document.createElement('span'); content.className = 'preset-content';
    const preview = document.createElementNS(ns, 'svg');
    preview.setAttribute('viewBox', `0 0 ${state.patternCols} ${state.patternRows}`);
    preview.setAttribute('aria-hidden', 'true');
    preview.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    preview.style.backgroundColor = state.colors[0];
    generatePattern(kind, state.patternCols, state.patternRows).forEach((row, y) => row.forEach((color, x) => {
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', x); rect.setAttribute('y', y);
      rect.setAttribute('width', 1); rect.setAttribute('height', 1);
      rect.setAttribute('fill', state.colors[color]); preview.append(rect);
    }));
    const title = document.createElement('span'); title.textContent = name;
    content.append(preview, title); label.append(input, content); list.append(label);
  });
  list.scrollLeft = scrolled;
}
$('clear').addEventListener('click', () => {
  if (state.patternLocked || (!state.patternPreset && state.cells.every(row => row.every(cell => cell === 0)))) return;
  rememberPattern();
  state.patternPreset = '';
  state.cells = Array.from({length:state.patternRows}, () => Array(state.patternCols).fill(0)); renderGrid(); renderPreview(); save();
});
$('patternLock').addEventListener('click', () => {
  state.patternLocked = !state.patternLocked;
  showSizeError();
  updatePatternControls(); renderPresets(); save();
});
$('undoPattern').addEventListener('click', () => {
  const previous = patternHistory.pop();
  if (!previous) return;
  Object.assign(state, previous);
  $('patternCols').value = state.patternCols; $('patternRows').value = state.patternRows;
  showSizeError();
  updatePatternControls(); renderGrid(); renderPreview(); renderCalculations(); save();
});
// Key codes, not characters: shortcuts work in any keyboard layout.
document.addEventListener('keydown', e => {
  // Text fields keep their digits and the browser's own undo.
  if (e.shiftKey || e.altKey || e.target.matches('select, input:not([type=range]):not([type=radio]):not([type=color])')) return;
  const command = e.ctrlKey || e.metaKey, color = e.code.match(/^(?:Digit|Numpad)([1-4])$/);
  if (command && e.code === 'KeyZ') { e.preventDefault(); $('undoPattern').click(); }
  if (!command && color) { e.preventDefault(); selectColor(color[1] - 1); }
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('undoKey').textContent = '⌘Z';
$('reset').addEventListener('click', () => { if (state.patternLocked || !confirm('Начать новый проект? Текущий рисунок и данные будут заменены.')) return; state = {...defaults, colors:[...defaults.colors], cells:example(defaults.patternCols, defaults.patternRows)}; active = 1; patternHistory.length = 0; setFields(); syncHeight(); showSizeError(); updatePatternControls(); renderPalette(); renderGrid(); renderCalculations(); renderPreview(); save(); });
setFields(); syncHeight(); updatePatternControls(); renderPalette(); renderGrid(); renderCalculations(); renderPreview();
