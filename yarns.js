'use strict';
// Recommended needles and stockinette gauge as printed on shop and maker pages, checked in January 2027.
// Yarn: [name, needles from, needles to, stitches in 10 cm, rows in 10 cm]; a printed gauge range is stored as its middle.
const yarnBrands = [
  // lindehobby.com
  {brand: 'DROPS', alias: 'дропс гарнстудио garnstudio', yarns: [
    ['Alaska', 5, 5, 17, 22],
    ['Air', 5, 5, 17, 22],
    ['Alpaca', 3, 3, 24, 32],
    ['Andes', 9, 9, 10, 14],
    ['Baby Merino', 3, 3, 24, 32],
    ['Belle', 4, 4, 21, 28],
    ['Big Merino', 5, 5, 17, 22],
    ['Bomull-Lin', 5, 5, 17, 22],
    ['Brushed Alpaca Silk', 5, 5, 17, 22],
    ['Cotton Light', 4, 4, 21, 28],
    ['Cotton Merino', 4, 4, 21, 28],
    ['Daisy', 4, 4, 21, 28],
    ['Fabel', 3, 3, 24, 32],
    ['Flora', 3, 3, 24, 32],
    ['Karisma', 4, 4, 21, 28],
    ['Kid-Silk', 3.5, 3.5, 23, 30],
    ['Lima', 4, 4, 21, 28],
    ['Melody', 8, 8, 12, 14],
    ['Merino Extra Fine', 4, 4, 21, 28],
    ['Muskat', 4, 4, 21, 28],
    ['Nepal', 5, 5, 17, 22],
    ['Nord', 3, 3, 24, 32],
    ['Paris', 5, 5, 17, 22],
    ['Polaris', 12, 12, 8, 10],
    ['Puna', 4, 4, 21, 28],
    ['Safran', 3, 3, 24, 32],
    ['Sky', 4, 4, 21, 28],
    ['Snow', 9, 9, 10, 14]
  ]},
  // kudel.ru, lankava.fi, rozetka.com.ua
  {brand: 'Alize', alias: 'ализе ализэ', yarns: [
    ['Angora Gold', 3, 6, 21, 28],
    ['Lanagold 800', 2, 4, 30, 40],
    ['Superlana Tig', 2, 2.5, 31, 40]
  ]},
  // kudel.ru, supernitki.ru
  {brand: 'Gazzal', alias: 'газзал газал', yarns: [
    ['Viking', 8, 8, 12, 14],
    ['Wool 90', 5, 5.5, 20, 26],
    ['Wool 175', 3.5, 4, 30, 40]
  ]},
  // kudel.ru
  {brand: 'Nako', alias: 'нако', yarns: [
    ['Alaska', 4, 4.5, 15, 21],
    ['Arctic', 4, 7, 12, 15],
    ['Astra', 3, 3.5, 25, 38],
    ['Baby Tweed New', 3.5, 4, 25, 29],
    ['Bebe 100', 3, 3.5, 26, 34],
    ['Bonbon Classic', 4.5, 5, 14, 20],
    ['Bonbon Ince', 3.5, 4, 18, 27],
    ['Bonbon Kristal', 3, 3.5, 21, 30],
    ['Calico', 4, 4.5, 22, 30],
    ['Elit Baby', 3.5, 4.5, 22, 28],
    ['Nakolen', 4.5, 5, 18, 24],
    ['Paris', 3.5, 4, 20, 27],
    ['Senet', 3, 4, 22, 33],
    ['Superlambs 25', 4.5, 5, 19, 22],
    ['Vizon', 4, 5, 19, 26]
  ]},
  // kudel.ru, rozetka.com.ua
  {brand: 'YarnArt', alias: 'ярнарт', yarns: [
    ['Baby', 3.5, 3.5, 22, 30],
    ['Jeans', 3.5, 4, 24, 30],
    ['Merino Bulky', 7, 7, 12, 15]
  ]},
  // kudel.ru
  {brand: 'Пехорка', alias: 'pehorka pekhorka', yarns: [
    ['Австралийский меринос', 2.5, 3, 24, 33],
    ['Детская новинка', 2.5, 3, 28, 38],
    ['Овечья', 4, 4.5, 21, 28],
    ['Секрет успеха', 3, 4, 22, 30]
  ]},
  // kudel.ru
  {brand: 'Троицкая', alias: 'troitskaya', yarns: [
    ['Купец', 4.5, 4.5, 18, 24],
    ['Селена', 4.5, 4.5, 16, 22],
    ['Шотландский твид', 3.5, 3.5, 26, 29]
  ]},
  // knitrowan.com, woolwarehouse.co.uk
  {brand: 'Rowan', alias: 'роуэн рован', yarns: [
    ['Alpaca Classic', 3.75, 3.75, 23, 31],
    ['Alpaca Soft DK', 4, 4, 22, 30],
    ['Big Wool', 15, 15, 7.5, 10],
    ['Cotton Glacé', 3.25, 3.25, 23, 32],
    ['Felted Tweed', 3.75, 4, 23, 31],
    ['Kid Classic', 5, 5.5, 18.5, 24]
  ]}
];
