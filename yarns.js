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
    ['Baby Cashsoft Merino', 3.25, 3.25, 25, 34],
    ['Big Wool', 15, 15, 7.5, 10],
    ['Brushed Fleece', 6, 6, 13, 19],
    ['Cotton Cashmere', 4, 4, 20, 28],
    ['Cotton Glacé', 3.25, 3.25, 23, 32],
    ['Felted Tweed Aran', 5, 5, 16, 23],
    ['Felted Tweed', 3.75, 4, 23, 31],
    ['Handknit Cotton', 4, 4.5, 19.5, 28],
    ['Kid Classic', 5, 5.5, 18.5, 24],
    ['Kidsilk Haze', 3.25, 5, 21.5, 28.5],
    ['Moordale', 4, 4, 23, 30],
    ['Norwegian Wool', 3.75, 3.75, 22, 28],
    ['Pure Wool Superwash Worsted', 4.5, 4.5, 20, 25]
  ]},
  // lindehobby.com, hobbii.co.uk for Friends Cotton, ravelry.com for Merino 150, Mille Colori Baby, and Merino Tweed
  {brand: 'Scheepjes', alias: 'схипьес схеепьес', yarns: [
    ['Cahlista', 4.5, 5, 19, 23],
    ['Catona', 2.5, 3.5, 26, 36],
    ['Chunky Monkey', 5, 5, 13, 18],
    ['Colour Crafter', 4, 4, 20, 24],
    ['Merino Soft', 4, 5, 19, 23],
    ['Organicon', 3, 3, 28, 40],
    ['Scrumptious', 4, 4, 20, 24],
    ['Softfun', 3.5, 4, 21, 30],
    ['Stone Washed', 3, 3.5, 24, 32],
    ['Stone Washed XL', 5, 5, 14, 19],
    ['Whirl', 2.5, 3.5, 25, 44]
  ]},
  {brand: 'Hobbii', alias: 'хобби', yarns: [
    ['Friends Cotton 8/4', 2.5, 3, 26, 36]
  ]},
  {brand: 'Yarn and Colors', alias: '', yarns: [
    ['Amazing', 4, 4, 22, 30],
    ['Baby Fabulous', 4.5, 4.5, 20, 27]
  ]},
  {brand: 'Lana Grossa', alias: 'лана гросса', yarns: [
    ['Basta', 6, 6, 15, 20],
    ['Cool Merino', 5.5, 6, 17, 23],
    ['Cool Wool', 3, 3.5, 24, 34],
    ['Cool Wool Baby', 2.5, 3, 28, 39],
    ['Cool Wool Big', 3.5, 4, 19, 26],
    ['Ecopuno', 4, 4.5, 24, 30],
    ['Landlust Die Sockenwolle', 2.5, 3, 28, 40],
    ['Landlust Soft Tweed 180', 3.5, 4.5, 20, 28],
    ['Merino Uno', 4.5, 5, 19, 25],
    ['Setasuri', 3.5, 4, 26, 33],
    ['Silkhair', 4.5, 5, 22, 27]
  ]},
  {brand: 'Lang Yarns', alias: 'ланг ярнс', yarns: [
    ['Alpaca Soxx 4-ply', 2.5, 3.5, 30, 41],
    ['Carpe Diem', 6, 6, 16, 22],
    ['Cloud', 7, 7, 13, 20],
    ['Jawoll', 2.5, 3.5, 30, 41],
    ['Malou Light', 4.5, 5, 16, 25],
    ['Merino 120', 3.5, 4.5, 22, 32],
    ['Merino 150', 3, 3.5, 27, 37],
    ['Merino 200 Bébé', 2.5, 3.5, 28, 32],
    ['Merino 400 Lace', 2.5, 3.5, 32, 42],
    ['Merino+', 4.5, 5.5, 17, 24],
    ['Mille Colori Baby', 3, 3.5, 27, 36],
    ['Super Soxx 6-ply', 3, 4, 22, 33],
    ['Yak', 5, 5, 18, 26]
  ]},
  {brand: 'Katia', alias: 'катя катиа', yarns: [
    ['Alpaca Silver', 4, 4.5, 19, 28],
    ['Azteca', 5, 5.5, 17, 23],
    ['Cotton-Cashmere', 2.5, 3.5, 26, 32],
    ['Cotton-Merino', 4.5, 5, 16, 23],
    ['Love Wool', 12, 15, 7, 9],
    ['Merino 100%', 4, 4.5, 23, 30],
    ['Merino Baby', 3, 3.5, 26, 32],
    ['Merino Sport', 5, 5.5, 18, 24],
    ['Merino Tweed', 4.5, 5.5, 16, 20]
  ]},
  {brand: 'Onion', alias: 'онион', yarns: [
    ['Mohair+Wool', 5, 5, 17, 24],
    ['No.3 Organic Wool+Nettles', 3, 3, 24, 34],
    ['No.4 Organic Wool+Nettles', 4, 4, 21, 28],
    ['No.6 Organic Wool+Nettles', 5, 6, 16, 20]
  ]},
  {brand: 'BC Garn', alias: '', yarns: [
    ['Alba', 3, 3.5, 26, 30],
    ['Bio Shetland', 2.5, 4, 24, 36],
    ['Hamelton Tweed 1', 4.5, 5, 18, 22],
    ['Lino', 3, 4, 26, 32]
  ]},
  // ebay.de and kaufland.de listings with the label data, ravelry.com
  {brand: 'Schachenmayr', alias: 'шахенмайер шахенмайр', yarns: [
    ['Catania', 2.5, 3.5, 26, 36],
    ['Merino Extrafine 120', 3, 4, 22, 30]
  ]},
  {brand: 'Regia', alias: 'регия schachenmayr', yarns: [
    ['4-ply', 2, 3, 30, 42]
  ]},
  // ravelry.com
  {brand: 'Novita', alias: 'новита', yarns: [
    ['Nalle', 3.5, 3.5, 23, 32]
  ]},
  // woolwarehouse.co.uk
  {brand: 'Opal', alias: 'опал', yarns: [
    ['Uni 4-ply', 2.5, 2.5, 30, 42]
  ]},
  {brand: 'Istex', alias: 'lopi лопи исландская', yarns: [
    ['Álafosslopi', 6, 6.5, 13, 18],
    ['Léttlopi', 4.5, 5, 18, 24]
  ]},
  {brand: 'Jamieson & Smith', alias: 'джеймисон shetland', yarns: [
    ['2 Ply Jumper Weight', 3, 3, 28, 36]
  ]},
  {brand: 'West Yorkshire Spinners', alias: 'wys', yarns: [
    ['Signature 4 Ply', 3.25, 3.25, 28, 36]
  ]},
  {brand: 'Stylecraft', alias: 'стайлкрафт', yarns: [
    ['Bambino DK', 4, 4, 22, 30],
    ['Bellissima DK', 4, 4, 22, 30],
    ['Highland Heathers Aran', 5, 5, 18, 24],
    ['Highland Heathers DK', 4, 4, 22, 30],
    ['Life DK', 4, 4, 22, 30],
    ['Special Aran', 5, 5, 18, 24],
    ['Special Chunky', 6, 6, 14, 20],
    ['Special DK', 4, 4, 22, 30]
  ]},
  {brand: 'King Cole', alias: 'кинг коул', yarns: [
    ['Baby Alpaca DK', 4, 4, 22, 28],
    ['Bamboo Cotton DK', 4, 4, 22, 28],
    ['Big Value Aran', 5, 5, 18, 25],
    ['Big Value Baby 4 Ply', 3.25, 3.25, 28, 36],
    ['Big Value Chunky', 6, 6, 14, 20],
    ['Big Value DK', 4, 4, 22, 28],
    ['Cherished DK', 4, 4, 22, 28],
    ['Fashion Aran', 5, 5, 18, 25],
    ['Merino Blend 4 Ply', 3.25, 3.25, 28, 36],
    ['Merino Blend DK', 4, 4, 22, 28]
  ]},
  {brand: 'Sirdar', alias: 'сирдар hayfield', yarns: [
    ['Cashmere Merino Silk DK', 4, 4, 22, 28],
    ['Country Classic 4 Ply', 3.25, 3.25, 28, 36],
    ['Country Classic DK', 4, 4, 22, 28],
    ['Haworth Tweed DK', 4, 4, 22, 28],
    ['Hayfield Bonus Aran with Wool', 5, 5, 18, 24],
    ['Hayfield Bonus Chunky', 6.5, 6.5, 14, 19],
    ['Snuggly 4 Ply', 3.25, 3.25, 28, 36],
    ['Snuggly DK', 4, 4, 22, 28]
  ]},
  {brand: 'Rico Design', alias: 'рико', yarns: [
    ['Baby Cotton Soft DK', 3.5, 4, 22, 28],
    ['Baby Dream DK', 4, 4, 22, 28],
    ['Creative Cotton Aran', 4, 5, 18, 24],
    ['Essentials Cotton DK', 3, 4, 22, 28],
    ['Essentials Merino DK', 4, 4.5, 22, 28],
    ['Essentials Soft Merino Aran', 5, 5, 18, 24]
  ]},
  {brand: 'Patons', alias: 'патонс', yarns: [
    ['100% Cotton 4 Ply', 3.25, 3.25, 28, 36]
  ]}
];
