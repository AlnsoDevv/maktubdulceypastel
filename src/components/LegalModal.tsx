import { useEffect } from 'react';
import { siteConfig } from '../config/site.config';

export type LegalTab = 'terminos' | 'privacidad';

interface LegalModalProps {
  tab: LegalTab | null;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
}

/**
 * Información legal y de privacidad adaptada a la legislación chilena:
 * - Ley N° 19.496 (Protección de los Derechos de los Consumidores)
 * - DS N° 6/2021 (Reglamento de Comercio Electrónico)
 * - Ley N° 19.628 y Ley N° 21.719 (Protección de Datos Personales)
 */
export function LegalModal({ tab, onChangeTab, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!tab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, onClose]);

  if (!tab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Información legal y privacidad"
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/75" />

      <div className="relative z-10 w-full max-w-2xl max-h-[86svh] overflow-y-auto rounded-3xl border border-[#fbf3e4]/20 bg-[#2a140b] text-[#fbf3e4] shadow-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#fbf3e4]/15">
          <div className="flex items-center gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'terminos'}
              onClick={() => onChangeTab('terminos')}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                tab === 'terminos'
                  ? 'bg-[var(--accent)] text-[#1c1410]'
                  : 'border border-white/15 text-white/75 hover:text-white'
              }`}
            >
              Términos y Condiciones
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'privacidad'}
              onClick={() => onChangeTab('privacidad')}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                tab === 'privacidad'
                  ? 'bg-[var(--accent)] text-[#1c1410]'
                  : 'border border-white/15 text-white/75 hover:text-white'
              }`}
            >
              Privacidad (Chile)
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso legal"
            className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {tab === 'terminos' ? (
          <div className="mt-5 space-y-4 text-sm text-[#fbf3e4]/85 leading-relaxed">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Términos y Condiciones — MAKTUBDULCEYPASTEL
            </h2>
            <p className="text-xs text-[#ffd76a]">
              Aplicable en la República de Chile · Ley N° 19.496 y DS N° 6/2021
            </p>

            <div>
              <h3 className="font-bold text-white mb-1">1. Identificación y naturaleza del sitio</h3>
              <p>
                Este sitio web corresponde al catálogo digital de <strong>MAKTUBDULCEYPASTEL</strong>,
                emprendimiento familiar de pastelería artesanal y coctelería ubicado en{' '}
                <strong>Peñalolén, Santiago, Chile</strong>. El sitio funciona como vitrina y
                herramienta de cotización; los pedidos se confirman directamente vía WhatsApp o
                Instagram oficial.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white mb-1">2. Precios, cotizaciones y medios de pago</h3>
              <p>
                Todos los precios publicados están expresados en <strong>pesos chilenos (CLP)</strong>{' '}
                y tienen carácter referencial sujetos a confirmación final según personalización,
                disponibilidad y fecha solicitada. Los métodos de pago aceptados son{' '}
                <strong>transferencia bancaria y efectivo</strong>, coordinados directamente al
                confirmar el pedido (ningún cobro se realiza automáticamente dentro de esta página).
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white mb-1">3. Plazos, entregas y retiro</h3>
              <p>
                Los productos personalizados (como galletas glaseadas y tortas a pedido) requieren una
                anticipación recomendada de <strong>5 a 7 días</strong>. Las modalidades disponibles
                son <strong>entrega en estación Metro Grecia</strong>,{' '}
                <strong>retiro en domicilio en Peñalolén</strong>, despacho en la comuna o envío por
                aplicación, coordinados previamente por WhatsApp.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white mb-1">
                4. Productos perecibles y derecho a retracto (Art. 3 bis Ley N° 19.496)
              </h3>
              <p>
                De conformidad con la normativa chilena, al tratarse de{' '}
                <strong>alimentos perecibles</strong> y productos{' '}
                <strong>elaborados a medida o personalizados</strong>, una vez confirmada la
                producción del pedido no aplica el derecho a retracto unilateral. Ante cualquier
                inconveniente de calidad o error imputable a la elaboración, escríbenos de inmediato
                por WhatsApp para darte una solución oportuna.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white mb-1">5. Propiedad intelectual</h3>
              <p>
                Todos los contenidos, logotipo, textos y diseños de este sitio pertenecen a{' '}
                <strong>MAKTUBDULCEYPASTEL</strong>. Queda prohibida su reproducción no autorizada.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4 text-sm text-[#fbf3e4]/85 leading-relaxed">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Política de Privacidad y Datos Personales
            </h2>
            <p className="text-xs text-[#ffd76a]">
              Cumplimiento Ley N° 19.628 y Ley N° 21.719 (Chile)
            </p>

            <div>
              <h3 className="font-bold text-white mb-1">1. Datos que recopila esta página</h3>
              <p>
                Esta página web <strong>no solicita contraseñas, no procesa tarjetas de crédito ni
                almacena datos personales en servidores propios</strong>. Tampoco utiliza cookies de
                rastreo publicitario de terceros.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white mb-1">2. Almacenamiento local del navegador</h3>
              <p>
                Para tu comodidad, tu carrito de compras y las reseñas que escribas se guardan
                únicamente en tu propio dispositivo mediante <code>localStorage</code>. Puedes
                borrarlos en cualquier momento limpiando los datos del navegador.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white mb-1">3. Pedidos por WhatsApp</h3>
              <p>
                Al presionar <em>"Enviar pedido por WhatsApp"</em>, serás redirigido voluntariamente
                a la aplicación WhatsApp con el resumen de tu pedido. Cualquier dato que nos entregues
                por ese canal (nombre, dirección de entrega o horario) se utilizará exclusivamente
                para coordinar y entregar tu pedido.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white mb-1">4. Derechos ARCO y contacto</h3>
              <p>
                Puedes solicitar acceso, rectificación o eliminación de tus datos de contacto
                escribiéndonos directamente a nuestro WhatsApp o Instagram oficial (
                <a
                  href={siteConfig.socials[0]?.href ?? 'https://www.instagram.com/maktubdulceypastel/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[var(--accent)]"
                >
                  @maktubdulceypastel
                </a>
                ).
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
