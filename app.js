'use strict';
const STORAGE = 'petelka-project-v1';
const defaults = { name: '', stitches: '', hatRows: 60, hatHeight: 20, heightSource: 'cm', gaugeStitches: 22, gaugeRows: 30, headCircumference: 56, swatchNeedle: 4, needleSize: 4, hatStyle: '', brim: 'yes', brimHeight: 5, stretch: 10, patternCols: 16, patternRows: 12, patternPreset: '', patternOffset: 0, repeatHeight: '', repeatWidth: '', fill: true, crown: 'no', crownHeight: 6, maker: '', yarn: '', composition: '', length: '', weight: '', colors: ['#faf8f3', '#2a2b2f', '#b3343c', '#b7bcc3', '#b08a66', '#c9703a', '#c79f3f', '#3a6b56', '#3f8a8f', '#a9d3ea', '#2b4a6b', '#6a4a86'], palette: 13 };
// Starting colours of earlier versions; a project that never changed them gets the current ones.
const oldDefaultColors = ['#f5f0e2,#344f57,#d5836a,#a8b9a3', '#ffffff,#0b2545,#ff9078,#7ad0ff', '#ffffff,#2b4a6b,#eda08a,#a9d3ea', '#faf8f3,#2a2b2f,#b3343c,#b9bec5'];
// Later starting palettes by the `palette` number of the project; the nine colors had no number yet.
const nineColors = '#faf8f3,#2a2b2f,#b3343c,#b7bcc3,#7f848c,#d8c4a0,#2b4a6b,#3a6b56,#c79f3f';
const oldPalettes = {9: nineColors, 12: `${nineColors},#8c2a3a,#a9d3ea,#6b4a35`};
const $ = id => document.getElementById(id);
// The drawing of a new project: diamonds between two dotted lines, two of them at 16 × 12.
function example(cols, rows) {
  const cells = Array.from({length: rows}, () => Array(cols).fill(0));
  const part = cols / Math.max(1, Math.round(cols / rows * 1.5)), scale = Math.min(part / 8, rows / 12), middle = Math.floor(rows / 2), edge = Math.floor(rows / 6);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const dx = Math.abs((x + 0.5) % part - part / 2) / scale, dy = Math.abs(y - middle) / scale;
    if ((y === edge || y === rows - 1 - edge) && x % 2 === 0 && x < cols - cols % 2) cells[y][x] = 2;
    if (dx + dy < 3.4) cells[y][x] = dy < 0.5 && dx < 1 ? 2 : 1;
  }
  return cells;
}
let state = {...defaults, colors: [...defaults.colors], cells: example(defaults.patternCols, defaults.patternRows)};
let active = 1, drawing = false, strokeRecorded = false;
const patternHistory = [];
// Saved with the project and shown together in the yarn field.
const yarnKeys = ['maker','yarn'], MAX_YARN = 100;
const fields = ['stitches','hatRows','hatHeight','gaugeStitches','gaugeRows','headCircumference','swatchNeedle','needleSize','hatStyle','brim','brimHeight','stretch','patternCols','patternRows','patternOffset','repeatHeight','repeatWidth','crownHeight','composition','length','weight'];
const MIN_COLORS = 4, MAX_COLORS = 16;
function drawingValid(saved) {
  const size = (value, max) => Number.isInteger(value) && value >= 2 && value <= max;
  return !!saved && Array.isArray(saved.colors) && saved.colors.length >= MIN_COLORS && saved.colors.length <= MAX_COLORS && saved.colors.every(c => /^#[0-9a-f]{6}$/i.test(c))
    && size(saved.patternCols, 32) && size(saved.patternRows, 24) && Array.isArray(saved.cells) && saved.cells.length === saved.patternRows
    && saved.cells.every(row => Array.isArray(row) && row.length === saved.patternCols && row.every(n => Number.isInteger(n) && n >= 0 && n < saved.colors.length));
}
// Field limits come from the inputs; setFields() later replaces the values probed here.
function savedFieldValid(id, value) {
  if (yarnKeys.includes(id)) return typeof value === 'string' && value.length <= MAX_YARN;
  const el = $(id);
  if (value === '') return id !== 'patternOffset';
  if (el.tagName === 'SELECT') return [...el.options].some(option => option.value === value);
  if (el.type === 'text') return typeof value === 'string' && value.length <= el.maxLength;
  if (typeof value !== 'number') return false;
  el.value = value;
  return valid(id);
}
const MAX_NAME = 60;
// Turns saved data into a project; wrong values are dropped one by one.
function projectFrom(saved) {
  const project = {...structuredClone(defaults), hatRows: '', hatHeight: '', heightSource: 'rows', gaugeStitches: '', gaugeRows: '', headCircumference: '', swatchNeedle: '', needleSize: '', colors: [...saved.colors], cells: saved.cells.map(row => [...row])};
  const present = [...fields, ...yarnKeys].filter(id => Object.hasOwn(saved, id));
  const accepted = present.filter(id => savedFieldValid(id, saved[id]));
  accepted.forEach(id => { project[id] = saved[id]; });
  // Older projects had one needle size, and the sample gauge is for 4 mm needles.
  if (!Object.hasOwn(saved, 'swatchNeedle')) {
    if (project.needleSize === '' && project.gaugeStitches === defaults.gaugeStitches && project.gaugeRows === defaults.gaugeRows) project.needleSize = defaults.needleSize;
    project.swatchNeedle = project.needleSize;
  }
  // Older projects could leave the brim unset; it was drawn as a brim.
  if (project.brim === '') project.brim = 'yes';
  // Before the switch existed, a chosen number of copies left the rest plain.
  project.fill = typeof saved.fill === 'boolean' ? saved.fill : !project.repeatWidth && !project.repeatHeight;
  if (['yes','no'].includes(saved.crown)) project.crown = saved.crown;
  if (['cm','rows'].includes(saved.heightSource)) project.heightSource = saved.heightSource;
  if (presets.some(([kind]) => kind === saved.patternPreset)) project.patternPreset = saved.patternPreset;
  if (typeof saved.name === 'string') project.name = saved.name.slice(0, MAX_NAME);
  return {project, damaged: accepted.length < present.length};
}
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE));
  if (drawingValid(saved)) {
    const {project, damaged} = projectFrom(saved);
    state = project;
    if (oldDefaultColors.includes(state.colors.slice(0, 4).join())) {
      // Colors added by hand keep their places.
      state.colors = defaults.colors.map((color, i) => i < 4 ? color : state.colors[i] ?? color);
    } else if (state.colors.join() === oldPalettes[saved.palette ?? 9]) {
      // Colors used in the drawing stay; only the unused ones are renewed.
      const used = new Set(state.cells.flat()), kept = state.colors.map((color, i) => used.has(i) ? color : null);
      const fresh = defaults.colors.filter(color => !kept.includes(color));
      state.colors = defaults.colors.map((_, i) => kept[i] ?? fresh.shift());
    }
    if (damaged) setSaved(t('Some saved settings were damaged and reset. Check the measurements'), true);
  } else if (saved !== null) {
    setSaved(t('The saved project could not be read'), true);
  }
} catch (error) { setSaved(t('The saved project could not be read'), true); }
function setSaved(text, problem = false) {
  const saved = $('saved');
  if (saved.textContent !== text) saved.textContent = text;
  saved.classList.toggle('problem', problem);
}
function save() {
  hideToast();
  try { localStorage.setItem(STORAGE, JSON.stringify(state)); setSaved(t('■ Saved on this device')); }
  catch (error) { setSaved(t('The project could not be saved on this device'), true); }
}
// Nothing asks for a confirmation: the action happens, and this line offers to take it back.
let toastTimer = 0, toastUndo = null;
function showToast(text, undo = undoLast) {
  toastUndo = undo;
  $('toastText').textContent = text; $('toastUndo').hidden = !undo;
  $('toast').classList.add('shown'); $('toast').inert = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function wait() {
    if ($('toast').matches(':hover, :focus-within')) toastTimer = setTimeout(wait, 2000);
    else hideToast();
  }, 8000);
}
function hideToast() {
  clearTimeout(toastTimer);
  $('toast').classList.remove('shown'); $('toast').inert = true; toastUndo = null;
}
function calmMotion() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
function setFields() { fields.forEach(id => { $(id).value = state[id]; }); showSwitches(); showYarn(); }
function showSwitches() {
  $('fillHat').checked = state.fill;
  document.querySelectorAll('input[name=crown]').forEach(input => { input.checked = input.value === state.crown; });
}
function valid(id) {
  const el = $(id);
  return el.value !== '' && el.validity.valid && Number.isFinite(Number(el.value));
}
const checkedFields = ['headCircumference','hatHeight','hatRows','gaugeStitches','gaugeRows','stretch','swatchNeedle','needleSize','stitches','length','weight'];
let typingField = '', helpField = '';
const resultIds = ['calculatedStitches','circumference','height','repeats','rowRepeats','beforeCrown'];
function fieldError(id) {
  const el = $(id);
  if (valid(id)) return '';
  if (el.value === '' && !el.validity.badInput) {
    if (id === 'stretch') return t('Enter the stretch: 0 if you do not need any');
    return id === 'hatHeight' && $('hatRows').value === '' && !$('hatRows').validity.badInput ? t('Enter the hat height in centimeters or rows') : '';
  }
  const limit = value => Number(value).toLocaleString(locale());
  return t(el.step === 'any' ? 'A number from {min} to {max}' : 'A whole number from {min} to {max}', {min: limit(el.min), max: limit(el.max)});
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
  const status = names.length ? t('Check: {name}{rest}', {name: names[0], rest: names.length > 1 ? t(' and {n} more', {n: names.length - 1}) : ''}) : '';
  if ($('validation').textContent !== status) $('validation').textContent = status;
  const problems = checkedFields.map(id => [[id], $(id).closest('label').querySelector('.field-error')?.textContent]);
  problems.push(
    [['patternCols','patternRows'], $('gridError').textContent],
    [['brimHeight','brim'], $('brimError').textContent],
    [['crownHeight','beforeCrown'], $('crownError').textContent],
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
  if (!id) return t('Pick a field to see the calculation with your numbers and the related values.');
  if (id === 'yarnSearch') {
    const yarn = chosenYarn();
    return yarn ? t('Label: needles {needles}, {gauge} per 10 cm. Knit a swatch and correct the numbers.', {needles: needleRange(yarn), gauge: yarnGauge(yarn)}) : $(id).closest('label').querySelector('.hint').textContent;
  }
  if (!fields.includes(id)) return t('The highlighted values are the ones this result depends on.');
  if (['headCircumference','stretch'].includes(id) && valid('stitches')) return t('{n} st are set by hand now. A new value brings the calculation back.', {n: $('stitches').value});
  if (['swatchNeedle','needleSize'].includes(id)) {
    if (valid('swatchNeedle') !== valid('needleSize')) return t(valid('needleSize') ? 'Enter the swatch needles too: without them the size changes nothing.' : 'Enter the hat needles too: without them the size changes nothing.');
    if (needlesDiffer()) return t('An estimate: every yarn and knitter differs. A new swatch is more exact.');
  }
  return $(id).closest('label').querySelector('.hint')?.textContent || '';
}
// A formula is a list of plain strings and [text, ids] terms; the last term is the result.
function formula(id) {
  const manual = $('stitches').value !== '';
  const number = (value, digits = 3) => value.toLocaleString(locale(), {maximumFractionDigits: digits});
  const value = field => Number($(field).value);
  const equals = (exact, shown) => Math.abs(exact - shown) < 1e-6 ? ' = ' : ' ≈ ';
  const needles = needlesDiffer() ? ['swatchNeedle','needleSize'] : [];
  const perCm = (field, unit) => [`${number(gauge(field) / 10, needles.length ? 2 : 3)} ${unit}/${t('cm')}`, [field, ...needles]];
  const count = stitchCount(), ratio = brimRatio();
  if (['swatchNeedle','needleSize'].includes(id)) {
    if (!needles.length || !valid('gaugeStitches') || !valid('gaugeRows')) return null;
    return [[`${number(value('gaugeStitches'))} ${t('st')} × ${number(value('gaugeRows'))} ${t('r')}`, ['gaugeStitches','gaugeRows']], ' → ', [`${number(gauge('gaugeStitches'), 1)} ${t('st')} × ${number(gauge('gaugeRows'), 1)} ${t('r')}`, []], ` ${t('per 10 cm')}`];
  }
  if (['headCircumference','stretch'].includes(id) || (!manual && ['gaugeStitches','calculatedStitches'].includes(id))) {
    const exact = measuredStitches();
    if (Number.isNaN(exact)) return null;
    return [[`${number(value('headCircumference'))} ${t('cm')}`, ['headCircumference']], ' × ', [`${number(100 - value('stretch'))}%`, ['stretch']], ' × ', perCm('gaugeStitches', t('st')), equals(exact, Math.round(exact)), [`${Math.round(exact)} ${t('st')}`, []]];
  }
  if (['stitches','gaugeStitches','circumference'].includes(id)) {
    if (count === null || !valid('gaugeStitches')) return null;
    const exact = count / gauge('gaugeStitches') * 10;
    return [[`${count} ${t('st')}`, ['stitches']], ' ÷ ', perCm('gaugeStitches', t('st')), equals(exact, Number(exact.toFixed(1))), [`${number(exact, 1)} ${t('cm')}`, []]];
  }
  if (['hatHeight','hatRows','gaugeRows','height'].includes(id)) {
    if (!['hatHeight','hatRows','gaugeRows'].every(valid)) return null;
    const density = perCm('gaugeRows', t('r')), rows = value('hatRows'), cm = value('hatHeight');
    if (id === 'hatRows' || (id !== 'hatHeight' && state.heightSource === 'rows')) return [[`${rows} ${t('r')}`, ['hatRows']], ' ÷ ', density, equals(rows * 10 / gauge('gaugeRows'), cm), [`${number(cm)} ${t('cm')}`, []]];
    return [[`${number(cm)} ${t('cm')}`, ['hatHeight']], ' × ', density, equals(cm * gauge('gaugeRows') / 10, rows), [`${rows} ${t('r')}`, []]];
  }
  if (['brim','brimHeight'].includes(id)) {
    if (!ratio) return null;
    const percent = Number((ratio * 100).toFixed(1));
    return [[`${number(value('brimHeight'))} ${t('cm')}`, ['brim','brimHeight']], ' ÷ ', [`${number(value('hatHeight'))} ${t('cm')}`, ['hatHeight']], equals(ratio * 100, percent), [`${number(percent)}%`, []]];
  }
  if (['crownHeight','beforeCrown'].includes(id)) {
    const crown = crownPart();
    if (!crown || ratio === null || !valid('hatRows')) return null;
    const total = visiblePatternRows(value('hatRows'), ratio);
    return crown > total ? null : [[`${total} ${t('r')}`, ['hatRows']], ' − ', [`${crown} ${t('r')}`, ['crownHeight']], ' = ', [`${total - crown} ${t('r')}`, []]];
  }
  const placement = placementSettings();
  const repeats = (total, size, unit, chosen, sizeId, chosenId, totalTerm) => {
    if (total < 1 || chosen === undefined) return null;
    if (chosen !== null && state.fill && id === chosenId && chosen * size <= total) {
      const left = total - chosen * size;
      return [...totalTerm, ' ÷ ', [`${chosen}`, [chosenId]], ' = ', [`${size} ${unit}${left ? ` + ${left} ${unit}` : ''}`, []]];
    }
    if (chosen !== null) return [[`${chosen}`, [chosenId]], ' × ', [`${size} ${unit}`, [sizeId]], ' = ', [`${Math.min(total, chosen * size)} ${unit}`, []], t(' of {total}', {total})];
    const rest = total % size;
    return [...totalTerm, ' ÷ ', [`${size} ${unit}`, [sizeId]], ' = ', [`${Math.floor(total / size)} ${t('rep.')}${rest ? ` + ${rest} ${unit}` : ''}`, []]];
  };
  if (['patternCols','repeatWidth','repeats'].includes(id)) {
    return count === null ? null : repeats(count, state.patternCols, t('st'), placement.width, 'patternCols', 'repeatWidth', [[`${count} ${t('st')}`, []]]);
  }
  if (['patternRows','repeatHeight','patternOffset','rowRepeats'].includes(id)) {
    if (!valid('hatRows') || ratio === null || placement.offset === undefined) return null;
    const total = visiblePatternRows(value('hatRows'), ratio), crown = crownRows();
    if (crown === null) return null;
    const less = [[placement.offset, 'patternOffset'], [crown, 'crownHeight']].filter(([rows]) => rows).flatMap(([rows, source]) => [' − ', [`${rows}`, [source]]]);
    const term = less.length ? ['(', [`${total}`, ['hatRows']], ...less, `) ${t('r')}`] : [[`${total} ${t('r')}`, ['hatRows']]];
    return repeats(total - placement.offset - crown, state.patternRows, t('r'), placement.height, 'patternRows', 'repeatHeight', term);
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
// Briefly tints the values that a change has recalculated.
const shownResults = new Map();
function markChangedResults() {
  const first = shownResults.size === 0, calm = calmMotion();
  [...resultIds, 'hatHeight', 'hatRows', 'patternCols', 'patternRows'].forEach(id => {
    const el = $(id), text = el.value ?? el.parentElement.textContent, changed = shownResults.get(id) !== text;
    shownResults.set(id, text);
    if (first || !changed || calm || el === document.activeElement) return;
    (el.matches('input') ? el : el.parentElement).animate([{backgroundColor: 'var(--result)'}], {duration: 1100, easing: 'cubic-bezier(.4, 0, .2, 1)'});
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
      help.textContent = t('Enter a height from 0.1 to 3000 cm.');
    } else if (valid('hatHeight') && !valid('gaugeRows')) {
      help.textContent = t('Enter the row gauge to calculate the number of rows.');
    } else if (rows !== null && (rows < 1 || rows > 300)) {
      help.textContent = t('The result must be from 1 to 300 rows. Change the height or the gauge.');
    } else {
      help.textContent = t('Rows are calculated from the gauge and rounded. Extra length for the brim is not included.');
      help.classList.add('quiet');
    }
  } else {
    state.hatHeight = valid('hatRows') && valid('gaugeRows')
      ? Number((Number($('hatRows').value) * 10 / gauge('gaugeRows')).toFixed(2))
      : '';
    $('hatHeight').value = state.hatHeight;
    help.textContent = valid('hatRows') && !valid('gaugeRows')
      ? t('Enter the row gauge to calculate the height in centimeters.')
      : t('The height is calculated from the gauge. Extra length for brim and crown is not included.');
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
  if (!valid('brimHeight')) return t('Enter a brim height above zero.');
  if (!valid('hatHeight')) return t('Enter the hat height to calculate the brim.');
  if (Number($('brimHeight').value) >= Number($('hatHeight').value)) return t('The brim must be lower than the hat height.');
  return '';
}
function brimRatio() {
  if (state.brim === 'no') return 0;
  return brimError() ? null : Number($('brimHeight').value) / Number($('hatHeight').value);
}
// Rows kept plain for the decreases; null when they cannot be calculated.
// Rows of the part with decreases, and the rows the pattern leaves plain because of them.
function crownRows() { return state.crown === 'yes' ? crownPart() : 0; }
function crownPart() {
  return valid('crownHeight') && valid('gaugeRows') ? Math.ceil(Number($('crownHeight').value) * gauge('gaugeRows') / 10 - 1e-9) : null;
}
// The lowest hat of whole rows, in centimeters, that holds this many copies below the decreases.
function neededHeight(copies, offset) {
  const density = gauge('gaugeRows') / 10, needed = offset + copies * state.patternRows + crownRows();
  const brim = state.brim === 'no' ? 0 : Number($('brimHeight').value);
  for (let rows = needed; rows <= 300; rows++) {
    const height = Math.ceil(rows / density * 10 - 1e-6) / 10;
    if (height > brim && visiblePatternRows(Math.round(height * density), brim / height) >= needed) return height;
  }
  return null;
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
  if (light > 0.95) return t('white');
  if (light < 0.08) return t('black');
  const saturation = range / (1 - Math.abs(2 * light - 1));
  const shade = light < 0.35 ? 'dark {color}' : light > 0.72 ? 'light {color}' : '';
  if (saturation < 0.1) return shade ? t(shade, {color: t('gray')}) : t('gray');
  const hue = ((max === r ? (g - b) / range : max === g ? (b - r) / range + 2 : (r - g) / range + 4) * 60 + 360) % 360;
  if (light > 0.85 && hue >= 20 && hue < 70) return t('cream');
  if (light < 0.4 && hue >= 12 && hue < 45) return t('brown');
  if (light > 0.6 && saturation < 0.45 && hue >= 20 && hue < 50) return t('beige');
  const name = [[12, 'red'], [42, 'orange'], [68, 'yellow'], [165, 'green'], [200, 'teal'], [255, 'blue'], [295, 'purple'], [345, 'pink'], [361, 'red']].find(([limit]) => hue < limit)[1];
  const tint = shade || (saturation < 0.2 ? 'grayish {color}' : '');
  return tint ? t(tint, {color: t(name)}) : t(name);
}
function colorLabel(index) { return t('color {n}, {name}', {n: index + 1, name: colorName(state.colors[index])}); }
function showSwatch(index) {
  const swatch = $('palette').children[index], color = state.colors[index];
  const [r, g, b] = [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16));
  swatch.style.background = color;
  swatch.style.color = r * .299 + g * .587 + b * .114 > 140 ? '#1b2a41' : '#fff';
  swatch.setAttribute('aria-label', t('Draw with {color}', {color: colorLabel(index)}));
  if (index === active) $('editColor').setAttribute('aria-label', t('Change {color}', {color: colorLabel(index)}));
}
function selectColor(index) {
  active = Math.min(index, state.colors.length - 1);
  document.querySelectorAll('.swatch').forEach((swatch, i) => {
    swatch.classList.toggle('selected', i === active);
    swatch.setAttribute('aria-pressed', String(i === active));
  });
  showSwatch(active);
}
// A color chosen for drawing puts the eraser away.
function pickColor(index) { cancelShape(); if (tool === 'eraser') selectTool('pencil'); selectColor(index); }
function renderPalette() {
  $('palette').replaceChildren(...state.colors.map((color, i) => {
    const swatch = document.createElement('button');
    swatch.type = 'button'; swatch.className = 'swatch';
    swatch.textContent = i + 1; if (i < 9) swatch.setAttribute('aria-keyshortcuts', i + 1);
    swatch.addEventListener('click', () => pickColor(i));
    return swatch;
  }), $('editColor'), $('addColor'));
  state.colors.forEach((color, i) => showSwatch(i));
  selectColor(active);
  $('colorKeys').textContent = t('keys 1–{n}', {n: Math.min(9, state.colors.length)});
  $('addColor').hidden = state.colors.length >= MAX_COLORS;
}
$('editColor').addEventListener('click', openColorEditor);
$('addColor').addEventListener('click', () => {
  rememberValues(t('The added color is removed'), ['colors']);
  state.colors.push([...defaults.colors, ...extraColors, ...threadColors].find(color => !state.colors.includes(color))); active = state.colors.length - 1;
  renderPalette(); save(); openColorEditor();
});
$('removeColor').addEventListener('click', () => {
  const removed = active;
  rememberValues(t('The color is back'), ['colors','cells','patternPreset']);
  // The removed colour becomes the background, later colours move one place back.
  const cells = state.cells.map(row => row.map(cell => cell === removed ? 0 : cell > removed ? cell - 1 : cell));
  if (JSON.stringify(cells) !== JSON.stringify(state.cells)) state.patternPreset = '';
  state.cells = cells; state.colors.splice(removed, 1);
  $('colorEditor').hidePopover();
  active = Math.max(0, removed - 1); renderPalette(); renderGrid(); renderPreview(); save();
  $('editColor').focus();
  showToast(t('Color {n} deleted', {n: removed + 1}));
});
// Own colour editor instead of the system dialog.
// Neutrals, browns, reds, yellows, greens, blues, and purples: one row each, from light to dark.
const threadColors = [
  '#ffffff','#faf8f3','#d9dce0','#b7bcc3','#7f848c','#55595f','#2a2b2f','#16171a',
  '#efe3cc','#d8c4a0','#c4a27a','#b08a66','#948471','#8f6844','#6b4a35','#4a3226',
  '#f3d3cf','#eda08a','#d9828a','#cf5a45','#a85c6b','#b3343c','#8c2a3a','#641f30',
  '#f6e7b5','#f3d98b','#f0c063','#e5a93c','#c79f3f','#e59a5f','#c9703a','#9c5426',
  '#d5dfc0','#b9d38a','#a8b5a2','#7fb58a','#7d8a4e','#4f8a5b','#3a6b56','#244a3c',
  '#a9d3ea','#7cc5bd','#6c9bd2','#3f8a8f','#3f6aa8','#2f5f78','#2b4a6b','#1d2f4a',
  '#e3d6ee','#c9b2e6','#b79bb8','#9a86cf','#8a5f96','#6a4a86','#4b3a6b','#7a2f5b'
];
// Offered by the plus button after the starting colors.
const extraColors = ['#8c2a3a','#6b4a35','#d8c4a0','#7fb58a'];
const toneIds = ['colorHue','colorSaturation','colorLight'];
function toTones(hex) {
  const [r, g, b] = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), range = max - min, light = (max + min) / 2;
  const hue = !range ? 0 : max === r ? (g - b) / range : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return [(hue * 60 + 360) % 360, range ? range / (1 - Math.abs(2 * light - 1)) * 100 : 0, light * 100];
}
function fromTones(hue, saturation, light) {
  const l = light / 100, span = saturation / 100 * Math.min(l, 1 - l);
  return '#' + [0, 8, 4].map(shift => {
    const k = (shift + hue / 30) % 12;
    return Math.round((l - span * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, '0');
  }).join('');
}
function openColorEditor() {
  const editor = $('colorEditor'), box = $('editColor').getBoundingClientRect();
  $('colorTitle').textContent = t('Color {n}', {n: active + 1});
  $('removeColor').hidden = state.colors.length <= MIN_COLORS;
  showEditedColor(true);
  editor.showPopover();
  editor.style.left = `${Math.max(8, Math.min(box.right - 38, innerWidth - editor.offsetWidth - 8))}px`;
  editor.style.top = `${Math.max(8, Math.min(box.bottom + 8, innerHeight - editor.offsetHeight - 8))}px`;
}
function showEditedColor(moveSliders) {
  const color = state.colors[active];
  if (moveSliders) toTones(color).forEach((value, i) => { $(toneIds[i]).value = value; });
  if (document.activeElement !== $('colorHex')) $('colorHex').value = color;
  $('colorHex').setAttribute('aria-invalid', 'false');
  document.querySelectorAll('.thread').forEach(thread => thread.setAttribute('aria-pressed', String(thread.dataset.color === color)));
}
function setEditedColor(color, moveSliders) {
  state.colors[active] = color; showSwatch(active);
  renderGrid(); renderPreview(); save(); showEditedColor(moveSliders);
}
$('threadColors').append(...threadColors.map(color => {
  const thread = document.createElement('button');
  thread.type = 'button'; thread.className = 'thread'; thread.dataset.color = color; thread.style.background = color;
  thread.setAttribute('aria-label', colorName(color));
  thread.addEventListener('click', () => setEditedColor(color, true));
  return thread;
}));
toneIds.forEach(id => $(id).addEventListener('input', () => setEditedColor(fromTones(...toneIds.map(tone => Number($(tone).value))), false)));
$('colorHex').addEventListener('input', () => {
  const match = $('colorHex').value.trim().match(/^#?([0-9a-f]{6})$/i);
  $('colorHex').setAttribute('aria-invalid', String(!match));
  if (match) setEditedColor(`#${match[1].toLowerCase()}`, true);
});
$('colorHex').addEventListener('blur', () => showEditedColor(false));
function updatePatternControls() {
  $('undoPattern').disabled = patternHistory.length === 0;
}
function remember(entry) {
  patternHistory.push(entry);
  if (patternHistory.length > 50) patternHistory.shift();
  updatePatternControls();
}
// Keeps the given settings, or the whole project, for undo.
function rememberValues(undone, keys = Object.keys(state)) {
  remember({undone, values: structuredClone(Object.fromEntries(keys.map(key => [key, state[key]])))});
}
function rememberPattern(more = []) {
  remember({
    ...Object.fromEntries(more.map(key => [key, state[key]])),
    cells: state.cells.map(row => [...row]),
    patternCols: state.patternCols,
    patternRows: state.patternRows,
    patternPreset: state.patternPreset
  });
}
// Puts one color into the given cells; cells outside the grid are ignored.
function paintCells(points, color = active) {
  const changed = points.filter(([x, y]) => state.cells[y]?.[x] !== undefined && state.cells[y][x] !== color);
  if (!changed.length) return;
  if (!strokeRecorded) { rememberPattern(); strokeRecorded = true; }
  // A hand-edited preset becomes a custom drawing, so resizing must not regenerate it.
  if (state.patternPreset) {
    state.patternPreset = '';
    document.querySelectorAll('input[name=patternPreset]').forEach(input => { input.checked = false; });
  }
  changed.forEach(([x, y]) => { state.cells[y][x] = color; const cell = cellAt(x, y); cell.style.backgroundColor = state.colors[color]; labelCell(cell); });
  renderPreview(); save();
}
function cellAt(x, y) { return $('grid').children[y * state.patternCols + x]; }
// Drawing tools: name, key, and a pixel picture.
const tools = {
  pencil: ['Pencil', 'B', ['.......##', '......###', '.....###.', '....###..', '...###...', '..###....', '.###.....', '.##......', '#........']],
  eraser: ['Eraser', 'E', ['.........', '.....##..', '....####.', '...#.####', '..#...##.', '.#...#...', '.##.#....', '..##.....', '########.']],
  fill: ['Fill', 'G', ['...#.....', '..#.#....', '.#...#...', '#######..', '.#####.#.', '..###..#.', '...#...#.', '.......#.', '.........']],
  line: ['Line', 'L', ['.......##', '.......##', '......#..', '.....#...', '....#....', '...#.....', '..#......', '##.......', '##.......']],
  rectangle: ['Rectangle', 'R', ['.........', '#########', '#.......#', '#.......#', '#.......#', '#.......#', '#.......#', '#########', '.........']],
  picker: ['Pick a color', 'I', ['......##.', '.....####', '...#.####', '....####.', '...#.##..', '..#.#..#.', '.#.#.....', '#.#......', '##.......']]
};
let tool = 'pencil', previousTool = 'pencil', shapeStart = null, shapeEnd = null, lastPoint = null;
function selectTool(name) {
  cancelShape();
  if (name === 'picker' && tool !== 'picker') previousTool = tool;
  tool = name;
  document.querySelectorAll('.tool').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tool === tool)));
}
function linePoints([x, y], [toX, toY]) {
  const steps = Math.max(Math.abs(toX - x), Math.abs(toY - y));
  return Array.from({length: steps + 1}, (_, i) => [Math.round(x + (toX - x) * i / (steps || 1)), Math.round(y + (toY - y) * i / (steps || 1))]);
}
function shapePoints() {
  if (tool === 'line') return linePoints(shapeStart, shapeEnd);
  const [left, right] = [shapeStart[0], shapeEnd[0]].sort((a, b) => a - b), [top, bottom] = [shapeStart[1], shapeEnd[1]].sort((a, b) => a - b);
  return [[left, top, right, top], [right, top, right, bottom], [left, bottom, right, bottom], [left, top, left, bottom]].flatMap(([x, y, toX, toY]) => linePoints([x, y], [toX, toY]));
}
// The shape is only shown in the cells until the pointer is released.
function showShape(end) {
  if (shapeEnd) shapePoints().forEach(([x, y]) => { cellAt(x, y).style.backgroundColor = state.colors[state.cells[y][x]]; });
  shapeEnd = end;
  if (shapeEnd) shapePoints().forEach(([x, y]) => { cellAt(x, y).style.backgroundColor = state.colors[active]; });
}
function cancelShape() { if (shapeStart) showShape(null); shapeStart = null; }
function finishShape() {
  if (!shapeStart) return;
  const points = shapePoints();
  cancelShape(); strokeRecorded = false; paintCells(points); strokeRecorded = false;
}
// Cells of one color that touch by a side.
function areaPoints(x, y) {
  const color = state.cells[y][x], seen = new Set(), queue = [[x, y]], area = [];
  while (queue.length) {
    const [cx, cy] = queue.pop(), key = `${cx},${cy}`;
    if (seen.has(key) || state.cells[cy]?.[cx] !== color) continue;
    seen.add(key); area.push([cx, cy]);
    queue.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
  return area;
}
function useTool(x, y) {
  if (tool === 'fill') paintCells(areaPoints(x, y));
  else if (tool === 'picker') { const color = state.cells[y][x]; selectTool(previousTool); selectColor(color); }
  else if (['line','rectangle'].includes(tool)) { shapeStart = [x, y]; showShape([x, y]); }
  else paintCells(lastPoint ? linePoints(lastPoint, [x, y]) : [[x, y]], tool === 'eraser' ? 0 : active);
  lastPoint = [x, y];
}
$('tools').append(...Object.entries(tools).map(([name, [title, key, picture]]) => {
  const button = document.createElement('button'), label = document.createElement('span'), hint = document.createElement('kbd');
  button.type = 'button'; button.className = 'tool'; button.dataset.tool = name; button.setAttribute('aria-pressed', String(name === tool)); button.setAttribute('aria-keyshortcuts', key);
  label.textContent = t(title); hint.textContent = key; hint.setAttribute('aria-hidden', 'true'); label.append(hint);
  button.append(patternPicture(picture.map(row => [...row].map(mark => Number(mark === '#'))), ['transparent', 'currentColor']), label);
  button.addEventListener('click', () => selectTool(name));
  return button;
}));
// Only one cell is a tab stop; arrow keys move it.
const gridCursor = {x: 0, y: 0};
function labelCell(cell) {
  const x = Number(cell.dataset.x), y = Number(cell.dataset.y);
  cell.setAttribute('aria-label', t('Row {row}, stitch {stitch}, {color}', {row: state.patternRows - y, stitch: x + 1, color: colorLabel(state.cells[y][x])}));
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
  if (e.key === 'Escape') cancelShape();
  const target = {ArrowLeft: [x - 1, y], ArrowRight: [x + 1, y], ArrowUp: [x, y - 1], ArrowDown: [x, y + 1], Home: [0, y], End: [state.patternCols - 1, y]}[e.key];
  if (!target || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); const cell = setGridCursor(...target); cell.focus();
  if (shapeStart && !drawing) showShape([gridCursor.x, gridCursor.y]);
});
function startStroke(cell, e) {
  if (e.button !== 0) return;
  e.preventDefault();
  // Commit a pending field edit first: it may rebuild the grid.
  document.activeElement?.blur();
  if (!cell.isConnected) return;
  cancelShape();
  drawing = true; strokeRecorded = false; lastPoint = null; useTool(Number(cell.dataset.x), Number(cell.dataset.y));
}
function renderGrid(updatePresets = true) {
  const grid = $('grid'), hadFocus = grid.contains(document.activeElement); cancelShape(); grid.replaceChildren();
  grid.style.setProperty('--cols', state.patternCols);
  for (let y = 0; y < state.patternRows; y++) for (let x = 0; x < state.patternCols; x++) {
    const cell = document.createElement('button'); cell.type = 'button'; cell.className = 'cell'; cell.dataset.x = x; cell.dataset.y = y;
    cell.style.backgroundColor = state.colors[state.cells[y][x]]; cell.tabIndex = -1; labelCell(cell);
    cell.addEventListener('pointerdown', e => startStroke(cell, e));
    cell.addEventListener('pointerenter', () => {
      if (!drawing) return;
      if (shapeStart) showShape([x, y]); else if (['pencil','eraser'].includes(tool)) useTool(x, y);
    });
    cell.addEventListener('click', e => {
      if (e.detail !== 0) return;
      // From the keyboard a shape takes two presses: the start and the end.
      if (shapeStart) { showShape([x, y]); finishShape(); return; }
      strokeRecorded = false; lastPoint = null; useTool(x, y); strokeRecorded = false;
    });
    grid.append(cell);
  }
  const current = setGridCursor(gridCursor.x, gridCursor.y);
  if (hadFocus) current.focus({preventScroll: true});
  if (updatePresets) renderPresets();
}
window.addEventListener('pointerup', () => { if (drawing) finishShape(); drawing = false; strokeRecorded = false; });
window.addEventListener('pointercancel', () => { if (drawing) cancelShape(); drawing = false; strokeRecorded = false; });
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
  const top = 34, hatBottom = 275, brimTop = hatBottom - (hatBottom - top) * ratio;
  const outline = `M48 ${hatBottom} L48 164 C48 77 88 ${top} 150 ${top} C212 ${top} 252 77 252 164 L252 ${hatBottom} Z`;
  const defs = node('defs', {}); const clip = node('clipPath', {id:'hatClip'}, defs);
  node('path', {d:outline}, clip);
  node('path', {d:outline, fill:state.colors[0]});
  const group = node('g', {'clip-path':'url(#hatClip)'});
  const count = stitchCount() ?? 96;
  const totalRows = Number.isInteger(state.hatRows) && state.hatRows >= 1 && state.hatRows <= 300 ? state.hatRows : 60;
  $('previewAssumptions').textContent = [
    stitchCount() === null || !valid('hatRows') ? t('Where data is missing, the scheme assumes 96 stitches and/or 60 rows.') : '',
    error ? t('The brim is not shown: {error}', {error}) : ''
  ].filter(Boolean).join(' ');
  const rotation = (shownAngle % 360 + 360) % 360;
  const start = rotation * count / 360, half = count / 2, end = start + half;
  const visibleRows = visiblePatternRows(totalRows, ratio);
  const cellH = visibleRows ? (brimTop - top) / visibleRows : 0;
  const placement = placementSettings();
  const invalidPlacement = Object.values(placement).some(value => value === undefined);
  const firstRow = invalidPlacement ? visibleRows : Math.min(placement.offset, visibleRows);
  const crown = crownRows() ?? 0, bodyEnd = Math.max(firstRow, visibleRows - crown);
  // Below the decreases only whole copies are drawn.
  const fills = filling(placement), wholeEnd = crown || fills ? firstRow + Math.floor((bodyEnd - firstRow) / state.patternRows) * state.patternRows : visibleRows;
  const endRow = placement.height === null ? wholeEnd : Math.min(wholeEnd, firstRow + (placement.height || 0) * state.patternRows);
  const endStitch = placement.width === null ? fills ? count - count % state.patternCols : count : Math.min(count, (placement.width || 0) * state.patternCols);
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
  const part = crownPart(), line = brimTop - (visibleRows - part) * cellH;
  if (part && part < visibleRows && !crown) node('path', {id:'hatNotch', d:`M${145 + 102 * crownScale(line)} ${line}h13`});
  if (crown && crown < visibleRows) node('path', {id:'hatDecreases', d:`M48 ${line}H252`, stroke:'#0f3b32', 'stroke-width':'1.5', 'stroke-dasharray':'5 4'}, group);
  node('path', {d:outline,fill:'none',stroke:'#0f3b32','stroke-width':'2'});
  if (ratio) {
    const height = hatBottom - brimTop, inset = Math.min(6, height / 4);
    const brimGroup = node('g', brimTop < 164 ? {'clip-path':'url(#hatClip)'} : {});
    node('rect', {x:42,y:brimTop,width:216,height,rx:0,fill:state.colors[0],stroke:'#0f3b32','stroke-width':'2'}, brimGroup);
    const ribs = node('g', {stroke:'#0f3b32','stroke-width':'1',opacity:'.45'}, brimGroup);
    for(let x=51;x<255;x+=7) node('line',{x1:x,y1:brimTop + inset,x2:x,y2:hatBottom - inset},ribs);
  }
  node('path',{d:'M70 289h160v6H70z',fill:'#000',opacity:'.2'});
  updateMessages();
}
// The hat has weight: it follows the slider on a spring, overshoots a little and settles.
let shownAngle = 0, turnSpeed = 0, turnFrame = 0, turnedAt = 0;
function turnHat(now = performance.now()) {
  cancelAnimationFrame(turnFrame);
  const target = Number($('previewRotation').value), step = Math.min(Math.max(now - turnedAt, 8), 32) / 1000;
  turnedAt = now;
  turnSpeed += ((target - shownAngle) * 90 - turnSpeed * 12) * step;
  shownAngle += turnSpeed * step;
  if (calmMotion() || (Math.abs(target - shownAngle) < 0.3 && Math.abs(turnSpeed) < 4)) { shownAngle = target; turnSpeed = 0; }
  else turnFrame = requestAnimationFrame(turnHat);
  renderPreview();
}
$('previewRotation').addEventListener('input', () => {
  const angle = $('previewRotation').value;
  $('rotationValue').textContent = `${angle}°`;
  turnHat();
});
// Rows between the brim or the lower edge and the top.
function bodyRows() {
  const ratio = brimRatio();
  return valid('hatRows') && ratio !== null ? visiblePatternRows(Number($('hatRows').value), ratio) : null;
}
function patternRoom(placement) {
  const total = bodyRows(), crown = crownRows();
  return total !== null && placement.offset !== undefined && crown !== null ? Math.max(0, total - placement.offset - crown) : null;
}
// The chosen copies decide the size of the repeat, and only whole copies are drawn.
function filling({width, height} = placementSettings()) { return state.fill && Boolean(width || height); }
const MAX_COLS = 32, MAX_ROWS = 24, patternKeys = ['cells','patternCols','patternRows','patternPreset'];
let fitted = null, editStart = null, fitEntry = null;
// Resizes the repeat so that the chosen copies take the whole hat. Returns whether the drawing has changed.
function fitToCopies() {
  const placement = placementSettings(), {width, height} = placement;
  if (!filling(placement) || width === undefined || height === undefined) return false;
  // Every fit starts from the drawing as it was before the first one, so it does not wear out.
  const drawing = JSON.stringify(state.cells), isExample = drawing === JSON.stringify(example(state.patternCols, state.patternRows));
  const source = fitted && fitted.drawing === drawing && fitted.source.preset === state.patternPreset ? fitted.source : {cells: state.cells.map(row => [...row]), cols: state.patternCols, rows: state.patternRows, preset: state.patternPreset, isExample};
  const share = (total, copies, limit) => Math.min(limit, Math.max(2, Math.floor(total / copies)));
  // The side left on Auto keeps the proportions, as far as whole copies allow.
  const closest = (total, target, limit) => {
    let best = Math.min(limit, Math.max(2, Math.round(target))), lowest = Infinity;
    for (let size = 2; total !== null && size <= Math.min(limit, total); size++) {
      const miss = Math.abs(size - target) / target + total % size / total;
      if (miss < lowest) { lowest = miss; best = size; }
    }
    return best;
  };
  const count = stitchCount(), room = patternRoom(placement);
  if ((width && count === null) || (height && !room)) return false;
  let cols = width && share(count, width, MAX_COLS), rows = height && share(room, height, MAX_ROWS);
  cols ||= closest(count, source.cols * rows / source.rows, MAX_COLS);
  rows ||= closest(room, source.rows * cols / source.cols, MAX_ROWS);
  const next = source.preset ? generatePattern(source.preset, cols, rows, true) : source.isExample ? example(cols, rows) : stretchCells(source.cells, cols, rows);
  fitted = {source, drawing: JSON.stringify(next)};
  if (fitted.drawing === drawing) return false;
  state.cells = next; state.patternCols = cols; state.patternRows = rows;
  $('patternCols').value = cols; $('patternRows').value = rows; showSizeError(); renderGrid();
  return true;
}
// Fits after a change of a field; the whole edit of one field is one step of undo.
function fitAfterEdit() {
  const before = structuredClone(Object.fromEntries(patternKeys.map(key => [key, state[key]])));
  if (!fitToCopies()) return;
  if (!fitEntry || patternHistory.at(-1) !== fitEntry) { fitEntry = {...before, ...editStart}; remember(fitEntry); }
}
function renderCalculations() {
  const count = stitchCount();
  const totalPatternRows = bodyRows();
  const placement = placementSettings();
  const invalidPlacement = Object.values(placement).some(value => value === undefined);
  const crown = crownRows(), crownOn = state.crown === 'yes';
  const rows = patternRoom(placement);
  const crownProblem = !valid('crownHeight') ? t('Enter the height of the part with decreases, above zero.') : crownOn && totalPatternRows !== null && crown >= totalPatternRows ? t('The decreases take the whole hat above the brim. Make them lower or the hat taller.') : '';
  $('crownError').textContent = crownProblem;
  $('crownHeight').setAttribute('aria-invalid', String(Boolean(crownProblem)));
  const before = totalPatternRows !== null && crownPart() !== null ? Math.max(0, totalPatternRows - crownPart()) : null;
  $('beforeCrown').textContent = before === null ? '—' : `${before} ${t('r')} ≈ ${(before * 10 / gauge('gaugeRows')).toLocaleString(locale(), {maximumFractionDigits: 1})} ${t('cm')}`;
  $('beforeCrownNote').textContent = state.brim === 'no' ? t('from the lower edge') : t('above the brim');
  const offsetOverflow = totalPatternRows !== null && placement.offset > 0 && placement.offset >= totalPatternRows;
  const heightOverflow = !crownProblem && rows !== null && placement.height != null && placement.height * state.patternRows > rows;
  const widthOverflow = count !== null && placement.width != null && placement.width * state.patternCols > count;
  const messages = [];
  if (invalidPlacement) messages.push(t('Enter a whole offset from 0 to 300 and from 1 to 150 copies, or leave copies empty.'));
  if (offsetOverflow) messages.push(t('The offset is larger than the hat.'));
  if (heightOverflow) messages.push(t('The copies upward do not fit completely.'));
  if (widthOverflow) messages.push(t('The copies around do not fit completely.'));
  if (!invalidPlacement && ((count === null && placement.width !== null) || (rows === null && (placement.height !== null || placement.offset > 0)))) messages.push(t('Enter the hat measurements to check the placement.'));
  $('placementError').textContent = messages.join(' ');
  $('patternOffset').setAttribute('aria-invalid', String(placement.offset === undefined || offsetOverflow));
  $('repeatHeight').setAttribute('aria-invalid', String(placement.height === undefined || heightOverflow));
  $('repeatWidth').setAttribute('aria-invalid', String(placement.width === undefined || widthOverflow));
  renderFieldErrors();
  $('calculatedStitches').textContent = count === null ? '—' : `${count} ${t('st')}`;
  $('circumference').textContent = count !== null && valid('gaugeStitches') ? `≈ ${(count / gauge('gaugeStitches') * 10).toLocaleString(locale(), {minimumFractionDigits: 1, maximumFractionDigits: 1})} ${t('cm')}` : '—';
  $('height').textContent = valid('hatRows') ? `${$('hatRows').value} ${t('r')}` : '—';
  if ($('stitches').value !== '' && valid('stitches')) {
    $('calculationNote').textContent = t('Set by hand');
  } else if (count !== null) {
    $('calculationNote').textContent = needlesDiffer() ? t('Adjusted for needles, roughly') : t('From measurements and gauge');
  } else if (['headCircumference','gaugeStitches','stretch'].every(valid) && $('stitches').value === '') {
    $('calculationNote').textContent = t('Not 8–300 stitches: check the numbers');
  } else {
    $('calculationNote').textContent = t('Enter head size, stretch and gauge');
  }
  $('stitchesAuto').hidden = $('stitches').value === '';
  renderFit(invalidPlacement, count, rows, placement);
  renderSizes('repeatSuggestions', count, 32, state.patternCols, size => t('Repeat width {n} st', {n: size}), size => applyPatternSize(size, state.patternRows));
  $('suggestionNote').textContent = $('repeatSuggestions').childElementCount ? '' : count === null ? t('Enter the measurements first.') : t('Nothing suitable for {n} st (2 to 32).', {n: count});
  renderStitchSuggestions(count, placement.width);
  renderSizes('rowRepeatSuggestions', invalidPlacement ? null : rows, 24, state.patternRows, size => t('Repeat height {n} r', {n: size}), size => applyPatternSize(state.patternCols, size));
  if (rows !== null && rows > 0 && !invalidPlacement) {
    $('rowSuggestionNote').textContent = $('rowRepeatSuggestions').childElementCount ? '' : t('Nothing suitable for {n} r (2 to 24).', {n: rows});
  } else {
    $('rowSuggestionNote').textContent = invalidPlacement ? t('Check the offset and the copies.') : rows === 0 && placement.offset ? t('No rows are left after the offset.') : rows === 0 ? t('Less than one row above the brim.') : state.brim === 'no' ? t('Enter the number of rows.') : t('Enter rows, height and brim.');
    if (crownProblem && crownOn) $('rowSuggestionNote').textContent = t('No rows are left before the decreases.');
  }
  updateMessages();
  queueMicrotask(markChangedResults);
}
function repeatsText(number) {
  return number < 100 ? counted(number, 'repeat') : `${number} ${t('rep.')}`;
}
// Says in words whether the repeat fits: in the notice above the grid and next to the hat.
function renderFit(invalidPlacement, count, rows, placement) {
  const fills = filling(placement);
  const around = {
    name: t('Around'), limit: MAX_COLS, plain: 'plainStitch', total: count, size: state.patternCols, chosen: placement.width, missing: t('enter head size and gauge'),
    extra: rest => counted(rest, 'stitch'),
    effect: t('the pattern breaks at the seam'), value: $('repeats')
  };
  const upward = {
    name: t('Upward'), limit: MAX_ROWS, plain: 'plainRow', total: rows, size: state.patternRows, chosen: placement.height, missing: t('enter height, gauge and brim'),
    extra: rest => counted(rest, 'row'),
    effect: t('the top copy is cut off'), value: $('rowRepeats')
  };
  const lines = [around, upward].map(side => {
    const {total, size, chosen} = side;
    let value = '—', line = `${side.name}: ${side.missing}`, tone = '', exact = true;
    if (!invalidPlacement && total !== null) {
      const fits = Math.floor(total / size), rest = total % size;
      value = repeatsText(chosen === null ? fits : Math.min(chosen, fits));
      const wanted = chosen ?? 1, lowest = side === upward && crownRows() && wanted > fits ? neededHeight(wanted, placement.offset) : null;
      if (lowest !== null) {
        tone = 'warn'; line = t('{side}: {set} before decreases need a {height} cm hat', {side: side.name, set: repeatsText(wanted), height: lowest.toLocaleString(locale())});
      } else if (total === 0) {
        tone = 'warn'; line = t('{side}: no room is left for the pattern', {side: side.name});
      } else if (chosen !== null && chosen > fits) {
        tone = 'warn'; line = t('{side}: {set} set, {fits} fit completely', {side: side.name, set: repeatsText(chosen), fits});
      } else if (fills && (chosen !== null || rest)) {
        const copies = chosen ?? fits, left = total - copies * size, few = chosen !== null && left >= copies && size === side.limit;
        tone = few ? 'warn' : 'ok'; exact = !left;
        line = few ? t('{side}: to fill the hat, set {n} copies or more', {side: side.name, n: Math.ceil(total / side.limit)})
          : left ? t('{side}: {set}, then {rest}', {side: side.name, set: repeatsText(copies), rest: counted(left, side.plain)}) : t('{side}: exactly {fits}', {side: side.name, fits: repeatsText(copies)});
      } else if (chosen !== null) {
        tone = 'ok'; line = t('{side}: {set}, plain after that', {side: side.name, set: repeatsText(chosen)});
      } else if (side === upward && crownRows()) {
        tone = 'ok'; line = rest ? t('{side}: {fits} before the decreases, then {rest}', {side: side.name, fits: repeatsText(fits), rest: counted(rest, 'plainRow')}) : t('{side}: exactly {fits} before the decreases', {side: side.name, fits: repeatsText(fits)});
      } else if (rest) {
        tone = 'warn'; line = `${side.name}: ${side.extra(rest)} — ${side.effect}`;
      } else {
        tone = 'ok'; line = t('{side}: exactly {fits}', {side: side.name, fits: repeatsText(fits)});
      }
    }
    side.value.textContent = value;
    return {line, tone, exact};
  });
  const tones = lines.map(({tone}) => tone);
  const tone = tones.includes('warn') ? 'warn' : tones.includes('') ? '' : 'ok';
  const title = invalidPlacement ? t('Check the offset and the copies') : tone === 'warn' ? t('The pattern does not fit: pick a size on the left') : tone === 'ok' ? lines.every(({exact}) => exact) ? t('The pattern fits exactly') : t('The pattern fits') : t('Not enough data to check whether the pattern fits');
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
  // With the copies set to fill the hat, it is the number of copies that must divide the stitches.
  const copies = state.fill && chosenWidth ? chosenWidth : null, step = copies || size, other = copies ? MAX_COLS : Infinity;
  const exact = count !== null && count % step === 0 && count / step <= other;
  if (count !== null && (copies || chosenWidth === null) && !exact) {
    const lower = Math.floor(count / step) * step;
    [lower, lower + step].filter(value => value >= Math.max(8, step * (copies ? 2 : 1)) && value <= 300 && value / step <= other)
      .sort((a, b) => Math.abs(a - count) - Math.abs(b - count))
      .forEach(value => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'repeat-choice'; button.textContent = `${value} ${t('st')} — ${repeatsText(copies || value / size)}`;
        button.addEventListener('click', () => setStitches(value));
        list.append(button);
      });
  }
  $('stitchNote').textContent = list.childElementCount ? '' : count === null ? t('Enter the measurements first.') : exact ? t('✓ {n} st — exactly {repeats}', {n: count, repeats: repeatsText(copies || count / size)}) : chosenWidth !== null && !copies ? t('Not needed: the copies are set.') : t('Nothing suitable from 8 to 300 st.');
}
function showSizeError() {
  const wrong = ['patternCols','patternRows'].filter(id => {
    $(id).setAttribute('aria-invalid', String(!valid(id)));
    return !valid(id);
  });
  $('gridError').textContent = wrong.length ? t('Enter a repeat from 2 to 32 stitches and from 2 to 24 rows.') : '';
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
  $('gridError').textContent = '';
  $('patternCols').value = cols; $('patternRows').value = rows; showSizeError();
  if (cols === state.patternCols && rows === state.patternRows) return;
  const regenerate = state.patternPreset;
  rememberPattern(['repeatWidth','repeatHeight']);
  // A size chosen by hand replaces the copies that would dictate it.
  if (state.fill && cols !== state.patternCols) $('repeatWidth').value = state.repeatWidth = '';
  if (state.fill && rows !== state.patternRows) $('repeatHeight').value = state.repeatHeight = '';
  if (regenerate) {
    state.cells = generatePattern(state.patternPreset, cols, rows);
    state.patternCols = cols; state.patternRows = rows;
  } else {
    resizeGrid(cols, rows);
  }
  renderGrid(); renderPreview(); renderCalculations(); save();
  if (removesDrawing && !regenerate) showToast(t('The drawing was cropped to the new size'));
}
fields.forEach(id => $(id).addEventListener('input', () => {
  const el = $(id);
  if (id === 'patternCols' || id === 'patternRows') {
    if (valid('patternCols') && valid('patternRows')) showSizeError();
    return;
  }
  typingField = document.activeElement === el ? id : '';
  // What this edit started from, for undo.
  editStart ||= Object.fromEntries([id, ...(['repeatWidth','repeatHeight','patternOffset'].includes(id) ? [] : ['stitches','hatRows','hatHeight','heightSource'])].map(key => [key, state[key]]));
  if (['patternOffset','repeatHeight','repeatWidth'].includes(id)) {
    const optionalEmpty = id !== 'patternOffset' && el.value === '' && !el.validity.badInput;
    if (!optionalEmpty && !valid(id)) { renderCalculations(); renderPreview(); return; }
    state[id] = optionalEmpty ? '' : Number(el.value);
    fitAfterEdit(); renderCalculations(); renderPreview(); save();
    return;
  }
  // A manual stitch count ignores these two, so editing them means "calculate again".
  if (['headCircumference','stretch'].includes(id) && valid(id)) { $('stitches').value = ''; state.stitches = ''; }
  if (id === 'hatRows') state.heightSource = 'rows';
  if (id === 'hatHeight') state.heightSource = 'cm';
  if (['composition','hatStyle','brim'].includes(id)) state[id] = el.value;
  else state[id] = valid(id) ? Number(el.value) : '';
  if (['hatRows','hatHeight','gaugeRows','swatchNeedle','needleSize'].includes(id)) syncHeight();
  fitAfterEdit(); renderCalculations(); renderPreview(); save();
}));
fields.forEach(id => ['change','blur'].forEach(type => $(id).addEventListener(type, () => { editStart = fitEntry = null; })));
$('fillHat').addEventListener('change', () => {
  editStart = {fill: state.fill}; state.fill = $('fillHat').checked;
  fitAfterEdit(); editStart = fitEntry = null;
  renderCalculations(); renderPreview(); showRelations(focusedRelation); save();
});
['patternCols','patternRows'].forEach(id => $(id).addEventListener('change', () => {
  showSizeError();
  if (valid('patternCols') && valid('patternRows')) applyPatternSize(Number($('patternCols').value), Number($('patternRows').value));
}));
// From an empty field the arrows start at the number of copies that fit now.
[['repeatWidth','repeats'], ['repeatHeight','rowRepeats']].forEach(([id, fitting]) => $(id).addEventListener('keydown', e => {
  if (['ArrowUp','ArrowDown'].includes(e.key) && $(id).value === '') $(id).value = Number.parseInt($(fitting).textContent, 10) || '';
}));
document.querySelectorAll('input[name=crown]').forEach(input => input.addEventListener('change', () => {
  editStart = {crown: state.crown}; state.crown = input.value;
  fitAfterEdit(); editStart = fitEntry = null;
  renderCalculations(); renderPreview(); showRelations(focusedRelation); save();
}));
let focusedRelation = '', hoveredRelation = '', hoverTimer = 0;
// sources take part in the calculation, results change when the field does.
function relations(id) {
  const manual = $('stitches').value !== '', rowsFirst = state.heightSource === 'rows';
  const needles = ['swatchNeedle','needleSize'];
  const measured = ['headCircumference','stretch','gaugeStitches', ...needles];
  const brim = state.brim === 'no' ? [] : ['brimHeight'];
  const crown = state.crown === 'yes' ? ['crownHeight'] : [], before = ['beforeCrown'];
  const rowSources = ['hatRows', ...brim, 'patternOffset', 'patternRows', 'repeatHeight', ...crown];
  const width = ['calculatedStitches','circumference','repeats'];
  const needleRelation = [
    ['gaugeStitches','gaugeRows', ...needles],
    [...(manual ? ['circumference'] : width), ...(rowsFirst ? ['hatHeight'] : ['hatRows','height']), 'rowRepeats', ...before]
  ];
  return {
    yarnSearch: [[], ['swatchNeedle','needleSize','gaugeStitches','gaugeRows']],
    swatchNeedle: needleRelation,
    needleSize: needleRelation,
    headCircumference: [measured, width],
    stretch: [measured, width],
    gaugeStitches: manual ? [['stitches', ...needles], ['circumference']] : [measured, width],
    stitches: [['gaugeStitches', ...needles], width],
    hatHeight: [['gaugeRows', ...needles], ['hatRows','height','rowRepeats', ...before]],
    hatRows: [['gaugeRows', ...needles], ['hatHeight','height','rowRepeats', ...before]],
    gaugeRows: rowsFirst ? [['hatRows', ...needles], ['hatHeight','rowRepeats', ...before]] : [['hatHeight', ...needles], ['hatRows','height','rowRepeats', ...before]],
    brim: [brim.length ? ['brimHeight','hatHeight'] : [], ['rowRepeats', ...before]],
    brimHeight: [['hatHeight'], ['rowRepeats', ...before]],
    crownHeight: [['hatRows','gaugeRows', ...brim], [...(crown.length ? ['rowRepeats'] : []), 'beforeCrown']],
    beforeCrown: [['hatRows', ...brim, 'crownHeight'], []],
    patternCols: [['calculatedStitches','repeatWidth'], ['repeats']],
    repeatWidth: state.fill ? [['calculatedStitches'], ['patternCols','repeats']] : [['calculatedStitches','patternCols'], ['repeats']],
    patternRows: [rowSources, ['rowRepeats']],
    repeatHeight: state.fill ? [rowSources.filter(source => source !== 'patternRows'), ['patternRows','rowRepeats']] : [rowSources, ['rowRepeats']],
    patternOffset: [rowSources, ['rowRepeats']],
    calculatedStitches: [manual ? ['stitches'] : measured, []],
    circumference: [manual ? ['stitches','gaugeStitches', ...needles] : measured, []],
    height: [rowsFirst ? ['hatRows'] : ['hatHeight','gaugeRows', ...needles], []],
    repeats: [['calculatedStitches','patternCols','repeatWidth'], []],
    rowRepeats: [rowSources, []]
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
function needleRange({from, to}) { return `${[...new Set([from, to])].map(size => size.toLocaleString(locale())).join('–')} ${t('mm')}`; }
function yarnGauge({stitches, rows}) { return `${stitches.toLocaleString(locale())} ${t('st')} × ${rows.toLocaleString(locale())} ${t('r')}`; }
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
    empty.textContent = t('Not in the list: the name will be kept. Enter needles and gauge from the label.');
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
  const keys = ['maker','yarn','swatchNeedle','needleSize','gaugeStitches','gaugeRows','stitches', ...patternKeys];
  rememberValues(t('The previous yarn is back'), keys);
  // A manual stitch count was meant for the previous gauge.
  Object.assign(state, {maker: yarn.brand, yarn: yarn.name, swatchNeedle: needle, needleSize: needle, gaugeStitches: yarn.stitches, gaugeRows: yarn.rows, stitches: ''});
  setFields(); closeYarns(); syncHeight(); fitToCopies(); renderCalculations(); renderPreview(); save();
  showToast(t('{yarn}: needles and gauge filled in', {yarn: `${yarn.brand} ${yarn.name}`}));
}
// A name that is not in the list is kept as it is; an unfinished search brings the current yarn back.
function keepOwnYarn() {
  const typed = $('yarnSearch').value.trim();
  if (typed !== '' && yarns.some(yarn => searchable(typed).split(/\s+/).every(word => yarn.words.includes(word)))) return;
  if (typed === [state.maker, state.yarn].filter(Boolean).join(' ')) return;
  rememberValues(t('The previous yarn is back'), yarnKeys);
  Object.assign(state, {maker: '', yarn: typed}); save();
}
$('yarnSearch').addEventListener('input', () => openYarns($('yarnSearch').value));
$('yarnSearch').addEventListener('click', () => { if (!$('yarnList').matches(':popover-open')) openYarns(''); });
$('yarnSearch').addEventListener('focus', () => { $('yarnSearch').select(); focusedRelation = 'yarnSearch'; showRelations(focusedRelation); });
$('yarnSearch').addEventListener('blur', () => { closeYarns(); keepOwnYarn(); showYarn(); focusedRelation = ''; showRelations(hoveredRelation); });
$('yarnSearch').addEventListener('keydown', e => {
  const open = $('yarnList').matches(':popover-open'), step = {ArrowDown: 1, ArrowUp: -1}[e.key];
  if (step) {
    e.preventDefault();
    if (!open) openYarns('');
    if (yarnOptions.length) moveYarnCursor(yarnCursor < 0 && step < 0 ? yarnOptions.length - 1 : (yarnCursor + step + yarnOptions.length) % yarnOptions.length);
  } else if (e.key === 'Enter' && open && yarnCursor >= 0) { e.preventDefault(); chooseYarn(yarnOptions[yarnCursor]); }
  else if (e.key === 'Enter') { closeYarns(); keepOwnYarn(); showYarn(); }
  else if (e.key === 'Escape') { e.preventDefault(); closeYarns(); showYarn(); }
});
// Keep the focus in the field while the list is clicked or scrolled.
$('yarnList').addEventListener('pointerdown', e => e.preventDefault());
$('yarnList').addEventListener('mousedown', e => e.preventDefault());
document.querySelector('.settings-scroll').addEventListener('scroll', closeYarns);
window.addEventListener('resize', closeYarns);
function patternPicture(cells, colors) {
  const ns = 'http://www.w3.org/2000/svg', picture = document.createElementNS(ns, 'svg');
  picture.setAttribute('viewBox', `0 0 ${cells[0].length} ${cells.length}`);
  picture.setAttribute('aria-hidden', 'true');
  picture.style.backgroundColor = colors[0];
  cells.forEach((row, y) => row.forEach((color, x) => {
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', x); rect.setAttribute('y', y);
    rect.setAttribute('width', 1); rect.setAttribute('height', 1);
    rect.setAttribute('fill', colors[color]); picture.append(rect);
  }));
  return picture;
}
let openGroup = 'nordic', lastRandom = '';
// Patterns made by the app can be replaced silently, a drawing made by hand gets a message.
function ownDrawing() {
  const drawing = JSON.stringify(state.cells);
  return !state.patternPreset && state.cells.some(row => row.some(Boolean)) && drawing !== lastRandom && drawing !== JSON.stringify(example(state.patternCols, state.patternRows));
}
const dice = ['#######', '#.....#', '#.#.#.#', '#..#..#', '#.#.#.#', '#.....#', '#######'].map(row => [...row].map(mark => Number(mark === '#')));
function randomCard() {
  const button = document.createElement('button'), title = document.createElement('span');
  button.type = 'button'; button.id = 'randomPattern'; button.className = 'preset preset-content';
  title.textContent = t('Random');
  button.append(patternPicture(dice, ['transparent', 'currentColor']), title);
  button.addEventListener('click', () => {
    const replaced = ownDrawing(), before = JSON.stringify(state.cells);
    let next;
    for (let i = 0; i < 10; i++) { next = randomPattern(openGroup, state.patternCols, state.patternRows, state.colors); if (JSON.stringify(next) !== before) break; }
    rememberPattern();
    state.patternPreset = ''; state.cells = next; lastRandom = JSON.stringify(next);
    document.querySelectorAll('input[name=patternPreset]').forEach(input => { input.checked = false; });
    renderGrid(false); renderPreview(); save();
    if (replaced) showToast(t('The drawing was replaced with a random pattern'));
  });
  return button;
}
function renderPresets() {
  const list = $('patternPresets');
  list.replaceChildren(randomCard());
  Object.entries(patternGroups).forEach(([group, kinds]) => kinds.forEach(([kind, name]) => {
    const label = document.createElement('label');
    label.className = 'preset'; label.dataset.group = group; label.hidden = group !== openGroup;
    const input = document.createElement('input');
    input.type = 'radio'; input.name = 'patternPreset'; input.value = kind; input.checked = kind === state.patternPreset;
    input.addEventListener('click', () => {
      const next = generatePattern(kind, state.patternCols, state.patternRows, filling());
      if (kind === state.patternPreset && next.every((row, y) => row.every((cell, x) => cell === state.cells[y][x]))) return;
      const replaced = ownDrawing();
      rememberPattern();
      state.patternPreset = kind;
      state.cells = next;
      renderGrid(false); renderPreview(); save();
      if (replaced) showToast(t('The drawing was replaced with “{name}”', {name: t(name)}));
    });
    const content = document.createElement('span'); content.className = 'preset-content';
    const preview = patternPicture(generatePattern(kind, state.patternCols, state.patternRows, filling()), state.colors);
    const title = document.createElement('span'); title.textContent = t(name);
    content.append(preview, title); label.append(input, content); list.append(label);
  }));
}
$('clear').addEventListener('click', () => {
  if (!state.patternPreset && state.cells.every(row => row.every(cell => cell === 0))) return;
  rememberPattern();
  state.patternPreset = '';
  state.cells = Array.from({length:state.patternRows}, () => Array(state.patternCols).fill(0)); renderGrid(); renderPreview(); save();
  showToast(t('The pattern is cleared'));
});
// Lists kept apart from the open project, so a new project leaves them alone.
function readList(key, valid) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list.filter(valid) : [];
  } catch (error) { return []; }
}
function writeList(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); return true; }
  catch (error) { showToast(t('Could not save: the browser is out of space'), null); return false; }
}
const DRAFTS = 'knittern-drafts', drawingKeys = ['cells','colors','patternCols','patternRows','patternPreset'];
let drafts = readList(DRAFTS, drawingValid);
function setDrafts(next) {
  if (!writeList(DRAFTS, next)) return false;
  drafts = next; renderDrafts(); return true;
}
function showPatternList(name) {
  const own = name === 'drafts';
  if (!own) openGroup = name;
  document.querySelectorAll('.pattern-tabs button').forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.group === name)));
  $('patternPresets').querySelectorAll('[data-group]').forEach(card => { card.hidden = card.dataset.group !== openGroup; });
  $('patternPresets').hidden = own; $('draftList').hidden = !own;
}
function renderDrafts() {
  $('draftCount').textContent = drafts.length || '';
  if (!drafts.length) {
    const empty = document.createElement('p');
    empty.textContent = t('Your saved drawings will appear here. Press “Save draft” to put the current one aside.');
    $('draftList').replaceChildren(empty);
    return;
  }
  $('draftList').replaceChildren(...drafts.map((draft, i) => {
    const size = `${draft.patternCols} × ${draft.patternRows}`;
    const card = document.createElement('div'); card.className = 'preset draft';
    const open = document.createElement('button'); open.type = 'button'; open.className = 'preset-content';
    open.setAttribute('aria-label', t('Open draft {n}, {size}', {n: i + 1, size}));
    const title = document.createElement('span'); title.textContent = size;
    open.append(patternPicture(draft.cells, draft.colors), title);
    open.addEventListener('click', () => {
      if (drawingKeys.every(key => JSON.stringify(state[key]) === JSON.stringify(draft[key]))) return;
      rememberValues(t('The previous drawing is back'), drawingKeys);
      drawingKeys.forEach(key => { state[key] = structuredClone(draft[key]); });
      fitToCopies(); renderProject(); showToast(t('Draft opened'));
    });
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'remove'; remove.textContent = '×';
    remove.setAttribute('aria-label', t('Delete draft {n}, {size}', {n: i + 1, size}));
    remove.addEventListener('click', () => {
      const before = drafts;
      if (!setDrafts(drafts.filter(item => item !== draft))) return;
      ($('draftList').querySelectorAll('.remove')[Math.min(i, drafts.length - 1)] || $('showDrafts')).focus();
      showToast(t('Draft deleted'), () => { if (setDrafts(before)) showToast(t('The draft is back'), null); });
    });
    card.append(open, remove); return card;
  }));
}
document.querySelectorAll('.pattern-tabs button').forEach(tab => tab.addEventListener('click', () => showPatternList(tab.dataset.group)));
showPatternList(Object.keys(patternGroups).find(group => patternGroups[group].some(([kind]) => kind === state.patternPreset)) || 'nordic');
$('saveDraft').addEventListener('click', () => {
  const draft = structuredClone(Object.fromEntries(drawingKeys.map(key => [key, state[key]])));
  if (draft.cells.every(row => row.every(cell => cell === 0))) { showToast(t('The drawing is empty, nothing to save'), null); return; }
  showPatternList('drafts');
  const same = drafts.findIndex(item => ['cells','colors'].every(key => JSON.stringify(item[key]) === JSON.stringify(draft[key])));
  if (same >= 0) { showToast(t('This drawing is already saved: draft {n}', {n: same + 1}), null); return; }
  const before = drafts;
  if (!setDrafts([draft, ...drafts])) return;
  $('draftList').scrollLeft = 0;
  showToast(t('Saved to drafts'), () => { if (setDrafts(before)) showToast(t('The draft is removed'), null); });
});
renderDrafts();
// Saved projects hold the whole hat: measurements, yarn, colours and drawing.
const PROJECTS = 'knittern-projects';
const projectValid = item => !!item && typeof item.name === 'string' && item.name !== '' && drawingValid(item.project);
let projects = readList(PROJECTS, projectValid);
function setProjects(next) {
  if (!writeList(PROJECTS, next)) return false;
  projects = next; renderProjects(); return true;
}
function renderProjects() {
  if (!projects.length) {
    const empty = document.createElement('li'); empty.className = 'empty';
    empty.textContent = t('Nothing here yet. Name the hat and save it to come back to it later.');
    $('projectList').replaceChildren(empty);
    return;
  }
  $('projectList').replaceChildren(...projects.map(({name, savedAt, project}, i) => {
    const item = document.createElement('li');
    const open = document.createElement('button'); open.type = 'button'; open.className = 'open-project';
    const title = document.createElement('strong'); title.textContent = name;
    const date = document.createElement('small');
    date.textContent = Number.isFinite(savedAt) ? new Date(savedAt).toLocaleString(locale(), {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : '';
    open.append(patternPicture(project.cells, project.colors), title, date);
    open.setAttribute('aria-label', t('Open project “{name}”', {name}));
    open.addEventListener('click', () => {
      $('projectsMenu').hidePopover();
      const next = {...projectFrom(project).project, name};
      if (JSON.stringify(next) === JSON.stringify(state)) { showToast(t('Project “{name}” is already open', {name}), null); return; }
      rememberValues(t('The previous project is back'));
      state = next; renderProject(); showToast(t('Project “{name}” opened', {name}));
    });
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'remove'; remove.textContent = '×';
    remove.setAttribute('aria-label', t('Delete project “{name}”', {name}));
    remove.addEventListener('click', () => {
      const before = projects;
      if (!setProjects(projects.filter((_, at) => at !== i))) return;
      ($('projectList').querySelectorAll('.remove')[Math.min(i, projects.length - 1)] || $('projectName')).focus();
      showToast(t('Project “{name}” deleted', {name}), () => { if (setProjects(before)) showToast(t('Project “{name}” is back', {name}), null); });
    });
    item.append(open, remove); return item;
  }));
}
function saveProject() {
  let name = $('projectName').value.trim();
  if (!name) {
    let number = 1;
    while (projects.some(item => item.name === t('Hat {n}', {n: number}))) number++;
    name = t('Hat {n}', {n: number});
  }
  state.name = name; $('projectName').value = name; save();
  // The name identifies a project: saving it again updates the same one.
  const before = projects, known = projects.some(item => item.name === name);
  if (!setProjects([{name, savedAt: Date.now(), project: structuredClone(state)}, ...projects.filter(item => item.name !== name)])) return;
  $('projectList').scrollTop = 0;
  showToast(known ? t('Project “{name}” updated', {name}) : t('Project “{name}” saved', {name}), () => { if (setProjects(before)) showToast(known ? t('The previous version is back') : t('Project “{name}” removed from the list', {name}), null); });
}
$('projectName').addEventListener('input', () => { state.name = $('projectName').value.trim(); save(); });
$('projectName').addEventListener('keydown', e => { if (e.key === 'Enter') saveProject(); });
$('saveProject').addEventListener('click', saveProject);
renderProjects();
// Another tab may change the lists too.
window.addEventListener('storage', e => {
  if (e.key === DRAFTS) { drafts = readList(DRAFTS, drawingValid); renderDrafts(); }
  if (e.key === PROJECTS) { projects = readList(PROJECTS, projectValid); renderProjects(); }
});
function undoLast() {
  const previous = patternHistory.pop();
  if (!previous) return;
  if (previous.values) {
    Object.assign(state, previous.values); renderProject();
    showToast(previous.undone, null);
    return;
  }
  Object.assign(state, previous);
  fields.filter(id => Object.hasOwn(previous, id)).forEach(id => { $(id).value = state[id]; });
  showSwitches(); showSizeError();
  updatePatternControls(); renderGrid(); renderPreview(); renderCalculations(); save();
}
$('undoPattern').addEventListener('click', undoLast);
// Key codes, not characters: shortcuts work in any keyboard layout.
document.addEventListener('keydown', e => {
  // Text fields keep their digits and the browser's own undo.
  if (e.shiftKey || e.altKey || e.target.matches('select, input:not([type=range]):not([type=radio]):not([type=color])')) return;
  const command = e.ctrlKey || e.metaKey, color = e.code.match(/^(?:Digit|Numpad)([1-9])$/)?.[1];
  if (command && e.code === 'KeyZ') { e.preventDefault(); (toastUndo || undoLast)(); }
  if (!command && color <= state.colors.length) { e.preventDefault(); pickColor(color - 1); }
  const chosen = !command && Object.keys(tools).find(name => e.code === `Key${tools[name][1]}`);
  if (chosen && !document.querySelector(':popover-open')) { e.preventDefault(); selectTool(chosen); }
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('undoKey').textContent = '⌘Z';
function renderProject() {
  setFields(); $('projectName').value = state.name; syncHeight(); showSizeError(); updatePatternControls(); renderPalette(); renderGrid(); renderCalculations(); renderPreview(); save();
}
$('reset').addEventListener('click', () => {
  rememberValues(t('The previous project is back'));
  state = {...defaults, colors: [...defaults.colors], cells: example(defaults.patternCols, defaults.patternRows)};
  active = 1; renderProject();
  showToast(t('New project started'));
});
$('toastUndo').addEventListener('click', () => toastUndo?.());
function labelThreads() {
  document.querySelectorAll('.thread').forEach(thread => thread.setAttribute('aria-label', colorName(thread.dataset.color)));
}
// Everything the script has written is drawn again in the new language.
onLanguage(() => { hideToast(); labelThreads(); renderDrafts(); renderProjects(); showYarn(); renderProject(); });
setFields(); $('projectName').value = state.name; syncHeight(); updatePatternControls(); renderPalette(); renderGrid(); renderCalculations(); renderPreview();
