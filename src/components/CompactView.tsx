import { useMemo, useState } from 'react';
import { products, categories, type Product } from '../data/products';
import { siteConfig } from '../config/site.config';
import { getSeasonPreset } from '../config/seasons';
import { TopoBackdrop } from './TopoBackdrop';
import { HollyAccent } from './Decor';

interface CompactViewProps {
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product, variantName?: string, qty?: number) => void;
  onWhatsAppDirect: (product: Product, variantName?: string) => void;
  instant?: boolean;
}

export function CompactView({
  onOpenProduct,
  onQuickAdd,
  onWhatsAppDirect,
  instant = false,
}: CompactViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [variantMap, setVariantMap] = useState<Record<string, string>>({});
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [photoIdxMap, setPhotoIdxMap] = useState<Record<string, number>>({});

  const setProductPhoto = (id: string, nextIdx: number) => {
    setPhotoIdxMap((prev) => ({ ...prev, [id]: nextIdx }));
  };

  const changeQty = (id: string, delta: number) => {
    setQtyMap((prev) => ({
      ...prev,
      [id]: Math.min(20, Math.max(1, (prev[id] ?? 1) + delta)),
    }));
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCategory = activeCategory === 'Todos' || p.category === activeCategory;
      const haystack = `${p.name} ${p.subtitle} ${p.category} ${p.shortDescription}`.toLowerCase();
      const matchSearch = !q || haystack.includes(q);
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const resetFilters = () => {
    setActiveCategory('Todos');
    setSearchQuery('');
  };

  return (
    <section
      id="view-compact"
      className="relative pt-24 pb-24 px-4 sm:px-6 min-h-[88svh] bg-[var(--olive-deep)] text-[#fbf3e4] overflow-hidden transition-colors duration-300"
    >
      <TopoBackdrop strokeColor="#f6efe6" opacity={0.05} />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Encabezado 2 columnas */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 mb-2">
              <HollyAccent className="w-8 h-5" />
              <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[var(--accent)]">
                {siteConfig.hero.eyebrow} · PEDIDOS ABIERTOS
              </p>
            </div>
            <h1 className="leading-[0.96]">
              <span className="font-display text-4xl sm:text-5xl font-bold uppercase text-white">
                MENÚ DE{' '}
              </span>
              <span className="font-editorial italic text-4xl sm:text-5xl text-[var(--accent)]">
                {getSeasonPreset(siteConfig.theme.season).label}
              </span>
            </h1>
            <p className="mt-2 text-sm text-white/65">{siteConfig.brand.tagline}</p>
          </div>

          {/* Buscador rápido */}
          <div className="relative w-full md:w-80">
            <svg
              className="w-4 h-4 text-white/45 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              maxLength={80}
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value.replace(/[\u0000-\u001F\u007F<>]/g, '').slice(0, 80))
              }
              placeholder="Buscar producto o categoría..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm border border-[#f6efe6]/15 bg-[var(--bg-elevated)] text-[#faf4ec] placeholder:text-[#faf4ec]/40 focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all duration-300"
            />
          </div>
        </div>

        {/* Barra de filtros por categoría + contador */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/15">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent)] text-[#10120c] border-[var(--accent)] shadow-md shadow-[var(--accent)]/20'
                      : 'border-white/15 bg-white/[0.03] text-white/70 hover:text-white hover:border-white/35'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-white/50">
            Mostrando <span className="font-bold text-white">{filteredProducts.length}</span> de{' '}
            {products.length} piezas
          </p>
        </div>

        {/* Grid de tarjetas biseladas estilo Hall of Fame */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product, index) => {
              const photos =
                product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
              const activePhotoIdx = photoIdxMap[product.id] ?? 0;

              return (
              <article
                key={`${product.id}-${activeCategory}`}
                className={`group relative flex flex-col ${instant ? '' : 'animate-card-in'}`}
                style={{ animationDelay: instant ? undefined : `${Math.min(index, 6) * 55}ms` }}
              >
                <div className="chamfer-card-sm flex-1 flex flex-col rounded-2xl border border-[#f6efe6]/18 bg-[var(--bg-elevated)] overflow-hidden transition-all duration-500 group-hover:border-[var(--accent)]/70 group-hover:-translate-y-1.5 group-hover:shadow-[0_26px_60px_rgba(0,0,0,0.45)]">
                  {/* Imagen aislada con cambio directo de fotos */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--olive-deep)]">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="shine-hover relative w-full h-full p-6 flex items-center justify-center cursor-pointer focus:outline-none"
                      aria-label={`Ver detalles de ${product.name}`}
                    >
                      <div
                        className="pointer-events-none absolute inset-0 opacity-60 transition-opacity group-hover:opacity-100"
                        style={{
                          background: `radial-gradient(circle at 50% 50%, ${product.accentGlow} 0%, transparent 72%)`,
                        }}
                      />

                      <span className="absolute top-4 left-4 font-display text-[11px] font-bold tracking-[0.2em] text-white/40">
                        {product.indexLabel}
                      </span>

                      {product.badge && (
                        <span className="absolute top-4 right-4 z-10 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#10120c]">
                          {product.badge}
                        </span>
                      )}

                      <img
                        key={photos[activePhotoIdx]}
                        src={photos[activePhotoIdx]}
                        alt={`${product.name} — foto ${activePhotoIdx + 1}`}
                        loading="lazy"
                        className="relative z-10 w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />
                    </button>

                    {photos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setProductPhoto(
                              product.id,
                              (activePhotoIdx - 1 + photos.length) % photos.length
                            )
                          }
                          aria-label={`Foto anterior de ${product.name}`}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#2a140b]/85 border border-[#f6efe6]/20 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setProductPhoto(product.id, (activePhotoIdx + 1) % photos.length)
                          }
                          aria-label={`Foto siguiente de ${product.name}`}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#2a140b]/85 border border-[#f6efe6]/20 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>

                        {/* Puntos indicadores clickeables */}
                        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2a140b]/80 border border-white/10">
                          {photos.map((_, pIdx) => (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => setProductPhoto(product.id, pIdx)}
                              aria-label={`Ver foto ${pIdx + 1} de ${product.name}`}
                              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                pIdx === activePhotoIdx
                                  ? 'w-4 bg-[var(--accent)]'
                                  : 'w-1.5 bg-white/40 hover:bg-white/80'
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Contenido */}
                  <div className="p-5 pb-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[var(--accent)]">
                        {product.category}
                      </span>
                      {product.variants && (
                        <div className="flex items-center gap-1">
                          {product.variants.map((v) =>
                            v.colorHex ? (
                              <span
                                key={v.name}
                                className="w-3 h-3 rounded-full border border-white/25"
                                style={{ backgroundColor: v.colorHex }}
                                title={v.name}
                              />
                            ) : null
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left focus:outline-none cursor-pointer"
                    >
                      <h2 className="font-display text-2xl font-bold uppercase text-white group-hover:text-[var(--accent)] transition-colors">
                        {product.name}
                      </h2>
                    </button>

                    <p className="mt-1 text-xs text-white/60 line-clamp-2 leading-relaxed">
                      {product.subtitle}
                    </p>

                    {/* Selector rápido de opción directo en la tarjeta */}
                    {product.variants && product.variants.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {product.variants.map((v) => {
                          const selected =
                            (variantMap[product.id] ?? product.variants?.[0]?.name) === v.name;
                          return (
                            <button
                              key={v.name}
                              type="button"
                              onClick={() =>
                                setVariantMap((prev) => ({ ...prev, [product.id]: v.name }))
                              }
                              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[#1c1410]'
                                  : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35'
                              }`}
                            >
                              {v.name}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-auto pt-4 flex items-center justify-between gap-2 pr-4">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-2xl font-bold text-white">
                          {siteConfig.commerce.currencySymbol}
                          {(product.price * (qtyMap[product.id] ?? 1)).toLocaleString('es-CL')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {siteConfig.features.enableCart ? (
                          <>
                            <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/[0.05]">
                              <button
                                type="button"
                                onClick={() => changeQty(product.id, -1)}
                                aria-label="Menos"
                                className="w-7 h-7 text-xs font-bold text-white hover:bg-white/10 rounded-l-lg cursor-pointer"
                              >
                                -
                              </button>
                              <span className="w-6 text-center text-xs font-bold text-white">
                                {qtyMap[product.id] ?? 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => changeQty(product.id, 1)}
                                aria-label="Más"
                                className="w-7 h-7 text-xs font-bold text-white hover:bg-white/10 rounded-r-lg cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const chosen =
                                  variantMap[product.id] ?? product.variants?.[0]?.name ?? '';
                                onQuickAdd(product, chosen, qtyMap[product.id] ?? 1);
                                setQtyMap((prev) => ({ ...prev, [product.id]: 1 }));
                              }}
                              className="btn-add-order px-3 h-7 rounded-lg inline-flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#1c1410] cursor-pointer"
                            >
                              <span className="btn-add-order__icon" aria-hidden="true">
                                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                                </svg>
                              </span>
                              <span>Agregar</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onWhatsAppDirect(
                                product,
                                variantMap[product.id] ?? product.variants?.[0]?.name
                              )
                            }
                            className="px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#10120c] hover:brightness-95 transition-all cursor-pointer"
                          >
                            Pedir
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        ) : (
          <div className="py-20 text-center animate-fade-in">
            <p className="font-display text-2xl uppercase text-white">
              No encontramos piezas con ese filtro
            </p>
            <p className="mt-1 text-sm text-white/60">
              Prueba con otra palabra o vuelve a ver todas las categorías.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#10120c] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
            >
              Mostrar todos
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
