import { siteConfig } from '../config/site.config';
import type { LegalTab } from './LegalModal';

interface LegalPageProps {
  tab: LegalTab;
  onBack: () => void;
  onSwitchTab: (tab: LegalTab) => void;
}

/**
 * Páginas dedicadas (/terminos y /privacidad) adaptadas a la legislación chilena:
 * - Ley N° 19.496 (Protección de los Derechos de los Consumidores)
 * - DS N° 6/2021 (Reglamento de Comercio Electrónico)
 * - Ley N° 19.628 y Ley N° 21.719 (Protección de Datos Personales)
 */
export function LegalPage({ tab, onBack, onSwitchTab }: LegalPageProps) {
  return (
    <section
      className="relative min-h-[82svh] pt-28 pb-20 px-4 sm:px-6"
      style={{ backgroundColor: 'var(--olive-deep)', color: '#fbf3e4' }}
    >
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/60 hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver al inicio
        </button>

        <div className="mt-6 rounded-xl border border-[#fbf3e4]/15 bg-[var(--bg-elevated)] p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-wrap items-center gap-2 pb-5 border-b border-[#fbf3e4]/15">
            <button
              type="button"
              onClick={() => onSwitchTab('terminos')}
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
              onClick={() => onSwitchTab('privacidad')}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                tab === 'privacidad'
                  ? 'bg-[var(--accent)] text-[#1c1410]'
                  : 'border border-white/15 text-white/75 hover:text-white'
              }`}
            >
              Política de Privacidad
            </button>
          </div>

          {tab === 'terminos' ? (
            <div className="mt-6 space-y-5 text-sm text-[#fbf3e4]/85 leading-relaxed">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white">
                  Términos y Condiciones
                </h1>
                <p className="mt-1 text-xs font-semibold text-[var(--accent)]">
                  MAKTUBDULCEYPASTEL · República de Chile · Ley N° 19.496 y DS N° 6/2021
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">1. Identificación y naturaleza del sitio</h2>
                <p>
                  Este sitio web corresponde al catálogo digital de <strong>MAKTUBDULCEYPASTEL</strong>,
                  emprendimiento familiar de pastelería artesanal y coctelería ubicado en{' '}
                  <strong>Peñalolén, Santiago, Chile</strong>. El sitio funciona como vitrina y
                  herramienta de cotización; los pedidos se confirman directamente vía WhatsApp o
                  Instagram oficial.
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">2. Precios, cotizaciones y medios de pago</h2>
                <p>
                  Todos los precios publicados están expresados en <strong>pesos chilenos (CLP)</strong>{' '}
                  y tienen carácter referencial sujetos a confirmación final según personalización,
                  disponibilidad y fecha solicitada. Los métodos de pago aceptados son{' '}
                  <strong>transferencia bancaria y efectivo</strong>, coordinados directamente al
                  confirmar el pedido (ningún cobro se realiza automáticamente dentro de esta página).
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">3. Plazos, entregas y retiro</h2>
                <p>
                  Los productos personalizados (como galletas glaseadas y tortas a pedido) requieren una
                  anticipación recomendada de <strong>5 a 7 días</strong>. Las modalidades disponibles
                  son <strong>entrega en estación Metro Grecia</strong>,{' '}
                  <strong>retiro en domicilio en Peñalolén</strong>, despacho en la comuna o envío por
                  aplicación, coordinados previamente por WhatsApp.
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">
                  4. Productos perecibles y derecho a retracto (Art. 3 bis Ley N° 19.496)
                </h2>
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
                <h2 className="font-bold text-white mb-1">5. Propiedad intelectual</h2>
                <p>
                  Todos los contenidos, logotipo, textos y diseños de este sitio pertenecen a{' '}
                  <strong>MAKTUBDULCEYPASTEL</strong>. Queda prohibida su reproducción no autorizada.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-5 text-sm text-[#fbf3e4]/85 leading-relaxed">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white">
                  Política de Privacidad
                </h1>
                <p className="mt-1 text-xs font-semibold text-[var(--accent)]">
                  MAKTUBDULCEYPASTEL · Cumplimiento Ley N° 19.628 y Ley N° 21.719 (Chile)
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">1. Datos que recopila esta página</h2>
                <p>
                  Esta página web <strong>no solicita contraseñas, no procesa tarjetas de crédito ni
                  almacena datos personales en servidores propios</strong>. Tampoco utiliza cookies de
                  rastreo publicitario de terceros.
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">2. Almacenamiento local del navegador</h2>
                <p>
                  Para tu comodidad, tu carrito de compras se guarda únicamente en tu propio
                  dispositivo mediante <code>localStorage</code>. Puedes borrarlo en cualquier momento
                  limpiando los datos del navegador.
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">3. Pedidos por WhatsApp</h2>
                <p>
                  Al presionar <em>"Enviar pedido por WhatsApp"</em>, serás redirigido voluntariamente
                  a la aplicación WhatsApp con el resumen de tu pedido. Cualquier dato que nos entregues
                  por ese canal (nombre, dirección de entrega o horario) se utilizará exclusivamente
                  para coordinar y entregar tu pedido.
                </p>
              </div>

              <div>
                <h2 className="font-bold text-white mb-1">4. Derechos ARCO y contacto</h2>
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
    </section>
  );
}
