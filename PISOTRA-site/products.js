const products = [
  {
    "id": "nike-vomero-photon",
    "brand": "Nike",
    "name": "Zoom Vomero 5 Photon Dust",
    "photo": "fotos/nike-vomero-photon.webp",
    "description": "Visual de corrida retrô com painéis sobrepostos e acabamento cinza-claro.",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "adidas-gazelle-blue",
    "brand": "Adidas",
    "name": "Gazelle Indoor Blue Bird",
    "photo": "fotos/adidas-gazelle-blue.webp",
    "description": "Tênis baixo azul com listras brancas e sola cor de caramelo.",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "nike-p6000-silver",
    "brand": "Nike",
    "name": "P-6000 Metallic Silver",
    "photo": "fotos/nike-p6000-silver.webp",
    "description": "Visual esportivo retrô em prata, com linhas sobrepostas no cabedal.",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "adidas-sl72-green",
    "brand": "Adidas",
    "name": "SL 72 RS Green",
    "photo": "fotos/adidas-sl72-green.webp",
    "description": "Visual de corrida vintage, com cabedal verde e listras brancas.",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  },
  {
    "id": "375096965",
    "brand": "Nike",
    "name": "Air Force 1 '07 Black Light Bone",
    "photo": "fotos/375096965.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "324273063",
    "brand": "Adidas",
    "name": "ADI2000 Azul Unissex",
    "photo": "fotos/324273063.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  },
  {
    "id": "362158242",
    "brand": "Nike",
    "name": "Air Force 1 '07 College Grey Masculino",
    "photo": "fotos/362158242.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "324253644",
    "brand": "Adidas",
    "name": "ADI2000 Cinza Unissex",
    "photo": "fotos/324253644.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  },
  {
    "id": "365488219",
    "brand": "Nike",
    "name": "Air Force 1 '07 Essential Feminino",
    "photo": "fotos/365488219.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "327699326",
    "brand": "Adidas",
    "name": "ADI2000 Marrom Unissex",
    "photo": "fotos/327699326.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  },
  {
    "id": "347982997",
    "brand": "Nike",
    "name": "Air Force 1 '07 GFX Feminino",
    "photo": "fotos/347982997.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "368889981",
    "brand": "Adidas",
    "name": "Adi2000 Preto Unissex",
    "photo": "fotos/368889981.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 12000
  },
  {
    "id": "375162419",
    "brand": "Nike",
    "name": "Air Force 1 '07 SE 'Print Leopard'",
    "photo": "fotos/375162419.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "328246202",
    "brand": "Adidas",
    "name": "Adistar Control 3 Cloud White Unissex",
    "photo": "fotos/328246202.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "264774251",
    "brand": "Nike",
    "name": "Air Force 1 '07 White & Black Feminino",
    "photo": "fotos/264774251.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "370487440",
    "brand": "Adidas",
    "name": "Adistar Control 3 Feminino",
    "photo": "fotos/370487440.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "264747821",
    "brand": "Nike",
    "name": "Air Force 1 '07 White & White Feminino",
    "photo": "fotos/264747821.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "328246200",
    "brand": "Adidas",
    "name": "Adistar Control 3 Prata Unissex",
    "photo": "fotos/328246200.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "264778141",
    "brand": "Nike",
    "name": "Air Force 1 '07 White & White Masculino",
    "photo": "fotos/264778141.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "378834846",
    "brand": "Adidas",
    "name": "Adistar Control 5",
    "photo": "fotos/378834846.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "279976420",
    "brand": "Nike",
    "name": "Air Force 1 LE White White",
    "photo": "fotos/279976420.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "349448013",
    "brand": "Adidas",
    "name": "Adistar XLG 2.0 Black Silver Metallic Masculino",
    "photo": "fotos/349448013.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "375173550",
    "brand": "Nike",
    "name": "Air Force 1 Low “Campfire Orange”",
    "photo": "fotos/375173550.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "365488197",
    "brand": "Adidas",
    "name": "Adistar XLG 2.0 Brown masculino",
    "photo": "fotos/365488197.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "375178183",
    "brand": "Nike",
    "name": "Air Force 1 Low “Gray Fog”",
    "photo": "fotos/375178183.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "370487439",
    "brand": "Adidas",
    "name": "Adistar XLG 2.0 Power Red Masculino",
    "photo": "fotos/370487439.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "373185038",
    "brand": "Nike",
    "name": "Air Force Low 1 Shadow White Work Blue Pink Lilac",
    "photo": "fotos/373185038.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "365488209",
    "brand": "Adidas",
    "name": "Adistar XLG 2.0 Preto Masculino",
    "photo": "fotos/365488209.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "368835825",
    "brand": "Nike",
    "name": "Air Max 90 lilás feminino",
    "photo": "fotos/368835825.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 19000
  },
  {
    "id": "362337259",
    "brand": "Adidas",
    "name": "Adistar XLG 2.0 Solar Blue Unissex",
    "photo": "fotos/362337259.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "348299108",
    "brand": "Nike",
    "name": "Air Max 95 SE Big Bubble \"MEXICO\" Masculino",
    "photo": "fotos/348299108.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "359307604",
    "brand": "Adidas",
    "name": "Adistar XLG 2.0 Solar Orange Unissex",
    "photo": "fotos/359307604.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "264778140",
    "brand": "Nike",
    "name": "Air Max Plus TN Desert Sunset",
    "photo": "fotos/264778140.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "370487458",
    "brand": "Adidas",
    "name": "Adistar XLG 2.0 White Silver Metallic Unissex",
    "photo": "fotos/370487458.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "340018058",
    "brand": "Nike",
    "name": "Air Max Plus TN Triple Black Masculino",
    "photo": "fotos/340018058.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "372349463",
    "brand": "Adidas",
    "name": "Adizero Evo SL Black",
    "photo": "fotos/372349463.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "362150766",
    "brand": "Nike",
    "name": "Air Max Plus TN White Masculino",
    "photo": "fotos/362150766.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "351761035",
    "brand": "Adidas",
    "name": "Adizero Evo SL Branco Masculino",
    "photo": "fotos/351761035.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "264754850",
    "brand": "Nike",
    "name": "Court Borough Low Recraft White",
    "photo": "fotos/264754850.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 12000
  },
  {
    "id": "372349392",
    "brand": "Adidas",
    "name": "Adizero Evo SL Crystal Jade Grey",
    "photo": "fotos/372349392.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "264774090",
    "brand": "Nike",
    "name": "Court Borough Low White",
    "photo": "fotos/264774090.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 12000
  },
  {
    "id": "372349409",
    "brand": "Adidas",
    "name": "Adizero Evo SL Grey One",
    "photo": "fotos/372349409.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "340018059",
    "brand": "Nike",
    "name": "Dunk Low Branco e Cinza Feminino",
    "photo": "fotos/340018059.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "372349450",
    "brand": "Adidas",
    "name": "Adizero Evo SL Grey One Khaki Three Feminino",
    "photo": "fotos/372349450.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "355950235",
    "brand": "Nike",
    "name": "Dunk Low Branco e Marrom Unissex",
    "photo": "fotos/355950235.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "366798957",
    "brand": "Adidas",
    "name": "adizero EVO SL Verde",
    "photo": "fotos/366798957.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "375178184",
    "brand": "Nike",
    "name": "Dunk Low Cacao Wow",
    "photo": "fotos/375178184.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "372349400",
    "brand": "Adidas",
    "name": "Adizero Evo SL Woven Branco",
    "photo": "fotos/372349400.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "342276337",
    "brand": "Nike",
    "name": "Dunk Low Panda Feminino",
    "photo": "fotos/342276337.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "340230237",
    "brand": "Adidas",
    "name": "Campus 00s Grey",
    "photo": "fotos/340230237.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 15000
  },
  {
    "id": "332359433",
    "brand": "Nike",
    "name": "Dunk Low Particle Pink Feminino",
    "photo": "fotos/332359433.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "272066588",
    "brand": "Adidas",
    "name": "Campus 00s Preto",
    "photo": "fotos/272066588.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 15000
  },
  {
    "id": "350854871",
    "brand": "Nike",
    "name": "Dunk Low Retro Blue White Masculino",
    "photo": "fotos/350854871.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "366798980",
    "brand": "Adidas",
    "name": "Handball Spezial Alumina Clear Sky Gum Feminino",
    "photo": "fotos/366798980.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "332359432",
    "brand": "Nike",
    "name": "Dunk Low Retro Preto e Branco Masculino",
    "photo": "fotos/332359432.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "366798981",
    "brand": "Adidas",
    "name": "Handball Spezial Bege",
    "photo": "fotos/366798981.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "332359428",
    "brand": "Nike",
    "name": "Dunk Low Retro White Grey Masculino",
    "photo": "fotos/332359428.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 17000
  },
  {
    "id": "366798958",
    "brand": "Adidas",
    "name": "Handball Spezial Dark Brown Wonder Mauve Feminino",
    "photo": "fotos/366798958.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "377955814",
    "brand": "Nike",
    "name": "P-6000",
    "photo": "fotos/377955814.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "361710683",
    "brand": "Adidas",
    "name": "Handball Spezial Off White Dusky Bronze Feminino",
    "photo": "fotos/361710683.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "366171430",
    "brand": "Nike",
    "name": "Shox R4 Grey Dusty Masculino",
    "photo": "fotos/366171430.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 20000
  },
  {
    "id": "367859895",
    "brand": "Adidas",
    "name": "Megaride Verde",
    "photo": "fotos/367859895.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 18000
  },
  {
    "id": "279976422",
    "brand": "Nike",
    "name": "Shox TL Metallic Hematite Preto Masculino",
    "photo": "fotos/279976422.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "381216772",
    "brand": "Adidas",
    "name": "Samba OG",
    "photo": "fotos/381216772.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "375173529",
    "brand": "Nike",
    "name": "Shox TL Neutral Grey Navy",
    "photo": "fotos/375173529.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "381216773",
    "brand": "Adidas",
    "name": "Samba OG",
    "photo": "fotos/381216773.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "375173527",
    "brand": "Nike",
    "name": "Shox Tl Summit White Concord",
    "photo": "fotos/375173527.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "365488187",
    "brand": "Adidas",
    "name": "Samba OG Blue Feminino",
    "photo": "fotos/365488187.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "348300567",
    "brand": "Nike",
    "name": "Total90 III SE Pure Platinum",
    "photo": "fotos/348300567.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  },
  {
    "id": "264773618",
    "brand": "Adidas",
    "name": "Samba OG Branco Unissex",
    "photo": "fotos/264773618.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "361709630",
    "brand": "Adidas",
    "name": "Samba OG Brown Feminino",
    "photo": "fotos/361709630.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "366796512",
    "brand": "Adidas",
    "name": "Samba OG Cloud White Magic Beige Feminino",
    "photo": "fotos/366796512.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "327699327",
    "brand": "Adidas",
    "name": "Samba OG Core Black Wonder",
    "photo": "fotos/327699327.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "318721769",
    "brand": "Adidas",
    "name": "Samba OG Cream White Feminino",
    "photo": "fotos/318721769.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "273431676",
    "brand": "Adidas",
    "name": "Samba OG Preto",
    "photo": "fotos/273431676.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 16000
  },
  {
    "id": "264778664",
    "brand": "Adidas",
    "name": "Sambae Branco Feminino",
    "photo": "fotos/264778664.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 15000
  },
  {
    "id": "264777048",
    "brand": "Adidas",
    "name": "Sambae Verde",
    "photo": "fotos/264777048.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 15000
  },
  {
    "id": "365488198",
    "brand": "Adidas",
    "name": "SL 72 OG Off-White feminino",
    "photo": "fotos/365488198.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  },
  {
    "id": "382003056",
    "brand": "Adidas",
    "name": "Sl 72 Pro",
    "photo": "fotos/382003056.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  },
  {
    "id": "263933426",
    "brand": "Adidas",
    "name": "Superstar II Branco",
    "photo": "fotos/263933426.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 15000
  },
  {
    "id": "363462385",
    "brand": "Adidas",
    "name": "Superstar II Preto",
    "photo": "fotos/363462385.webp",
    "sizes": "",
    "stock": "",
    "priceCents": 15000
  },
  {
    "id": "on-pendente",
    "brand": "On",
    "name": "Cloud 6 White / White",
    "description": "Tênis branco para caminhadas e uso no dia a dia.",
    "features": {
      "Amortecimento": "CloudTec® em espuma Zero-Gravity",
      "Estrutura": "Speedboard® para suporte ao caminhar",
      "Ajuste": "Cadarços elásticos de calce rápido e abertura mais ampla",
      "Drop": "8 mm de diferença entre o calcanhar e a frente do pé"
    },
    "photo": "fotos/on-pendente.webp",
    "photoAlt": "On Cloud 6 branco, foto de referência",
    "referenceNote": "Ficha do modelo da foto de referência. Confirme a versão e a disponibilidade com a loja.",
    "sizes": "",
    "stock": "",
    "priceCents": 22000
  },
  {
    "id": "on-cloudmonster-flame",
    "brand": "On",
    "name": "Cloudmonster 2 White / Flame",
    "photo": "fotos/on-cloudmonster-flame.webp",
    "description": "Tênis de corrida branco com detalhes laranja e entressola alta com cavidades visíveis.",
    "sizes": "",
    "stock": "",
    "priceCents": 26000
  },
  {
    "id": "on-cloudsurfer-2",
    "brand": "On",
    "name": "Cloudsurfer 2",
    "photo": "fotos/on-cloudsurfer-2.webp",
    "description": "Modelo de corrida com cabedal em mesh e cavidades visíveis na entressola.",
    "sizes": "",
    "stock": "",
    "priceCents": 24000
  },
  {
    "id": "adidas-yeezy-cream-white",
    "brand": "Adidas",
    "name": "Yeezy Boost 350 V2 Cream White",
    "photo": "fotos/adidas-yeezy-cream-white.webp",
    "description": "Modelo branco com cabedal tricotado e entressola canelada.",
    "sizes": "",
    "stock": "",
    "priceCents": 26000
  },
  {
    "id": "adidas-yeezy-custom-branco-laranja",
    "brand": "Adidas",
    "name": "Yeezy Boost 350 V2 Custom Off-White Branco/Laranja",
    "photo": "fotos/adidas-yeezy-custom-branco-laranja.webp",
    "description": "Versão customizada com cabedal branco, cadarços pretos e detalhes em laranja. Foto de referência.",
    "sizes": "",
    "stock": "",
    "priceCents": 26000
  },
  {
    "id": "adidas-yeezy-zebra",
    "brand": "Adidas",
    "name": "Yeezy Boost 350 V2 Zebra",
    "photo": "fotos/adidas-yeezy-zebra.webp",
    "description": "Cabedal tricotado com listras em preto e branco e entressola translúcida.",
    "sizes": "",
    "stock": "",
    "priceCents": 26000
  },
  {
    "id": "adidas-adi2000-triple-white",
    "brand": "Adidas",
    "name": "ADI2000 Triple White",
    "photo": "fotos/adidas-adi2000-triple-white.webp",
    "description": "Versão toda branca do ADI2000, com visual inspirado no skate dos anos 2000. Foto de referência.",
    "sizes": "",
    "stock": "",
    "priceCents": 14000
  }
];
