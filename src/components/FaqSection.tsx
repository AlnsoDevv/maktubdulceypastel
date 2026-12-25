import { useState } from 'react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Con cuánta anticipación debo hacer mi pedido?',
    answer:
      'Para pedidos personalizados como galletas glaseadas en Royal Icing y tortas temáticas recomendamos reservar con 5 a 7 días de anticipación. Para productos clásicos o cajitas de chocolatería puedes consultarnos disponibilidad por WhatsApp.',
  },
  {
    question: '¿Dónde realizan entregas y retiros?',
    answer:
      'Realizamos entregas coordinadas en estación Metro Grecia, retiro directo en domicilio en Peñalolén, despachos dentro de la comuna y envíos por aplicación dentro de Santiago.',
  },
  {
    question: '¿Qué métodos de pago aceptan?',
    answer:
      'Aceptamos transferencia bancaria y efectivo al momento de confirmar tu pedido vía WhatsApp. Ningún cobro se procesa automáticamente dentro de esta página.',
  },
  {
    question: '¿Hacen galletas o tortas con temáticas personalizadas?',
    answer:
      'Sí, diseñamos galletas glaseadas a mano y tortas temáticas 100% a tu gusto para cumpleaños, graduaciones, Navidad, eventos familiares y regalos corporativos.',
  },
  {
    question: '¿Cómo hago mi pedido desde la página?',
    answer:
      'Solo agrega los productos, opciones y cantidades que quieras a tu carrito, elige si prefieres entrega en Metro Grecia o retiro en Maktub, y presiona "Enviar pedido por WhatsApp" para mandarnos el resumen listo en un clic.',
  },
];

/**
 * Sección de Preguntas Frecuentes (FAQ) estilo acordeón de tarjetas:
 * - Cabecera clara en reposo con ícono "+"
 * - Al abrir: cabecera se rellena con el color de temporada, "+" gira 45° a "×"
 *   y el contenido se despliega suavemente (en celular abre al instante sin lag).
 */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="preguntas-frecuentes"
      aria-labelledby="faq-heading"
      className="relative py-16 sm:py-20 px-4 sm:px-6 border-t border-black/10"
      style={{ backgroundColor: 'var(--paper)', color: 'var(--paper-ink)' }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8 sm:mb-10">
          <p
            className="text-[11px] font-extrabold uppercase tracking-[0.26em]"
            style={{ color: 'var(--season-badge, #c62f3a)' }}
          >
            Dudas comunes
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight"
            style={{ color: 'var(--paper-ink)' }}
          >
            Preguntas Frecuentes
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="rounded-lg border border-[#3d1d10]/15 bg-white shadow-sm overflow-hidden transition-shadow duration-300 hover:shadow-md"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(idx)}
                  style={
                    isOpen
                      ? { backgroundColor: 'var(--olive)', color: '#fbf3e4' }
                      : undefined
                  }
                  className={`w-full px-5 sm:px-6 py-4 sm:py-4.5 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base transition-colors duration-300 cursor-pointer ${
                    isOpen
                      ? ''
                      : 'bg-[#fffaf3] text-[#2b1e17] hover:bg-[#f7ede0]'
                  }`}
                >
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className={`inline-flex items-center justify-center w-6 h-6 text-xl font-bold leading-none shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-45 text-[var(--accent)]' : 'rotate-0 text-[#5a2e1a]'
                    }`}
                  >
                    +
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-6 py-4 sm:py-5 text-sm leading-relaxed text-[#3d1d10]/85 bg-white border-t border-[#3d1d10]/10">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
