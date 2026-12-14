import { useEffect, useState, type FormEvent } from 'react';
import { products, type Product } from '../data/products';
import { siteConfig } from '../config/site.config';
import { navigateTo, productPath } from '../lib/router';
import { getAverageRating, loadReviews, submitReview, type Review } from '../lib/reviews';
import { StarRating } from './StarRating';
import { TopoBackdrop } from './TopoBackdrop';

interface ProductPageProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, variantName?: string, qty?: number) => void;
  onWhatsAppDirect: (product: Product, variantName?: string) => void;
  onOpenProduct: (product: Product) => void;
  onOpenCart: () => void;
}

const priceFormatter = new Intl.NumberFormat('es-CL');
const dateFormatter = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date);
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function ProductPage({
  product,
  onBack,
  onAddToCart,
  onWhatsAppDirect,
  onOpenProduct,
  onOpenCart,
}: ProductPageProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0]?.name ?? '');
  const [qty, setQty] = useState(1);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const photos =
    product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];

  useEffect(() => {
    setActivePhotoIdx(0);
    setSelectedVariant(product.variants?.[0]?.name ?? '');
    setQty(1);
  }, [product.id]);
  const [reviews, setReviews] = useState<Review[]>(() => loadReviews(product.id));
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const average = getAverageRating(reviews);
  const related = products.filter((item) => item.id !== product.id).slice(0, 3);

  const handleReviewSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    try {
      const review = submitReview(product.id, { author, rating, comment });
      setReviews((previous) => [review, ...previous]);
      setAuthor('');
      setRating(0);
      setComment('');
      setFormSuccess('¡Gracias! Tu reseña ya está publicada.');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'No pudimos guardar tu reseña.');
    }
  };

  return (
    <div className="relative min-h-screen bg-[#2a140b] text-[#fbf3e4] pb-24">
      <TopoBackdrop strokeColor="#f6efe6" opacity={0.05} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28">
        {/* Migas de pan */}
        <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onBack();
            }}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Inicio
          </a>
          <span aria-hidden="true">/</span>
          <button type="button" onClick={onBack} className="uppercase tracking-[0.16em] hover:text-[var(--accent)] transition-colors cursor-pointer">
            {product.category}
          </button>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-white/80">
            {product.name}
          </span>
        </nav>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/60 hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver al menú
        </button>

        {/* Producto */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start animate-fade-up">
          <div className="relative">
            <div className="relative aspect-square rounded-[2rem] border border-[#f6efe6]/15 bg-[#3d1d10] overflow-hidden p-8 sm:p-12 shadow-2xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${product.accentGlow} 0%, transparent 68%)`,
                }}
              />
              <span className="absolute top-6 left-6 font-display text-xs font-bold tracking-[0.22em] text-white/45">
                {product.indexLabel} / {String(products.length).padStart(2, '0')}
              </span>
              {product.badge && (
                <span className="absolute top-6 right-6 px-3 py-1 rounded-md text-[10px] font-extrabold tracking-[0.18em] uppercase bg-[var(--accent)] text-[#1c1410]">
                  {product.badge}
                </span>
              )}
              <img
                key={photos[activePhotoIdx]}
                src={photos[activePhotoIdx]}
                alt={`${product.name} — foto ${activePhotoIdx + 1}`}
                className="relative z-10 w-full h-full object-contain animate-fade-in"
              />

              {/* Controles de galería cuando hay varias fotos */}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((i) => (i - 1 + photos.length) % photos.length)
                    }
                    aria-label="Foto anterior"
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#2a140b]/80 border border-[#f6efe6]/20 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx((i) => (i + 1) % photos.length)}
                    aria-label="Foto siguiente"
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#2a140b]/80 border border-[#f6efe6]/20 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <span className="absolute bottom-5 right-5 z-20 px-2.5 py-1 rounded-full bg-[#2a140b]/85 border border-white/15 text-[11px] font-bold tracking-wider text-white/80">
                    {activePhotoIdx + 1} / {photos.length}
                  </span>
                </>
              )}
            </div>

            {/* Miniaturas de la galería */}
            {photos.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3" role="tablist" aria-label="Fotos del producto">
                {photos.map((src, idx) => {
                  const isActive = idx === activePhotoIdx;
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`relative aspect-square rounded-2xl border p-2.5 bg-[#3d1d10] overflow-hidden transition-all cursor-pointer ${
                        isActive
                          ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40 scale-[1.02]'
                          : 'border-[#f6efe6]/15 opacity-70 hover:opacity-100 hover:border-[#f6efe6]/35'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${product.name} miniatura ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[
                { title: 'Hecho a pedido', detail: 'Horneado fresco' },
                { title: 'Delivery cuidado', detail: 'Empaque protegido' },
                { title: 'Pago directo', detail: 'Coordinamos por WhatsApp' },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--accent)]">{item.title}</p>
                  <p className="mt-1 text-[11px] text-white/55">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--accent)] text-[#1c1410] text-[10px] font-extrabold tracking-[0.2em] uppercase">
                {product.category}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${product.inStock ? 'text-emerald-300' : 'text-white/45'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${product.inStock ? 'bg-emerald-300' : 'bg-white/40'}`} />
                {product.inStock ? 'Disponible' : 'Agotado'}
              </span>
            </div>

            <h1 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[0.96] text-white">
              {product.name}
            </h1>
            <p className="mt-3 font-editorial text-xl sm:text-2xl text-[var(--accent)] leading-snug">
              {product.subtitle}
            </p>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold text-white">
                {siteConfig.commerce.currencySymbol}
                {priceFormatter.format(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm line-through text-white/40">
                  {siteConfig.commerce.currencySymbol}
                  {priceFormatter.format(product.compareAtPrice)}
                </span>
              )}
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/45">
                {siteConfig.commerce.currencyCode}
              </span>
            </div>

            <p className="mt-5 text-sm sm:text-base text-white/75 leading-relaxed">
              {product.fullDescription}
            </p>

            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {product.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2.5 text-xs sm:text-sm text-white/75">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center shrink-0">
                    <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {spec}
                </li>
              ))}
            </ul>

            {product.variants && product.variants.length > 0 && (
              <div className="mt-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/50">
                  Opción
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant === variant.name;
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedVariant(variant.name)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-300 cursor-pointer ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-white'
                            : 'border-white/15 bg-white/[0.03] text-white/65 hover:border-white/35 hover:text-white'
                        }`}
                      >
                        {variant.colorHex && (
                          <span
                            aria-hidden="true"
                            className="w-3 h-3 rounded-full border border-white/30"
                            style={{ backgroundColor: variant.colorHex }}
                          />
                        )}
                        {variant.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-white/15 bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  disabled={qty <= 1}
                  className="w-10 h-11 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Quitar una unidad"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-bold" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.min(20, value + 1))}
                  disabled={qty >= 20}
                  className="w-10 h-11 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Agregar una unidad"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product, selectedVariant, qty)}
                disabled={!product.inStock}
                className="flex-1 min-w-[180px] px-6 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#1c1410] hover:brightness-95 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-40 disabled:hover:translate-y-0 disabled:cursor-not-allowed transition-all duration-300 shadow-lg cursor-pointer"
              >
                {siteConfig.commerce.addToCartLabel}
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                className="px-5 py-3.5 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider border border-white/20 hover:border-white hover:-translate-y-0.5 active:translate-y-0 text-white transition-all duration-300 cursor-pointer"
              >
                Ver carrito
              </button>
            </div>

            <button
              type="button"
              onClick={() => onWhatsAppDirect(product, selectedVariant)}
              className="mt-3 w-full px-6 py-3 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider border border-[var(--accent)]/45 text-[var(--accent)] hover:bg-[var(--accent)]/10 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M21 12a8.5 8.5 0 0 1-12.6 7.5L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12Z" strokeLinejoin="round" />
              </svg>
              {siteConfig.commerce.directBuyLabel}
            </button>

            <a
              href="#resenas"
              className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/50 hover:text-[var(--accent)] transition-colors"
            >
              <StarRating value={average} size={14} />
              {reviews.length > 0
                ? `${average.toFixed(1)} · ${reviews.length} ${reviews.length === 1 ? 'reseña' : 'reseñas'}`
                : 'Sé la primera persona en reseñar'}
            </a>
          </div>
        </div>

        {/* Reseñas */}
        <section id="resenas" className="mt-20 scroll-mt-28">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-white/10 pt-10">
            <div>
              <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[var(--accent)]">
                Reseñas verificadas de la comunidad
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase text-white">
                Lo que dicen de {product.name}
              </h2>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3">
              <span className="font-display text-3xl font-bold text-white">
                {reviews.length > 0 ? average.toFixed(1) : '—'}
              </span>
              <div>
                <StarRating value={average} size={16} />
                <p className="mt-1 text-[11px] text-white/50">
                  {reviews.length} {reviews.length === 1 ? 'reseña' : 'reseñas'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-12 text-center">
                  <span className="mx-auto w-12 h-12 rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M21 12a8.5 8.5 0 0 1-12.6 7.5L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12Z" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <p className="mt-4 font-display text-lg font-bold uppercase text-white">
                    Aún no hay reseñas
                  </p>
                  <p className="mt-1 text-sm text-white/60 max-w-sm mx-auto">
                    ¿Ya probaste esta delicia? Cuéntanos qué te pareció y ayuda a la próxima persona que la pida.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {reviews.map((review) => (
                    <li
                      key={review.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-300 hover:border-white/20"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] font-display text-sm font-bold flex items-center justify-center shrink-0">
                            {initials(review.author) || 'M'}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-white">{review.author}</p>
                            <p className="text-[11px] text-white/45">{formatDate(review.createdAt)}</p>
                          </div>
                        </div>
                        <StarRating value={review.rating} size={14} label={`Calificación de ${review.author}`} />
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-white/75 whitespace-pre-line">
                        {review.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-2">
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-2xl border border-[#f6efe6]/12 bg-[#3d1d10] p-6 sm:p-7"
              >
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  Escribe tu reseña
                </h3>
                <p className="mt-1 text-xs text-white/55">
                  Tu opinión ayuda a mejorar cada pedido.
                </p>

                <div className="mt-5">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">
                    Tu calificación
                  </span>
                  <div className="mt-2">
                    <StarRating value={rating} onChange={setRating} size={26} label="Tu calificación" />
                  </div>
                </div>

                <label className="mt-5 block">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">
                    Tu nombre
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    autoComplete="name"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                    placeholder="Ej: Camila R."
                    className="mt-2 w-full px-4 py-2.5 rounded-xl text-sm border border-white/15 bg-[#2a140b] text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all duration-300"
                  />
                </label>

                <label className="mt-4 block">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">
                    Tu reseña
                  </span>
                  <textarea
                    required
                    minLength={10}
                    maxLength={600}
                    rows={4}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Cuéntanos cómo llegó, qué sabor tenía…"
                    className="mt-2 w-full px-4 py-2.5 rounded-xl text-sm border border-white/15 bg-[#2a140b] text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all duration-300 resize-y"
                  />
                </label>

                <div className="mt-1 text-right text-[10px] text-white/35">
                  {comment.length}/600
                </div>

                {formError && (
                  <p role="alert" className="mt-3 text-xs font-semibold text-red-300">
                    {formError}
                  </p>
                )}
                {formSuccess && (
                  <p role="status" className="mt-3 text-xs font-semibold text-emerald-300">
                    {formSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-4 w-full py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#1c1410] hover:brightness-95 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-300 cursor-pointer"
                >
                  Publicar reseña
                </button>

                <p className="mt-3 text-[10px] leading-relaxed text-white/35">
                  Las reseñas se guardan de forma local en este dispositivo. No compartimos tus datos.
                </p>
              </form>
            </div>
          </div>
        </section>

        {/* Relacionados */}
        {related.length > 0 && (
          <section className="mt-20">
            <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                También te puede gustar
              </h2>
              <button
                type="button"
                onClick={onBack}
                className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50 hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                Ver todo el menú
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {related.map((item) => (
                <a
                  key={item.id}
                  href={productPath(item.id)}
                  onClick={(event) => {
                    event.preventDefault();
                    onOpenProduct(item);
                  }}
                  className="group rounded-2xl border border-white/10 bg-[#3d1d10] overflow-hidden hover:border-[var(--accent)]/70 hover:-translate-y-1 transition-all duration-500"
                >
                  <div className="relative aspect-[4/3] bg-[#2a140b] p-6 flex items-center justify-center overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-60 group-hover:opacity-100 transition-opacity"
                      style={{
                        background: `radial-gradient(circle at 50% 50%, ${item.accentGlow} 0%, transparent 72%)`,
                      }}
                    />
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="relative z-10 w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.06] group-hover:-rotate-1"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                      {item.category}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold uppercase text-white group-hover:text-[var(--accent)] transition-colors">
                      {item.name}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white/80">
                      {siteConfig.commerce.currencySymbol}
                      {priceFormatter.format(item.price)}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Enlace de regreso (móvil) */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 mt-14">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigateTo('/');
          }}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/50 hover:text-[var(--accent)] transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver al inicio
        </a>
      </div>
    </div>
  );
}
