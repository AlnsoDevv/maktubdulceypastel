import { useEffect, useRef, useState } from 'react';
import { siteConfig, type SiteConfig } from '../config/site.config';
import { SEASON_LIST, type SeasonTheme } from '../config/seasons';
import { products, categories, type Product } from '../data/products';
import {
  compressImageFile,
  saveToLocalDisk,
  type PendingUpload,
} from '../utils/githubPublisher';

type EditorTab = 'brand' | 'products' | 'process' | 'save';

interface LiveEditorPanelProps {
  onLiveChange: () => void;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'item';
}

/**
 * Panel temporal de edición en vivo para reuniones con cliente.
 * - Solo se abre con #editar en la URL o Ctrl+Shift+E (invisible para visitantes).
 * - El token de GitHub vive únicamente en memoria RAM y se borra al cerrar la pestaña.
 * - Al terminar la reunión, este archivo y src/utils/githubPublisher.ts se eliminan por completo.
 */
function isEditorUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase().replace(/\/+$/, '');
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  return hash === '#editar' || path === '/editar';
}

export function LiveEditorPanel({ onLiveChange }: LiveEditorPanelProps) {
  const [isOpen, setIsOpen] = useState(isEditorUrl);
  const [isMinimized, setIsMinimized] = useState(false);
  const [hideLauncher, setHideLauncher] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>('brand');
  const [selectedProductIdx, setSelectedProductIdx] = useState(0);

  // Copias locales para controlar los inputs sin perder el foco
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(() =>
    JSON.parse(JSON.stringify(siteConfig))
  );
  const [draftProducts, setDraftProducts] = useState<Product[]>(() =>
    JSON.parse(JSON.stringify(products))
  );
  const pendingUploadsRef = useRef<Record<string, PendingUpload>>({});
  const [uploadCount, setUploadCount] = useState(0);

  // Estado de guardado local
  const [saving, setSaving] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Abrir/cerrar con #editar, /editar o Ctrl+Shift+E
  useEffect(() => {
    const checkUrl = () => {
      if (isEditorUrl()) {
        setIsOpen(true);
        setIsMinimized(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        setIsMinimized(false);
      }
    };
    checkUrl();
    window.addEventListener('hashchange', checkUrl);
    window.addEventListener('popstate', checkUrl);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', checkUrl);
      window.removeEventListener('popstate', checkUrl);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const applyConfigLive = (next: SiteConfig) => {
    setDraftConfig(next);
    Object.assign(siteConfig, next);
    onLiveChange();
  };

  const applyProductsLive = (next: Product[]) => {
    const reindexed = next.map((p, idx) => ({
      ...p,
      indexLabel: String(idx + 1).padStart(2, '0'),
    }));
    setDraftProducts(reindexed);
    products.splice(0, products.length, ...reindexed);
    categories.splice(
      0,
      categories.length,
      'Todos',
      ...Array.from(new Set(reindexed.map((p) => p.category)))
    );
    onLiveChange();
  };

  const registerImageFile = async (file: File, prefix: string): Promise<string> => {
    const { dataUrl, base64, extension } = await compressImageFile(file);
    const filename = `${slugify(prefix)}-${Date.now()}.${extension}`;
    pendingUploadsRef.current[dataUrl] = {
      repoPath: `public/images/uploads/${filename}`,
      publicPath: `/images/uploads/${filename}`,
      base64,
    };
    setUploadCount(Object.keys(pendingUploadsRef.current).length);
    return dataUrl;
  };

  if (!isOpen) {
    if (hideLauncher) return null;
    return (
      <div className="fixed bottom-4 left-4 z-[90] inline-flex items-center rounded-lg bg-[#11151c] text-white border border-white/20 shadow-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="px-3.5 py-2 text-[11px] font-bold tracking-wider uppercase hover:bg-[#1f2633] cursor-pointer"
        >
          Editar en vivo (Local)
        </button>
        <button
          type="button"
          onClick={() => setHideLauncher(true)}
          title="Ocultar botón"
          className="px-2 py-2 text-xs text-white/60 hover:text-white hover:bg-white/10 border-l border-white/15 cursor-pointer"
        >
          ×
        </button>
      </div>
    );
  }

  if (isMinimized) {
    return (
      <button
        type="button"
        onClick={() => setIsMinimized(false)}
        className="fixed top-20 right-4 z-[90] px-4 py-2.5 rounded-lg bg-[#11151c] text-white text-xs font-bold tracking-wider uppercase border border-white/20 shadow-2xl hover:bg-[#1f2633] cursor-pointer"
      >
        Abrir Editor en Vivo
      </button>
    );
  }

  const currentProduct = draftProducts[selectedProductIdx] ?? draftProducts[0];

  const updateCurrentProduct = (patch: Partial<Product>) => {
    const next = draftProducts.map((item, idx) =>
      idx === selectedProductIdx ? { ...item, ...patch } : item
    );
    applyProductsLive(next);
  };

  const handleAddProduct = () => {
    const num = draftProducts.length + 1;
    const newProd: Product = {
      id: `producto-${Date.now()}`,
      indexLabel: String(num).padStart(2, '0'),
      name: `Nuevo Producto ${num}`,
      subtitle: 'Elaboración artesanal',
      category: 'Tortas',
      price: 15000,
      accentGlow: 'rgba(244, 167, 185, 0.30)',
      image: '/images/products/torta-chocolate.svg',
      gallery: ['/images/products/torta-chocolate.svg'],
      shortDescription: 'Descripción breve del producto.',
      fullDescription: 'Descripción completa del producto.',
      specs: ['Hecho a mano', 'Ingredientes seleccionados', 'Pedido con anticipación'],
      variants: [{ name: 'Estándar', colorHex: '#f4a7b9' }],
      inStock: true,
    };
    const next = [...draftProducts, newProd];
    applyProductsLive(next);
    setSelectedProductIdx(next.length - 1);
  };

  const handleDeleteProduct = (idx: number) => {
    if (draftProducts.length <= 1) return;
    const next = draftProducts.filter((_, i) => i !== idx);
    applyProductsLive(next);
    setSelectedProductIdx(Math.max(0, idx - 1));
  };

  const handleDownloadBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ siteConfig: draftConfig, products: draftProducts }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-web-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveLocal = async () => {
    setErrorText(null);
    setStatusText(null);
    setSaving(true);
    try {
      const result = await saveToLocalDisk({
        config: draftConfig,
        products: draftProducts,
        pendingUploads: pendingUploadsRef.current,
      });
      setStatusText(
        `¡Guardado en tu PC! Se actualizaron site.config.ts, products.ts y ${result.savedImages} foto(s) nueva(s) en public/images/uploads/.`
      );
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Error al guardar en local.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 rounded-md bg-white text-[#11151c] border border-[#cbd5e1] text-xs focus:outline-none focus:border-[#11151c]';
  const labelClass = 'block text-[11px] font-semibold text-[#334155] mb-1';

  return (
    <aside
      aria-label="Editor en vivo"
      className="fixed top-0 right-0 bottom-0 z-[95] w-full max-w-[430px] bg-[#f8fafc] text-[#11151c] border-l border-[#cbd5e1] shadow-2xl flex flex-col font-sans"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-[#11151c] text-white flex items-center justify-between gap-2 shrink-0">
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-slate-400 font-semibold">
            Solo Local (npm run dev)
          </p>
          <h2 className="text-sm font-bold">Editor en Vivo · Guardado Local</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-semibold cursor-pointer"
          >
            Ocultar
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              if (window.location.hash === '#editar') {
                history.replaceState(null, '', window.location.pathname);
              }
            }}
            className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-red-600/80 text-[11px] font-semibold cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 border-b border-[#cbd5e1] bg-white shrink-0 text-[11px] font-bold">
        {(
          [
            ['brand', 'Marca'],
            ['products', `Productos (${draftProducts.length})`],
            ['process', 'Proceso'],
            ['save', 'Guardar'],
          ] as Array<[EditorTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === id
                ? 'border-[#11151c] text-[#11151c] bg-[#f1f5f9]'
                : 'border-transparent text-slate-500 hover:text-[#11151c]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'brand' && (
          <>
            {/* Selector rápido de estación del año (solo aparece si el pack estacional está instalado) */}
            {SEASON_LIST.length > 1 && (
            <div className="p-3 rounded-lg bg-white border border-[#cbd5e1] space-y-2">
              <label className={labelClass}>Estación / Temática del año (cambio en 1 clic)</label>
              <div className="grid grid-cols-5 gap-1.5">
                {SEASON_LIST.map((season) => {
                  const active = (draftConfig.theme.season ?? 'navidad') === season.id;
                  return (
                    <button
                      key={season.id}
                      type="button"
                      onClick={() =>
                        applyConfigLive({
                          ...draftConfig,
                          brand: {
                            ...draftConfig.brand,
                            sinceLabel: season.sinceLabel,
                          },
                          theme: {
                            ...draftConfig.theme,
                            season: season.id as SeasonTheme,
                            accent: season.accent,
                            accentSoft: season.accentSoft,
                          },
                          hero: {
                            ...draftConfig.hero,
                            eyebrow: season.eyebrow,
                          },
                        })
                      }
                      className={`py-2 px-1 rounded text-[10px] font-bold transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#11151c] text-white border-[#11151c] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className="block w-3 h-3 rounded-full mx-auto mb-1 border border-black/15"
                        style={{ backgroundColor: season.badgeBg }}
                      />
                      {season.label}
                    </button>
                  );
                })}
              </div>
            </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Nombre principal</label>
                <input
                  className={inputClass}
                  value={draftConfig.brand.nameFirst}
                  onChange={(e) =>
                    applyConfigLive({
                      ...draftConfig,
                      brand: {
                        ...draftConfig.brand,
                        nameFirst: e.target.value,
                        name: e.target.value.toUpperCase(),
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Subnombre</label>
                <input
                  className={inputClass}
                  value={draftConfig.brand.nameSecond}
                  onChange={(e) =>
                    applyConfigLive({
                      ...draftConfig,
                      brand: { ...draftConfig.brand, nameSecond: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>WhatsApp real (solo números, ej: 56912345678)</label>
              <input
                className={inputClass}
                value={draftConfig.commerce.whatsappPhone}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, '');
                  const nextSocials = draftConfig.socials.map((s) =>
                    s.icon === 'whatsapp' ? { ...s, href: `https://wa.me/${clean}` } : s
                  );
                  applyConfigLive({
                    ...draftConfig,
                    commerce: { ...draftConfig.commerce, whatsappPhone: clean },
                    socials: nextSocials,
                  });
                }}
              />
            </div>

            <div>
              <label className={labelClass}>Saludo al enviar pedido por WhatsApp</label>
              <input
                className={inputClass}
                value={draftConfig.commerce.whatsappGreeting}
                onChange={(e) =>
                  applyConfigLive({
                    ...draftConfig,
                    commerce: { ...draftConfig.commerce, whatsappGreeting: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Ubicación / Entregas (pie y encabezado)</label>
              <input
                className={inputClass}
                value={draftConfig.brand.location}
                onChange={(e) =>
                  applyConfigLive({
                    ...draftConfig,
                    brand: { ...draftConfig.brand, location: e.target.value },
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Etiqueta portada (ej. ESPECIAL NAVIDAD)</label>
                <input
                  className={inputClass}
                  value={draftConfig.hero.eyebrow}
                  onChange={(e) =>
                    applyConfigLive({
                      ...draftConfig,
                      hero: { ...draftConfig.hero, eyebrow: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Texto superior derecho</label>
                <input
                  className={inputClass}
                  value={draftConfig.hero.statusValue}
                  onChange={(e) =>
                    applyConfigLive({
                      ...draftConfig,
                      hero: { ...draftConfig.hero, statusValue: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Subtítulo portada (bajo el logo y etiqueta)</label>
              <textarea
                rows={2}
                className={inputClass}
                value={draftConfig.brand.tagline}
                onChange={(e) =>
                  applyConfigLive({
                    ...draftConfig,
                    brand: { ...draftConfig.brand, tagline: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Cambiar logo oficial (JPG/PNG)</label>
              <input
                type="file"
                accept="image/*"
                className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-[#11151c] file:text-white file:text-xs file:font-semibold cursor-pointer"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const dataUrl = await registerImageFile(file, 'logo');
                  applyConfigLive({
                    ...draftConfig,
                    brand: { ...draftConfig.brand, logoImage: dataUrl },
                  });
                }}
              />
            </div>

            <hr className="border-[#cbd5e1]" />

            <div>
              <label className={labelClass}>Título "Sobre nosotros"</label>
              <input
                className={inputClass}
                value={draftConfig.about.title}
                onChange={(e) =>
                  applyConfigLive({
                    ...draftConfig,
                    about: { ...draftConfig.about, title: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label className={labelClass}>Historia / descripción "Sobre nosotros"</label>
              <textarea
                rows={3}
                className={inputClass}
                value={draftConfig.about.body}
                onChange={(e) =>
                  applyConfigLive({
                    ...draftConfig,
                    about: { ...draftConfig.about, body: e.target.value },
                  })
                }
              />
            </div>
          </>
        )}

        {activeTab === 'products' && currentProduct && (
          <>
            <div className="flex items-center gap-2">
              <select
                className={`${inputClass} flex-1 font-semibold`}
                value={selectedProductIdx}
                onChange={(e) => setSelectedProductIdx(Number(e.target.value))}
              >
                {draftProducts.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {p.indexLabel} · {p.name} (${p.price.toLocaleString('es-CL')})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddProduct}
                className="px-3 py-2 rounded-md bg-[#11151c] text-white text-xs font-bold hover:bg-[#273142] cursor-pointer shrink-0"
              >
                + Nuevo
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Nombre del producto</label>
                <input
                  className={inputClass}
                  value={currentProduct.name}
                  onChange={(e) => updateCurrentProduct({ name: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Categoría</label>
                <input
                  className={inputClass}
                  value={currentProduct.category}
                  onChange={(e) => updateCurrentProduct({ category: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className={labelClass}>Precio (CLP)</label>
                <input
                  type="number"
                  className={inputClass}
                  value={currentProduct.price}
                  onChange={(e) =>
                    updateCurrentProduct({ price: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Precio tachado</label>
                <input
                  type="number"
                  placeholder="Opcional"
                  className={inputClass}
                  value={currentProduct.compareAtPrice ?? ''}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateCurrentProduct({ compareAtPrice: val > 0 ? val : undefined });
                  }}
                />
              </div>
              <div>
                <label className={labelClass}>Etiqueta</label>
                <input
                  placeholder="Ej: A pedido"
                  className={inputClass}
                  value={currentProduct.badge ?? ''}
                  onChange={(e) =>
                    updateCurrentProduct({ badge: e.target.value.trim() || undefined })
                  }
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Opciones / Variantes (separadas por coma)</label>
              <input
                className={inputClass}
                value={(currentProduct.variants ?? []).map((v) => v.name).join(', ')}
                onChange={(e) => {
                  const names = e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  updateCurrentProduct({
                    variants:
                      names.length > 0
                        ? names.map((name, i) => ({
                            name,
                            colorHex: currentProduct.variants?.[i]?.colorHex || '#f4a7b9',
                          }))
                        : undefined,
                  });
                }}
              />
            </div>

            <div>
              <label className={labelClass}>Descripción corta</label>
              <textarea
                rows={2}
                className={inputClass}
                value={currentProduct.shortDescription}
                onChange={(e) => updateCurrentProduct({ shortDescription: e.target.value })}
              />
            </div>

            <div>
              <label className={labelClass}>Descripción completa (ficha)</label>
              <textarea
                rows={3}
                className={inputClass}
                value={currentProduct.fullDescription}
                onChange={(e) => updateCurrentProduct({ fullDescription: e.target.value })}
              />
            </div>

            <div>
              <label className={labelClass}>3 puntos clave (uno por línea)</label>
              <textarea
                rows={3}
                className={inputClass}
                value={currentProduct.specs.join('\n')}
                onChange={(e) =>
                  updateCurrentProduct({
                    specs: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            {/* Fotos del producto */}
            <div className="p-3 rounded-lg bg-white border border-[#cbd5e1] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#11151c]">
                  Fotos del producto ({(currentProduct.gallery ?? [currentProduct.image]).length})
                </span>
                <label className="px-2.5 py-1 rounded bg-[#11151c] text-white text-[11px] font-semibold cursor-pointer hover:bg-[#273142]">
                  + Subir fotos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files ?? []);
                      if (files.length === 0) return;
                      const uploadedUrls: string[] = [];
                      for (const file of files) {
                        const url = await registerImageFile(file, currentProduct.name);
                        uploadedUrls.push(url);
                      }
                      const existing = currentProduct.gallery ?? [currentProduct.image];
                      // Si solo tenía SVGs de ejemplo, los reemplaza; si ya tiene fotos reales, suma
                      const isOnlyPlaceholder = existing.every((img) => img.endsWith('.svg'));
                      const nextGallery = isOnlyPlaceholder
                        ? uploadedUrls
                        : [...existing, ...uploadedUrls];
                      updateCurrentProduct({
                        image: nextGallery[0],
                        gallery: nextGallery,
                      });
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {(currentProduct.gallery ?? [currentProduct.image]).map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl.slice(0, 32)}-${idx}`}
                    className="relative aspect-square rounded border border-[#cbd5e1] overflow-hidden bg-slate-100"
                  >
                    <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                    {(currentProduct.gallery?.length ?? 1) > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextGallery = (currentProduct.gallery ?? []).filter(
                            (_, i) => i !== idx
                          );
                          updateCurrentProduct({
                            image: nextGallery[0],
                            gallery: nextGallery,
                          });
                        }}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white text-[10px] font-bold cursor-pointer"
                        title="Quitar foto"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentProduct.inStock}
                  onChange={(e) => updateCurrentProduct({ inStock: e.target.checked })}
                />
                Disponible en stock
              </label>
              <button
                type="button"
                onClick={() => handleDeleteProduct(selectedProductIdx)}
                className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
              >
                Eliminar producto
              </button>
            </div>
          </>
        )}

        {activeTab === 'process' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              Edita las fotos y textos de la sección <strong>"Hecho a mano"</strong>:
            </p>
            {draftConfig.about.processPhotos.map((photo, idx) => (
              <div
                key={photo.step}
                className="p-3 rounded-lg bg-white border border-[#cbd5e1] space-y-2"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="w-12 h-12 rounded object-cover border border-[#cbd5e1] shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <input
                      className={inputClass}
                      value={photo.title}
                      onChange={(e) => {
                        const next = draftConfig.about.processPhotos.map((p, i) =>
                          i === idx ? { ...p, title: e.target.value } : p
                        );
                        applyConfigLive({
                          ...draftConfig,
                          about: { ...draftConfig.about, processPhotos: next },
                        });
                      }}
                    />
                    <input
                      className={inputClass}
                      value={photo.caption}
                      onChange={(e) => {
                        const next = draftConfig.about.processPhotos.map((p, i) =>
                          i === idx ? { ...p, caption: e.target.value } : p
                        );
                        applyConfigLive({
                          ...draftConfig,
                          about: { ...draftConfig.about, processPhotos: next },
                        });
                      }}
                    />
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="text-[11px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-[#11151c] file:text-white file:text-[11px] cursor-pointer"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const dataUrl = await registerImageFile(file, `proceso-${photo.step}`);
                    const next = draftConfig.about.processPhotos.map((p, i) =>
                      i === idx ? { ...p, image: dataUrl } : p
                    );
                    applyConfigLive({
                      ...draftConfig,
                      about: { ...draftConfig.about, processPhotos: next },
                    });
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'save' && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-slate-100 border border-[#cbd5e1] text-[11px] text-slate-700 leading-relaxed">
              <strong>100% seguro:</strong> este editor solo funciona en tu PC con{' '}
              <code className="font-mono font-bold">npm run dev</code>. Al compilar y subir a
              Vercel, desaparece por completo de la página pública.
            </div>

            {uploadCount > 0 && (
              <p className="text-xs text-slate-700">
                Fotos nuevas listas para guardar en{' '}
                <code className="font-mono">public/images/uploads/</code>:{' '}
                <strong>{uploadCount}</strong>
              </p>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveLocal}
              className="w-full py-3 rounded-md bg-[#11151c] text-white text-xs font-bold hover:bg-[#1f2937] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Guardando en tu PC...' : 'Guardar cambios en mi PC (local)'}
            </button>

            <button
              type="button"
              onClick={handleDownloadBackup}
              className="w-full py-2 rounded-md bg-white text-[#11151c] border border-[#cbd5e1] text-xs font-semibold hover:bg-slate-100 cursor-pointer"
            >
              Descargar respaldo extra (.json)
            </button>

            {statusText && (
              <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
                {statusText}
              </div>
            )}

            {errorText && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                {errorText}
              </div>
            )}

            <div className="p-3 rounded-lg bg-white border border-[#cbd5e1] space-y-1.5 text-[11px] text-slate-700">
              <p className="font-bold text-[#11151c]">
                Cuando termines la reunión, sube a GitHub con:
              </p>
              <pre className="p-2 rounded bg-slate-900 text-slate-100 text-[10px] overflow-x-auto leading-relaxed">
{`git add .
git commit -m "Actualizacion catalogo con cliente"
git push`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
