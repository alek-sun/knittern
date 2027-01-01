// Ready patterns by style. The name of a group is also a style of randomPattern().
const patternGroups = {
  nordic: [['selbu', 'Nordic star'], ['rose', 'Nordic rose'], ['snowflake', 'Snowflake'], ['deer', 'Reindeer'], ['stag', 'Stag'], ['forest', 'Spruces'],
    ['dancers', 'Dancers'], ['oxo', 'OXO'], ['border', 'Chain'], ['snowfall', 'Snowfall'], ['mountains', 'Mountains'], ['bird', 'Bird'], ['crown', 'Crowns']],
  geometric: [['diamonds', 'Diamonds'], ['argyle', 'Argyle'], ['triangles', 'Triangles'], ['zigzag', 'Zigzag'], ['key', 'Greek key'], ['houndstooth', 'Houndstooth'], ['braid', 'Braid'], ['rosette', 'Rosette'],
    ['honeycomb', 'Honeycomb'], ['squares', 'Squares'], ['steps', 'Steps'], ['hourglass', 'Hourglass'], ['weave', 'Basket weave']],
  simple: [['checker', 'Checks'], ['dots', 'Dots'], ['seeds', 'Seeds'], ['stripes', 'Stripes'], ['vertical', 'Columns'], ['diagonal', 'Diagonal'], ['cross', 'Crosses'], ['waves', 'Waves'],
    ['lattice', 'Lattice'], ['dashes', 'Dashes'], ['gingham', 'Gingham'], ['bricks', 'Bricks'], ['rain', 'Rain']],
  pictures: [['heart', 'Hearts'], ['star', 'Star'], ['leaf', 'Leaf'], ['fir', 'Fir'], ['flower', 'Flower'], ['tulip', 'Tulip'], ['mushroom', 'Mushroom'], ['cat', 'Cat'], ['paw', 'Paw'], ['anchor', 'Anchor'],
    ['sheep', 'Sheep'], ['fish', 'Fish'], ['butterfly', 'Butterfly']]
};
const presets = Object.values(patternGroups).flat();
// Motifs drawn cell by cell, from the largest to the smallest: # is color 2, o is color 3.
const motifs = {
  bird: [
    ['..###.........', '.#####......#.', '##.###.....##.', '.######...###.', '..###########.', '..##ooo#####..', '..###ooo###...', '...#######....', '.....#.#......', '....##.##.....'],
    ['.##....#', '#.##..##', '.#######', '.##oo##.', '..####..', '...#.#..']
  ],
  sheep: [
    ['....##.##.##..', '...##########.', '.oo###########', 'o.oo##########', 'oooo##########', '.oo###########', '...##########.', '....########..', '....oo...oo...', '....oo...oo...'],
    ['..##.##.', '.#######', 'oo######', 'oo######', '..#####.', '..o..o..']
  ],
  fish: [
    ['.....####.....', '...#######...#', '..#.##oo##..##', '.#####oo######', '.#####oo######', '..####oo##..##', '...#######...#', '.....####.....'],
    ['..###..#', '.#.##.##', '#######.', '.####.##', '..###..#']
  ],
  butterfly: [
    ['....#...#....', '###..#.#..###', '#oo##.#.##oo#', '#ooo#####ooo#', '.###########.', '...#######...', '..#########..', '.##oo###oo##.', '.##o#.#.#o##.', '..##.....##..'],
    ['##.#.#.##', '#o#.#.#o#', '#oo###oo#', '.#######.', '#o#.#.#o#', '##..#..##'],
    ['##.#.##', '#o###o#', '.#####.', '##.#.##']
  ],
  selbu: [
    ['..#....#..', '..##..##..', '##.####.##', '.##.##.##.', '..##..##..', '..##..##..', '.##.##.##.', '##.####.##', '..##..##..', '..#....#..'],
    ['..#..#..', '..####..', '##.##.##', '.##..##.', '.##..##.', '##.##.##', '..####..', '..#..#..'],
    ['.#..#.', '#.##.#', '.#..#.', '.#..#.', '#.##.#', '.#..#.']
  ],
  rose: [
    ['...#....o...', '...##..oo...', '...###ooo...', 'ooo.##oo.###', '.ooo.#o.###.', '..ooo..###..', '..###..ooo..', '.###.o#.ooo.', '###.oo##.ooo', '...ooo###...', '...oo..##...', '...o....#...'],
    ['...#..o...', '...##oo...', '...##oo...', 'ooo.#o.###', '.ooo..###.', '.###..ooo.', '###.o#.ooo', '...oo##...', '...oo##...', '...o..#...'],
    ['..#..o..', '..##oo..', 'oo.#o.##', '.oo..##.', '.##..oo.', '##.o#.oo', '..oo##..', '..o..#..'],
    ['.#..o.', 'o.#o.#', '.o..#.', '.#..o.', '#.o#.o', '.o..#.']
  ],
  snowflake: [
    ['...#.#.#...', '....###....', '..#..#..#..', '#..#.#.#..#', '.#..###..#.', '###########', '.#..###..#.', '#..#.#.#..#', '..#..#..#..', '....###....', '...#.#.#...'],
    ['....#....', '.#.###.#.', '..#.#.#..', '.#.###.#.', '#########', '.#.###.#.', '..#.#.#..', '.#.###.#.', '....#....'],
    ['..###..', '.#.#.#.', '#.###.#', '#######', '#.###.#', '.#.#.#.', '..###..'],
    ['#.#.#', '.###.', '#####', '.###.', '#.#.#']
  ],
  deer: [
    ['#.#..#.......', '#.#.##.......', '.###.#.......', '...###.......', '.####........', '#####.......#', '..###########', '..##########.', '..##########.', '..##.....###.', '..#.#....#.#.', '..#.#....#.#.'],
    ['#.#..#.......', '#.#.##.......', '.#####.......', '.####.......#', '#####.......#', '..###########', '..##########.', '..##########.', '..##.....###.', '..#.#....#.#.'],
    ['#.#......', '.##......', '###......', '..#######', '..######.', '..######.', '..#....#.', '..#....#.'],
    ['#....', '##...', '.####', '.####', '.#..#']
  ],
  stag: [
    ['#..#......#..#', '#..#......#..#', '##.#......#.##', '.####....####.', '...##....##...', '....##..##....', '.##.######.##.', '..##########..', '....######....', '....#.##.#....', '.....####.....', '......oo......'],
    ['#..#......#..#', '##.#......#.##', '.####....####.', '...##....##...', '....##..##....', '.##.######.##.', '..##########..', '....#.##.#....', '.....####.....', '......oo......'],
    ['#.#..#.#', '.##..##.', '..#..#..', '.######.', '..####..', '..####..', '...oo...'],
    ['#...#', '.#.#.', '.###.', '.###.', '..o..']
  ],
  heart: [
    ['..##...##..', '.####.####.', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
    ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
    ['.#.#.', '#####', '.###.', '..#..']
  ],
  star: [
    ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.###...###.', '.##.....##.'],
    ['...#...', '..###..', '#######', '.#####.', '.##.##.', '.#...#.'],
    ['..#..', '#####', '.###.', '.#.#.']
  ],
  leaf: [
    ['....#....', '...###...', '..##o##..', '.###o###.', '.###o###.', '####o####', '####o####', '.###o###.', '..##o##..', '...#o#...', '....o....'],
    ['....#....', '...###...', '..##o##..', '.###o###.', '####o####', '####o####', '.###o###.', '..##o##..', '...#o#...', '....o....'],
    ['..#..', '.#o#.', '##o##', '##o##', '.#o#.', '..o..'],
    ['.#.', '#o#', '#o#', '.o.']
  ],
  fir: [
    ['.....#.....', '....###....', '...#####...', '....###....', '...#####...', '..#######..', '...#####...', '..#######..', '.#########.', '###########', '.....o.....', '.....o.....'],
    ['.....#.....', '....###....', '...#####...', '....###....', '...#####...', '..#######..', '...#####...', '.#########.', '###########', '.....o.....'],
    ['...#...', '..###..', '.#####.', '..###..', '.#####.', '#######', '...o...'],
    ['..#..', '.###.', '#####', '..o..']
  ],
  flower: [
    ['..##.##..', '.#######.', '#########', '###ooo###', '.##ooo##.', '###ooo###', '#########', '.#######.', '..##.##..'],
    ['.##.##.', '#######', '##ooo##', '.#ooo#.', '##ooo##', '#######', '.##.##.'],
    ['.#.#.', '#####', '.#o#.', '#####', '.#.#.']
  ],
  rosette: [
    ['...###...', '.##.#.##.', '.##.#.##.', '#...o...#', '###ooo###', '#...o...#', '.##.#.##.', '.##.#.##.', '...###...'],
    ['...#...', '..###..', '.##.##.', '##.o.##', '.##.##.', '..###..', '...#...'],
    ['#.#.#', '.###.', '#####', '.###.', '#.#.#']
  ],
  tulip: [
    ['..#..##..#..', '..##.##.##..', '..########..', '..########..', '...######...', '....####....', '.....oo.....', 'oo...oo...oo', '.oo..oo..oo.', '..oo.oo.oo..', '...oooooo...', '.....oo.....'],
    ['.#..##..#.', '.##.##.##.', '.########.', '.########.', '..######..', '...####...', 'oo..oo..oo', '.oo.oo.oo.', '..oooooo..', '....oo....'],
    ['#.#.#', '#####', '#####', '.###.', '..o..', 'o.o.o', '.ooo.'],
    ['#.#.#', '#####', '.###.', '..o..', '.ooo.']
  ],
  mushroom: [
    ['....oooooo....', '..oooo..oooo..', '.oo..oooooooo.', '.oo..oooo..oo.', 'ooooooooo..ooo', 'oooooooooooooo', '.....#..#.....', '.....#..#.....', '.....#..#.....', '....#....#....', '....######....'],
    ['....oooooo....', '..oooo..oooo..', '.oo..oooooooo.', '.oo..oooo..oo.', 'ooooooooo..ooo', 'oooooooooooooo', '.....#..#.....', '.....#..#.....', '....#....#....', '....######....'],
    ['..oooo..', '.o.oo.o.', 'oooooooo', 'oooooooo', '...##...', '...##...', '..####..'],
    ['.ooo.', 'ooooo', '..#..', '..#..']
  ],
  cat: [
    ['.#..........#.', '.##........##.', '.####....####.', '.############.', '##############', '###..####..###', '###..####..###', '##############', '######oo######', '.####.##.####.', '..##########..'],
    ['.#..........#.', '.###......###.', '.############.', '##############', '##..######..##', '##..######..##', '##############', '######oo######', '.####.##.####.', '..##########..'],
    ['#......#', '##....##', '########', '#.####.#', '########', '###oo###', '.######.'],
    ['#...#', '#####', '#.#.#', '.###.']
  ],
  paw: [
    ['...##....##...', '...##....##...', '##.##....##.##', '##..........##', '##...####...##', '....######....', '...########...', '..##########..', '..##########..', '...###..###...'],
    ['..#..#..', '#.#..#.#', '#......#', '..####..', '.######.', '.######.'],
    ['.#.#.', '#.#.#', '.###.', '.###.']
  ],
  anchor: [
    ['.......##.......', '......#..#......', '.......##.......', '.....######.....', '.......##.......', '.......##.......', '.#.....##.....#.', '###....##....###', '.##....##....##.', '..###..##..###..', '....########....', '......####......'],
    ['......#......', '.....#.#.....', '......#......', '....#####....', '......#......', '......#......', '.#....#....#.', '###...#...###', '.###..#..###.', '...#######...'],
    ['...#...', '..#.#..', '...#...', '..###..', '...#...', '#..#..#', '##.#.##', '.#####.'],
    ['..#..', '.###.', '..#..', '#.#.#', '.###.']
  ]
};
// Bands and tiles. Extra stitches widen only the listed columns, extra rows the listed rows; -2 and -1 are plain lines before and after.
const tiles = {
  crown: [
    {art: ['........', '#..#..#.', '#..#..#.', '##.#.##.', '#######.', '#.#.#.#.', '#######.', '........', 'oooooooo', '........'], cols: [7], rows: [0, 7, 9]},
    {art: ['......', '#.#.#.', '#####.', '#.#.#.', '#####.', '......'], cols: [5], rows: [0, 5]},
    {art: ['....', '#.#.', '###.', '....'], cols: [3], rows: [0, 3]}
  ],
  honeycomb: [
    {art: ['#.......', '#...o...', '#.......', '.#.....#', '..#...#.', '...#.#..', '....#...', 'o...#...', '....#...', '...#.#..', '..#...#.', '.#.....#'], cols: [2, 6], rows: [0, 6]},
    {art: ['#.....', '#.....', '#.....', '.#...#', '..#.#.', '...#..', '...#..', '...#..', '..#.#.', '.#...#'], cols: [2, 4], rows: [1, 6]},
    {art: ['#.....', '#.....', '.#...#', '..#.#.', '...#..', '...#..', '..#.#.', '.#...#'], cols: [2, 4], rows: [0, 4]},
    {art: ['#...', '.#.#', '..#.', '.#.#'], cols: [-1], rows: [0, 2]}
  ],
  steps: [
    {art: ['####...#', '...#....', '...#....', '...#....', '...#####', '.......#', '.......#', '.......#'], cols: [1, 5], rows: [1, 5]},
    {art: ['##.#', '.#..', '.###', '...#'], cols: [0, 2], rows: [1, 3]}
  ],
  weave: [
    {art: ['#####.#.', '....#.#.', '#####.#.', '....#.#.', '#.#.####', '#.#.....', '#.#.####', '#.#.....'], cols: [1, 5], rows: [1, 5]},
    {art: ['##.#', '...#', '.###', '.#..'], cols: [0, 2], rows: [0, 2]}
  ],
  lattice: [
    {art: ['####', '#...', '#...', '#...'], cols: [2], rows: [2]}
  ],
  dashes: [
    {art: ['####..', '......', '#..###', '......'], cols: [1, 4], rows: [1, 3]},
    {art: ['##..', '....', '..##', '....'], cols: [1, 3], rows: [1, 3]}
  ],
  bricks: [
    {art: ['#######.', '#######.', '........', '###.####', '###.####', '........'], cols: [1, 5], rows: [0, 3]},
    {art: ['###.', '....', '#.##', '....'], cols: [0, 2], rows: [1, 3]}
  ],
  rain: [
    {art: ['#...', '#...', '#...', '..#.', '..#.', '..#.'], cols: [1, 3], rows: [0, 3]}
  ],
  mountains: [
    {art: ['................', '....oo..........', '...oooo.........', '..oo#ooo........', '..#######..oo...', '.########.oooo..', '.#########o##oo.', '################', '################', '################', '................'], cols: [0, 15], rows: [0]},
    {art: ['........', '..o.....', '.ooo..o.', '.###.ooo', '########', '########', '........'], cols: [0, 4], rows: [0, 6]},
    {art: ['....', '.o..', '###.', '####'], cols: [3], rows: [0]}
  ],
  forest: [
    {art: ['................', '....#...........', '...###..........', '..#####.....#...', '...###.....###..', '..#####...#####.', '.#######...###..', '..#####...#####.', '.#######.#######', '....o.......o...', '................'], cols: [-1, 8], rows: [-1, -2]},
    {art: ['........', '...#....', '..###...', '.#####..', '..###...', '.#####..', '...o....', '........'], cols: [-1], rows: [-2, -1]},
    {art: ['.#..', '###.', '###.', '.o..', '....'], cols: [3], rows: [4]}
  ],
  dancers: [
    {art: ['........', '...##...', '#..##..#', '.######.', '..####..', '...##...', '..oooo..', '.oooooo.', '.oooooo.', '..#..#..', '.##..##.', '........'], cols: [0, 7], rows: [-2, -1]},
    {art: ['......', '..##..', '######', '..##..', '.oooo.', '.oooo.', '.#..#.', '......'], cols: [0, 5], rows: [-2, -1]},
    {art: ['.#..', '####', '.o..', 'ooo.', '....'], cols: [3], rows: [4]}
  ],
  oxo: [
    {art: ['oooooooooooooooo', '................', '..####...#....#.', '.#....#...#..#..', '.#.oo.#....##...', '.#.oo.#....##...', '.#....#...#..#..', '..####...#....#.', '................', 'oooooooooooooooo'], cols: [0, 7, 8, 15], rows: [-1, 1, 8]},
    {art: ['oooooooo', '........', '.###.#.#', '.#.#..#.', '.###.#.#', '........'], cols: [0, 4], rows: [1, 5]},
    {art: ['#.#.', '.#..', '#.#.', '....'], cols: [3], rows: [3]}
  ],
  border: [
    {art: ['oooooooo', '........', '...##...', '..####..', '.##..##.', '##.oo.##', '##.oo.##', '.##..##.', '..####..', '...##...', '........'], cols: [0, 7], rows: [1, 10]},
    {art: ['oooooo', '......', '..##..', '.####.', '##oo##', '.####.', '..##..', '......'], cols: [0, 5], rows: [1, 7]},
    {art: ['.#..', '#o#.', '.#..', '....'], cols: [3], rows: [3]}
  ],
  snowfall: [
    {art: ['.#......', '###..o..', '.#......', '.....#..', '.o..###.', '.....#..'], cols: [3, 7], rows: [-1]},
    {art: ['.#..', '###.', '.#..', '....'], cols: [3], rows: [3]}
  ],
  seeds: [
    {art: ['#...', '....', '..#.', '....'], cols: [1, 3], rows: [1, 3]}
  ],
  houndstooth: [
    {art: ['.#..', '.###', '###.', '..#.'], cols: [-1], rows: [-1]}
  ],
  braid: [
    {art: ['##..oo.', '.##oo..', '..##...', '.oo##..', 'oo..##.', 'oo..##.', '.oo##..', '..oo...', '.##oo..', '##..oo.'], cols: [-1], rows: [4, 9]},
    {art: ['#.o.', '.#..', 'o.#.', '.o..'], cols: [3], rows: [0, 2]}
  ],
  key: [
    {art: ['......', '#####.', '#...#.', '#.#.#.', '#.###.', '#.....', '######'], cols: [1, 3], rows: [0, -1]},
    {art: ['....', '###.', '#.#.', '####'], cols: [1], rows: [0]}
  ]
};
// The version that looks the largest with a plain line on every side, so the copies never touch.
// A repeat too small for that gets the smallest one, reduced evenly and kept apart by one plain line.
function motifVersion(kind, cols, rows) {
  const scaleOf = art => Math.floor(Math.min((cols - 2) / art[0].length, (rows - 2) / art.length));
  // A detailed version is better than a small one enlarged to the same size.
  const area = art => art[0].length * art.length * scaleOf(art) ** 2 / (scaleOf(art) > 1 ? 2 : 1);
  const fitting = motifs[kind].filter(art => scaleOf(art) >= 1);
  const art = fitting.length ? fitting.reduce((best, next) => area(next) > area(best) ? next : best) : squeezeArt(motifs[kind].at(-1), Math.max(1, cols - 1), Math.max(1, rows - 1));
  return {art, scale: Math.max(1, scaleOf(art))};
}
// Redraws a grid for another size. Every new cell takes the color that covers most of it; the background gives way, so thin lines survive.
function stretchCells(cells, cols, rows) {
  const cover = (size, length) => Array.from({length: size}, (_, i) => {
    const from = i * length / size, to = (i + 1) * length / size, lines = [];
    for (let line = Math.floor(from + 1e-9); line < to - 1e-9; line++) lines.push([line, Math.min(line + 1, to) - Math.max(line, from)]);
    return lines;
  });
  const across = cover(cols, cells[0].length), down = cover(rows, cells.length);
  const weight = cols < cells[0].length || rows < cells.length ? 1.6 : 1.001;
  return down.map(ys => across.map(xs => {
    const votes = {};
    for (const [y, height] of ys) for (const [x, width] of xs) { const color = cells[y][x]; votes[color] = (votes[color] || 0) + height * width * (color ? weight : 1); }
    return Number(Object.keys(votes).reduce((best, next) => votes[next] > votes[best] + 1e-9 ? next : best));
  }));
}
// The closest version enlarged evenly until it reaches the plain frame.
function stretchMotif(kind, cols, rows) {
  const room = art => Math.min((cols - 2) / art[0].length, (rows - 2) / art.length);
  const art = motifs[kind].find(version => room(version) >= 1);
  return art && stretchCells(art.map(row => [...row].map(markColor)), Math.round(art[0].length * room(art)), Math.round(art.length * room(art)));
}
function drawMotif(kind, cols, rows, stretch) {
  const {art, scale} = motifVersion(kind, cols, rows);
  const motif = (stretch && stretchMotif(kind, cols, rows)) || Array.from({length: art.length * scale}, (_, y) => Array.from({length: art[0].length * scale}, (_, x) => markColor(art[Math.floor(y / scale)][Math.floor(x / scale)])));
  const cells = Array.from({length: rows}, () => Array(cols).fill(0));
  const width = motif[0].length, height = motif.length;
  const across = Math.max(1, Math.floor(cols / (width + 2))), upward = Math.max(1, Math.floor(rows / (height + 2)));
  const start = (i, size, count, length) => Math.floor((i + 0.5) * size / count - length / 2);
  for (let j = 0; j < upward; j++) for (let i = 0; i < across; i++) {
    const left = start(i, cols, across, width), top = start(j, rows, upward, height);
    motif.forEach((row, y) => row.forEach((color, x) => { cells[top + y][left + x] = color; }));
  }
  return cells;
}
function markColor(mark) { return '.#o'.indexOf(mark); }
function squeezeArt(art, cols, rows) {
  const share = Math.min(1, cols / art[0].length, rows / art.length), width = Math.max(1, Math.floor(art[0].length * share)), height = Math.max(1, Math.floor(art.length * share));
  const at = (i, size, length) => { const from = Math.min(i, size - 1 - i), side = Math.min(length - 1, Math.floor((from + 0.5) * length / size)); return i === from ? side : length - 1 - side; };
  const small = Array.from({length: height}, (_, y) => Array.from({length: width}, (_, x) => art[at(y, height, art.length)][at(x, width, art[0].length)]).join(''));
  // A drawing reduced to nothing becomes a plain dot.
  return small.some(row => /[^.]/.test(row)) ? small : small.map(row => '#'.repeat(row.length));
}
// Source lines for a side of the repeat: whole copies, with the extra lines put only where the drawing allows it.
function tileLines(size, length, neutral) {
  const count = Math.floor(size / length), lines = [];
  for (let i = 0; i < count; i++) {
    const extra = Math.floor((i + 1) * size / count) - Math.floor(i * size / count) - length, added = {};
    for (let n = 0; n < extra; n++) { const line = neutral[n % neutral.length]; added[line] = (added[line] || 0) + 1; }
    lines.push(...Array(added[-2] || 0).fill(-1));
    for (let line = 0; line < length; line++) lines.push(...Array(1 + (added[line] || 0)).fill(line));
    lines.push(...Array(added[-1] || 0).fill(-1));
  }
  return lines;
}
function drawTile(kind, cols, rows) {
  const fitting = tiles[kind].filter(({art}) => art[0].length <= cols && art.length <= rows);
  if (!fitting.length) fitting.push({art: squeezeArt(tiles[kind].at(-1).art, cols, rows), cols: [-1], rows: [-1]});
  // A smaller version is taken only when the larger one would be stretched too much.
  const cost = ({art}, i) => cols / Math.floor(cols / art[0].length) / art[0].length + i * 0.8;
  const tile = fitting.reduce((best, next) => cost(next, tiles[kind].indexOf(next)) < cost(best, tiles[kind].indexOf(best)) ? next : best);
  const xs = tileLines(cols, tile.art[0].length, tile.cols), ys = tileLines(rows, tile.art.length, tile.rows);
  return ys.map(y => xs.map(x => markColor(tile.art[y]?.[x] ?? '.')));
}
// Splits a long or tall repeat into equal parts, so the shapes keep their proportions.
function splitRepeat(cols, rows) {
  const parts = size => Array.from({length: size}, (_, i) => i + 1).filter(n => size % n === 0 && (n === 1 || size / n >= 4));
  let best = [1, 1], lowest = Infinity;
  for (const n of parts(cols)) for (const m of parts(rows)) {
    const cost = Math.abs(Math.log(cols / n / (rows / m) / 1.2)) + 0.35 * Math.log(n * m);
    if (cost < lowest - 1e-9) { lowest = cost; best = [n, m]; }
  }
  return [cols / best[0], rows / best[1]];
}
// Patterns made of shapes, drawn in one part of the repeat. a and b count cells from the middle, R and Q are their largest values.
const shapes = {
  squares: ({a, b, R, Q}) => { const ring = Math.min(R - a, Q - b); return ring % 2 ? ring % 4 === 1 ? 1 : 2 : 0; },
  hourglass: ({x, y, cols, rows}) => x > 0 && y > 0 && Math.abs(x - cols / 2) * Math.max(1, rows / 2 - 1) <= Math.abs(y - rows / 2) * Math.max(1, cols / 2 - 1) + 0.5 ? 1 : 0,
  gingham: ({x, y, u, v}) => u < 0 && v < 0 ? 1 : u < 0 || v < 0 ? (x + y) % 2 : 0,
  diamonds: ({a, b, R, Q}) => a * Math.max(1, Q - 1) + b * Math.max(1, R - 1) <= Math.max(1, Q - 1) * Math.max(1, R - 1) ? 1 : 0,
  zigzag: ({u, y, cols, rows}) => Math.abs(y - (1 - Math.abs(u)) * (rows - 1)) < Math.max(1, (rows - 1) * 2 / cols) / 2 + 0.4 ? 1 : 0,
  checker: ({u, v}) => u < 0 === v < 0 ? 0 : 1,
  dots: ({x, y, cols, rows}) => {
    const size = Math.max(1, Math.round(Math.min(cols, rows) * 0.36)), left = Math.round(cols / 4 - size / 2), top = Math.round(rows / 4 - size / 2);
    return [0, 1].some(half => {
      const dx = x - left - half * (cols >> 1) - (size - 1) / 2, dy = y - top - half * (rows >> 1) - (size - 1) / 2;
      return Math.max(Math.abs(dx), Math.abs(dy)) <= (size - 1) / 2 && Math.hypot(dx, dy) <= size / 2 + 0.1;
    }) ? 1 : 0;
  },
  stripes: ({v}) => v < 0 ? 1 : 0,
  vertical: ({u}) => u < 0 ? 1 : 0,
  diagonal: ({x, y, cols, rows}) => (x / cols + y / rows) % 1 < 0.5 ? 1 : 0,
  cross: ({a, b, cols, rows}) => Math.min(a, b) < Math.max(1, Math.round(Math.min(cols, rows) / 8)) ? 1 : 0,
  argyle: ({a, b, R, Q}) => {
    const line = R >= Q ? b === Math.round(a * Q / Math.max(1, R)) : a === Math.round(b * R / Math.max(1, Q));
    return line ? 2 : a * Q + b * R <= R * Q * 0.8 ? 1 : 0;
  },
  triangles: ({a, y, R, rows}) => (y > 0 || rows < 5) && a <= Math.round(y * R / (rows - 1)) ? 1 : 0,
  waves: ({u, v, cols, rows}) => {
    const steep = Math.abs(Math.cos(u * Math.PI)) * rows / cols * Math.PI / 2;
    return Math.abs(v - 0.5 * Math.sin(u * Math.PI)) * rows / 2 < Math.max(rows / 10, 0.6, steep / 2 + 0.4) ? 1 : 0;
  }
};
function drawShape(kind, cols, rows) {
  const [width, height] = splitRepeat(cols, rows);
  return Array.from({length: rows}, (_, j) => Array.from({length: cols}, (_, i) => {
    const x = i % width, y = j % height;
    return shapes[kind]({
      x, y, cols: width, rows: height, u: (x + 0.5) / width * 2 - 1, v: (y + 0.5) / height * 2 - 1,
      a: Math.floor(Math.abs(x - (width - 1) / 2)), b: Math.floor(Math.abs(y - (height - 1) / 2)), R: (width - 1) >> 1, Q: (height - 1) >> 1
    });
  }));
}
// With `stretch` a motif grows to fill the repeat instead of keeping its drawn size.
function generatePattern(kind, cols, rows, stretch = false) {
  const cells = (motifs[kind] ? drawMotif : tiles[kind] ? drawTile : drawShape)(kind, cols, rows, stretch);
  if (cells.every(row => row.every(cell => cell === cells[0][0]))) {
    return Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => (x + y) % 2));
  }
  return cells;
}
// Random patterns. Every style is built from parts that repeat around and upward without a seam.
function randomPattern(style, cols, rows, colors) {
  const int = (from, to) => from + Math.floor(Math.random() * (to - from + 1));
  const pick = list => list[int(0, list.length - 1)];
  const chance = share => Math.random() < share;
  const empty = (width, height) => Array.from({length: height}, () => Array(width).fill(0));
  const periods = (length, from, to) => { const found = []; for (let p = from; p <= to; p++) if (length % p === 0) found.push(p); return found.length ? found : [length]; };
  const brightness = hex => [1, 3, 5].reduce((sum, at, i) => sum + Number.parseInt(hex.slice(at, at + 2), 16) * [0.3, 0.59, 0.11][i], 0);
  const far = (a, b) => Math.abs(brightness(colors[a]) - brightness(colors[b]));
  // The main yarn must stand out from the background, the second one from both if it can.
  const others = colors.map((_, i) => i).slice(1), strong = others.filter(i => far(i, 0) > 90);
  const main = pick(strong.length ? strong : others);
  const spare = others.filter(i => i !== main), clear = spare.filter(i => far(i, 0) > 45 && far(i, main) > 30);
  const second = pick(clear.length ? clear : spare);
  const inks = [0, main, second];
  const put = (cells, part, left, top) => part.forEach((row, y) => row.forEach((mark, x) => {
    if (mark && cells[top + y]) cells[top + y][(left + x + cols) % cols] = inks[mark];
  }));
  const alone = (cells, x, y) => [-1, 0, 1].every(dy => [-1, 0, 1].every(dx => !cells[(y + dy + rows) % rows][(x + dx + cols) % cols]));
  const scatter = (cells, ink) => {
    const px = pick(periods(cols, 3, 8)), py = pick(periods(rows, 3, 6));
    const dots = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((x + (Math.floor(y / py) % 2 && rows / py % 2 === 0 ? px >> 1 : 0)) % px === 0 && y % py === 0 && alone(cells, x, y)) dots.push([x, y]);
    dots.forEach(([x, y]) => { cells[y][x] = ink; });
  };

  // A narrow band of 1 to `most` rows.
  const band = most => {
    const p = pick(periods(cols, 2, 8)), ink = chance(0.5) ? 1 : 2, half = p >> 1, from = (x, y) => Math.abs(x % p - half);
    const line = test => Array.from({length: cols}, (_, x) => test(x) ? ink : 0);
    const kinds = [() => [line(() => true)], () => [line(x => x % p === 0)], () => [line(x => x % p < Math.ceil(p / 2))]];
    if (most > 1) kinds.push(() => [line(x => x % p < half), line(x => x % p >= half)], () => [line(() => true), line(x => x % p === 0)]);
    if (most > 2) kinds.push(() => [line(() => true), line(x => x % p === half), line(() => true)], () => [0, 1, 2].map(y => line(x => from(x) === y)), () => [0, 1, 2].map(y => line(x => from(x) <= y)));
    if (most > 3) kinds.push(() => [line(() => true), Array(cols).fill(0), line(x => x % p < half), Array(cols).fill(0)].slice(0, most));
    return pick(kinds)();
  };
  // A star or a snowflake with eight equal parts.
  const flake = size => {
    const r = (size - 1) / 2, petals = r > 2 && chance(0.45), wide = int(1, Math.max(1, Math.floor(r / 2))), ring = int(1, Math.max(1, r - 1)), diagonal = int(0, r), tone = int(0, 2);
    const branches = Array.from({length: r > 3 ? 2 : 1}, () => ({at: int(1, r), slant: chance(0.7), length: int(1, 2)}));
    return Array.from({length: size}, (_, y) => Array.from({length: size}, (_, x) => {
      const a = Math.max(Math.abs(x - r), Math.abs(y - r)), b = Math.min(Math.abs(x - r), Math.abs(y - r));
      const on = petals ? b > 0 && a - b >= 1 && a - b <= wide + 1 && b <= r - wide || a === 0
        : b === 0 || (a === b && a <= diagonal) || branches.some(({at, slant, length}) => b <= length && a === (slant ? at + b : at));
      return !on ? 0 : tone === 0 && a <= ring && !petals || tone === 1 && a === 0 || tone === 2 && petals && Math.abs(x - r) > Math.abs(y - r) ? 2 : 1;
    }));
  };

  const styles = {
    nordic() {
      const cells = empty(cols, rows);
      if (rows < 7 || cols < 5) { for (let y = 0; y < rows; y += 2) put(cells, band(1), 0, y); return cells; }
      const edge = int(0, Math.min(5, Math.floor((rows - 7) / 2))), top = edge ? band(edge) : [], space = rows - 2 * top.length - (top.length ? 2 : 0);
      const copies = pick([1, 2, 3].filter(n => cols % n === 0 && cols / n >= 5 && (n > 1 || cols < 24))) || 1, room = cols / copies;
      const pictures = [['selbu', 12, 12], ['rose', 12, 12], ['snowflake', 11, 11], ['deer', 16, 12], ['stag', 16, 12]].filter(([, w, h]) => w <= room && h <= space);
      const largest = Math.min(room, top.length ? space : rows - 1) - 1, odd = Math.max(3, largest - (largest % 2 ? 0 : 1));
      const motif = pictures.length && chance(0.4) ? (([kind, w, h]) => generatePattern(kind, w, h))(pick(pictures)) : flake(pick([odd, Math.max(3, odd - 2)]));
      const from = Math.floor((rows - motif.length) / 2);
      for (let n = 0; n < copies; n++) put(cells, motif, n * room + Math.floor((room - motif[0].length) / 2), from);
      put(cells, top, 0, 0); put(cells, [...top].reverse(), 0, rows - top.length);
      if (chance(0.6)) scatter(cells, pick([main, second]));
      return cells;
    },
    geometric() {
      const px = pick(periods(cols, 4, 32)), py = pick(periods(rows, 4, 24)), n = int(3, 6), step = pick(periods(rows, 3, 8)), shape = int(0, 4);
      const order = Array.from({length: Math.max(n, step)}, () => pick([0, 0, main, main, second])); order[0] = main; order[1] = 0;
      const shift = rows / py % 2 === 0 && px % 2 === 0 && chance(0.5) ? px / 2 : 0;
      return Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => {
        const u = Math.floor(Math.abs((x + (Math.floor(y / py) % 2) * shift) % px - (px - 1) / 2)), v = Math.floor(Math.abs(y % py - (py - 1) / 2));
        return order[shape === 0 ? (u + v) % n : shape === 1 ? Math.max(u, v) % n : shape === 2 ? (u + y) % step : shape === 3 ? Math.abs(u - v) % n : Math.min(u, v) % n];
      }));
    },
    simple() {
      if (chance(0.35)) {
        const cells = empty(cols, rows);
        for (let y = 0; y < rows;) { const part = band(Math.min(3, rows - y)); put(cells, part, 0, y); y += part.length + int(1, 2); }
        return cells;
      }
      const px = pick(periods(cols, 2, 8)), py = pick(periods(rows, 2, 6)), share = 0.2 + Math.random() * 0.25, toned = int(0, 3 * py);
      const tile = empty(px, py).map((row, y) => { row.forEach((_, x) => { if (x <= px - 1 - x && chance(share)) row[x] = row[px - 1 - x] = y === toned ? second : main; }); return row; });
      return Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => tile[y % py][x % px]));
    },
    pictures() {
      const cells = empty(cols, rows), edge = rows > 15 ? band(int(1, 3)) : [], kind = pick(['tulip', 'mushroom', 'cat', 'paw', 'anchor', 'heart', 'star', 'leaf', 'fir', 'flower']);
      const copies = cols >= 20 && cols % 2 === 0 ? pick([1, 2]) : 1, room = cols / copies, height = rows - 2 * edge.length;
      for (let n = 0; n < copies; n++) put(cells, generatePattern(kind, room, height), n * room, edge.length);
      put(cells, edge, 0, 0); put(cells, [...edge].reverse(), 0, rows - edge.length);
      if (chance(0.7)) scatter(cells, pick([main, second]));
      return cells;
    }
  };
  for (let attempt = 0; attempt < 30; attempt++) {
    const cells = styles[style](), filled = cells.flat().filter(Boolean).length;
    if (filled >= cols * rows * 0.1 && filled <= cols * rows * 0.85) return cells;
  }
  return Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => (x + y) % 2 ? main : 0));
}
