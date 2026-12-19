export interface ProductVariant {
  name: string;
  colorHex?: string;
}

export interface Product {
  id: string;
  indexLabel: string;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  accentGlow: string;
  image: string;
  gallery?: string[];
  shortDescription: string;
  fullDescription: string;
  specs: string[];
  variants?: ProductVariant[];
  inStock: boolean;
}

export const products: Product[] = [
  {
    "id": "galletas-personalizadas",
    "indexLabel": "01",
    "name": "Galletas Personalizadas",
    "subtitle": "Glaseadas a mano en Royal Icing con la temática que elijas",
    "category": "Galletas",
    "price": 14990,
    "badge": "A pedido",
    "accentGlow": "rgba(244, 167, 185, 0.34)",
    "image": "/images/products/galletas-jengibre.svg",
    "gallery": [
      "/images/products/galletas-jengibre.svg",
      "/images/products/cupcakes-pastel.svg",
      "/images/products/alfajores.svg",
      "/images/products/chocolateria.svg"
    ],
    "shortDescription": "Galletas artesanales de mantequilla decoradas una a una en glasé real: Navidad, Stitch, Snoopy, Pokémon, 31 Minutos, graduaciones y más.",
    "fullDescription": "Diseñamos cada set totalmente a tu gusto para cumpleaños, graduaciones, eventos o regalos navideños. También disponibles en versión galletas de mantequilla bañadas en chocolate. Reservar con 5 a 7 días de anticipación.",
    "specs": [
      "Set de 12 unidades temáticas",
      "Glasé real decorado a mano",
      "Reserva con 5 a 7 días de anticipación"
    ],
    "variants": [
      {
        "name": "Glaseadas (12u)",
        "colorHex": "#f4a7b9"
      },
      {
        "name": "Bañadas en chocolate",
        "colorHex": "#5a2e1a"
      }
    ],
    "inStock": true
  },
  {
    "id": "torta-manjar-nuez",
    "indexLabel": "02",
    "name": "Torta Manjar Nuez",
    "subtitle": "Clásica torta artesanal con manjar casero y nueces",
    "category": "Tortas",
    "price": 28990,
    "badge": "Clásica",
    "accentGlow": "rgba(226, 178, 90, 0.32)",
    "image": "/images/products/torta-manjar-nuez.svg",
    "gallery": [
      "/images/products/torta-manjar-nuez.svg",
      "/images/products/torta-chocolate.svg",
      "/images/products/cheesecake.svg",
      "/images/products/tronco-navideno.svg"
    ],
    "shortDescription": "Bizcocho suave y húmedo relleno con abundante manjar y nueces seleccionadas, ideal para celebraciones familiares.",
    "fullDescription": "Una de las favoritas de nuestra cocina familiar. Preparada fresca a pedido con equilibrio perfecto entre dulzor y textura crocante de nuez. También disponible versión Durazno, Manjar y Crema.",
    "specs": [
      "Para 15 o 25 personas",
      "Manjar y nueces seleccionadas",
      "Decoración artesanal"
    ],
    "variants": [
      {
        "name": "15 personas",
        "colorHex": "#c98b4a"
      },
      {
        "name": "25 personas",
        "colorHex": "#8c5a2b"
      },
      {
        "name": "Durazno Manjar Crema",
        "colorHex": "#f7c588"
      }
    ],
    "inStock": true
  },
  {
    "id": "torta-selva-negra",
    "indexLabel": "03",
    "name": "Torta Selva Negra",
    "subtitle": "Chocolate intenso, crema suave y cerezas",
    "category": "Tortas",
    "price": 29990,
    "compareAtPrice": 32990,
    "badge": "La favorita",
    "accentGlow": "rgba(198, 47, 58, 0.30)",
    "image": "/images/products/torta-chocolate.svg",
    "gallery": [
      "/images/products/torta-chocolate.svg",
      "/images/products/tronco-navideno.svg",
      "/images/products/torta-manjar-nuez.svg",
      "/images/products/chocolateria.svg"
    ],
    "shortDescription": "Bizcocho de chocolate húmedo, capas de crema y cerezas, coronada con abundantes trozos de chocolate.",
    "fullDescription": "Elaborada con cacao de primera calidad, crema fresca y cerezas jugosas. También realizamos Torta de Cuchuflí temática para cumpleaños y celebraciones especiales.",
    "specs": [
      "Para 15 o 25 personas",
      "Cubierta con trozos de chocolate",
      "Hecha fresca a pedido"
    ],
    "variants": [
      {
        "name": "Selva Negra (15p)",
        "colorHex": "#3d1d10"
      },
      {
        "name": "Selva Negra (25p)",
        "colorHex": "#5a2e1a"
      },
      {
        "name": "Torta de Cuchuflí",
        "colorHex": "#c62f3a"
      }
    ],
    "inStock": true
  },
  {
    "id": "pie-de-limon",
    "indexLabel": "04",
    "name": "Pie de Limón",
    "subtitle": "Relleno cremoso de limón natural y merengue tostado",
    "category": "Pies y Kuchen",
    "price": 16990,
    "accentGlow": "rgba(255, 224, 130, 0.32)",
    "image": "/images/products/pie-limon.svg",
    "gallery": [
      "/images/products/pie-limon.svg",
      "/images/products/kuchen-sureno.svg",
      "/images/products/cheesecake.svg"
    ],
    "shortDescription": "Base crocante de masa dulce, crema suave de limón recién exprimido y merengue italiano suavemente dorado.",
    "fullDescription": "Balance exacto entre la acidez fresca del limón y la suavidad del merengue tostado. Perfecto para la once o para llevar a una cena navideña.",
    "specs": [
      "Rinde 10 a 12 porciones",
      "Limón natural recién exprimido",
      "Merengue italiano tostado"
    ],
    "variants": [
      {
        "name": "Familiar (12p)",
        "colorHex": "#f6d860"
      },
      {
        "name": "Mediano (8p)",
        "colorHex": "#fbf3e4"
      }
    ],
    "inStock": true
  },
  {
    "id": "kuchen-sureno",
    "indexLabel": "05",
    "name": "Kuchen Sureño",
    "subtitle": "Frutos rojos de temporada con cubierta crumble",
    "category": "Pies y Kuchen",
    "price": 18990,
    "badge": "Artesanal",
    "accentGlow": "rgba(198, 47, 58, 0.28)",
    "image": "/images/products/kuchen-sureno.svg",
    "gallery": [
      "/images/products/kuchen-sureno.svg",
      "/images/products/pie-limon.svg",
      "/images/products/cheesecake.svg"
    ],
    "shortDescription": "Receta tradicional sureña con abundante relleno de frutos rojos y una capa dorada de migas crocantes.",
    "fullDescription": "Horneado con mantequilla de verdad y mezcla de berries que aportan frescura y color. Ideal para acompañar un buen café o té en familia.",
    "specs": [
      "Rinde 10 a 12 porciones",
      "Frutos rojos naturales",
      "Cubierta crumble dorada"
    ],
    "inStock": true
  },
  {
    "id": "chocolateria-artesanal",
    "indexLabel": "06",
    "name": "Chocolatería Artesanal",
    "subtitle": "Barras de chocolate, trufas, calugas y naranjas confitadas",
    "category": "Chocolatería",
    "price": 11990,
    "badge": "Ideal regalo",
    "accentGlow": "rgba(191, 230, 211, 0.30)",
    "image": "/images/products/chocolateria.svg",
    "gallery": [
      "/images/products/chocolateria.svg",
      "/images/products/alfajores.svg",
      "/images/products/torta-chocolate.svg"
    ],
    "shortDescription": "Barras artesanales de chocolate bitter, leche o blanco, además de trufas, calugas caseras y naranjas confitadas bañadas.",
    "fullDescription": "Nuestra línea original de chocolatería artesanal. Puedes armar cajas surtidas para regalos corporativos, amigo secreto o mesa dulce navideña.",
    "specs": [
      "Chocolate bitter, leche o blanco",
      "Trufas, calugas y naranjas confitadas",
      "Presentación lista para regalar"
    ],
    "variants": [
      {
        "name": "Chocolate Leche",
        "colorHex": "#6b3a1f"
      },
      {
        "name": "Chocolate Bitter",
        "colorHex": "#2f170c"
      },
      {
        "name": "Chocolate Blanco",
        "colorHex": "#fbf3e4"
      }
    ],
    "inStock": true
  },
  {
    "id": "cuchuflis-y-alfajores",
    "indexLabel": "07",
    "name": "Cuchuflís y Alfajores",
    "subtitle": "Bañados en chocolate, conos rellenos y paletas",
    "category": "Chocolatería",
    "price": 10990,
    "badge": "Top ventas",
    "accentGlow": "rgba(244, 167, 185, 0.28)",
    "image": "/images/products/alfajores.svg",
    "gallery": [
      "/images/products/alfajores.svg",
      "/images/products/chocolateria.svg",
      "/images/products/mini-donuts.svg"
    ],
    "shortDescription": "Alfajores con abundante manjar, cuchuflís crocantes bañados en chocolate, conos rellenos y paletas temáticas.",
    "fullDescription": "El surtido más pedido para compartir en celebraciones, mesas dulces y coctelería. Personalizables con colores o detalles de temporada.",
    "specs": [
      "Caja surtida o por tipo",
      "Manjar casero abundante",
      "Baño de chocolate de leche o blanco"
    ],
    "variants": [
      {
        "name": "Alfajores (9u)",
        "colorHex": "#5a2e1a"
      },
      {
        "name": "Cuchuflís bañados (12u)",
        "colorHex": "#8c5a2b"
      },
      {
        "name": "Conos y paletas",
        "colorHex": "#f4a7b9"
      }
    ],
    "inStock": true
  },
  {
    "id": "mini-donuts-tematicas",
    "indexLabel": "08",
    "name": "Caja de 12 Mini Donuts",
    "subtitle": "Bañadas en chocolate y decoradas a pedido",
    "category": "Mini Donuts",
    "price": 12990,
    "accentGlow": "rgba(120, 180, 140, 0.28)",
    "image": "/images/products/mini-donuts.svg",
    "gallery": [
      "/images/products/mini-donuts.svg",
      "/images/products/cupcakes-pastel.svg",
      "/images/products/galletas-jengibre.svg"
    ],
    "shortDescription": "Doce mini donuts esponjosas cubiertas en chocolate y decoradas con temática navideña, cumpleaños o colores pastel.",
    "fullDescription": "Perfectas para mesas de coctelería dulce, desayunos sorpresa o regalos navideños. También horneamos Pan Integral Artesanal con Semillas a pedido.",
    "specs": [
      "Caja de 12 mini donuts",
      "Decoración temática a elección",
      "Recién horneadas"
    ],
    "variants": [
      {
        "name": "Temática Navidad",
        "colorHex": "#c62f3a"
      },
      {
        "name": "Tonos Pastel",
        "colorHex": "#f4a7b9"
      },
      {
        "name": "Chocolate Clásico",
        "colorHex": "#5a2e1a"
      }
    ],
    "inStock": true
  }
];

export const categories = ['Todos', ...Array.from(new Set(products.map((p) => p.category)))];
