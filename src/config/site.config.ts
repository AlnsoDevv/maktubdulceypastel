export type ThemeMode = 'dark' | 'light';
export type ViewMode = 'scroll' | 'compact';

export interface BenefitItem {
  icon: 'shipping' | 'shield' | 'sparkles' | 'support';
  title: string;
  description: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: 'instagram' | 'whatsapp' | 'tiktok' | 'web' | 'email';
}

export interface ProcessPhoto {
  step: string;
  title: string;
  caption: string;
  image: string;
}

export interface SiteConfig {
  brand: {
    nameFirst: string;
    nameSecond: string;
    name: string;
    shortMark: string;
    logoImage?: string;
    tagline: string;
    description: string;
    location: string;
    year: string;
    sinceLabel: string;
  };
  theme: {
    mode: ThemeMode;
    accent: string;
    accentSoft: string;
  };
  features: {
    defaultView: ViewMode;
    enablePreloader: boolean;
    enableCart: boolean;
    enableSnow: boolean;
    showAbout: boolean;
    showBenefits: boolean;
    showWhatsAppFloat: boolean;
  };
  commerce: {
    currencySymbol: string;
    currencyCode: string;
    whatsappPhone: string;
    whatsappGreeting: string;
    directBuyLabel: string;
    addToCartLabel: string;
  };
  hero: {
    eyebrow: string;
    headlineSerif: string;
    headlineBold: string;
    subheadline: string;
    scrollHint: string;
    ctaLabel: string;
    statusTitle: string;
    statusValue: string;
  };
  manifesto: {
    marqueeText: string;
    line1: string;
    highlight1: string;
    line2: string;
    highlight2: string;
    subtext: string;
  };
  about: {
    eyebrow: string;
    title: string;
    body: string;
    stats: Array<{ value: string; label: string }>;
    processPhotos: ProcessPhoto[];
  };
  benefits: BenefitItem[];
  socials: SocialLink[];
  seo: {
    title: string;
    description: string;
  };
}

/**
 * ============================================================================
 * CONFIGURACIÓN CENTRAL — MAKTUB · DULCE Y PASTEL (@maktubdulceypastel)
 * Pastelería artesanal | Coctelería — Peñalolén, Santiago
 * ============================================================================
 */
export const siteConfig: SiteConfig = {
  brand: {
    nameFirst: 'Maktub',
    nameSecond: 'DULCE Y PASTEL',
    name: 'MAKTUB',
    shortMark: 'M',
    logoImage: '/images/maktub-logo.jpg',
    tagline: 'Pastelería artesanal y coctelería · Pyme familiar en Peñalolén',
    description:
      'Pyme familiar especializada en dulces artesanales y más, elaborados con ingredientes de primera calidad para brindar momentos únicos en cada bocado.',
    location: 'Peñalolén, Santiago · Entregas en Metro Grecia, despacho y retiro',
    year: '2026',
    sinceLabel: 'EDICIÓN NAVIDAD · PEÑALOLÉN',
  },
  theme: {
    mode: 'dark',
    accent: '#f4a7b9', // Rosa pastel
    accentSoft: 'rgba(244, 167, 185, 0.25)',
  },
  features: {
    defaultView: 'scroll',
    enablePreloader: true,
    enableCart: true,
    enableSnow: true,
    showAbout: true,
    showBenefits: true,
    showWhatsAppFloat: true,
  },
  commerce: {
    currencySymbol: '$',
    currencyCode: 'CLP',
    whatsappPhone: '56900000000',
    whatsappGreeting: '¡Hola Maktub! 🎄 Vengo desde la web y quiero cotizar / encargar:',
    directBuyLabel: 'Pedir por WhatsApp',
    addToCartLabel: 'Agregar al pedido',
  },
  hero: {
    eyebrow: 'ESPECIAL NAVIDAD',
    headlineSerif: 'Pastelería artesanal',
    headlineBold: 'MAKTUB',
    subheadline:
      'Baja para descubrir nuestras galletas personalizadas, tortas, pies, kuchenes y chocolatería artesanal.',
    scrollHint: 'DESLIZA',
    ctaLabel: 'Ver delicias',
    statusTitle: 'PEÑALOLÉN · METRO GRECIA',
    statusValue: 'PEDIDOS CON ANTICIPACIÓN',
  },
  manifesto: {
    marqueeText: 'MAKTUB · DULCE Y PASTEL · PASTELERÍA ARTESANAL · PEÑALOLÉN · ',
    line1: 'PYME FAMILIAR',
    highlight1: 'hecha con dedicación',
    line2: 'INGREDIENTES REALES',
    highlight2: 'en cada bocado.',
    subtext:
      'Pyme familiar especializada en dulces artesanales y más, elaborados con ingredientes de primera calidad.',
  },
  about: {
    eyebrow: 'SOBRE MAKTUB',
    title: 'Pyme familiar especializada en dulces artesanales.',
    body: 'Elaboramos cada torta, galleta glaseada, kuchen y chocolate con ingredientes de primera calidad para brindar momentos únicos en cada bocado. Despachamos dentro de Peñalolén, entregamos en Metro Grecia, enviamos por aplicación o puedes retirar en domicilio.',
    stats: [
      { value: '100%', label: 'Artesanal' },
      { value: '5–7d', label: 'Anticipación' },
      { value: 'M. Grecia', label: 'Y Peñalolén' },
    ],
    processPhotos: [
      {
        step: '01',
        title: 'Horneado diario',
        caption: 'Masas frescas cada mañana',
        image: '/images/process/horneado.svg',
      },
      {
        step: '02',
        title: 'Chocolate real',
        caption: 'Ganache y baño artesanal',
        image: '/images/process/chocolate.svg',
      },
      {
        step: '03',
        title: 'Decorado a mano',
        caption: 'Glasé real al detalle',
        image: '/images/process/decoracion.svg',
      },
      {
        step: '04',
        title: 'Armado de tortas',
        caption: 'Rellenos generosos y frescos',
        image: '/images/process/armado.svg',
      },
      {
        step: '05',
        title: 'Empaque cuidado',
        caption: 'Listo para entregar o regalar',
        image: '/images/process/empaque.svg',
      },
    ],
  },
  benefits: [
    {
      icon: 'shipping',
      title: 'Entregas flexibles',
      description: 'Despacho en Peñalolén, entregas en Metro Grecia, envíos por app o retiro en domicilio.',
    },
    {
      icon: 'shield',
      title: 'Primera calidad',
      description: 'Elaboración familiar con ingredientes seleccionados y chocolate de verdad.',
    },
    {
      icon: 'sparkles',
      title: '100% personalizado',
      description: 'Galletas glaseadas y tortas temáticas a pedido (reserva con 5 a 7 días de anticipación).',
    },
    {
      icon: 'support',
      title: 'Pago fácil y directo',
      description: 'Aceptamos transferencia bancaria y efectivo al coordinar tu pedido por WhatsApp.',
    },
  ],
  socials: [
    {
      label: 'Instagram',
      href: 'https://www.instagram.com/maktubdulceypastel/',
      icon: 'instagram',
    },
    { label: 'WhatsApp', href: 'https://wa.me/56900000000', icon: 'whatsapp' },
  ],
  seo: {
    title: 'Maktub · Dulce y Pastel — Pastelería artesanal y Coctelería',
    description:
      'Pyme familiar en Peñalolén especializada en galletas glaseadas personalizadas, tortas artesanales, pies, kuchenes, mini donuts y chocolatería.',
  },
};
