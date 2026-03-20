"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Product } from "@/lib/invicta";

export default function ItemDetailModal() {
  const sp = useSearchParams();
  const router = useRouter();
  const report = sp.get("report");
  const [product, setProduct] = useState<Product | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [mainLoaded, setMainLoaded] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [viewMode, setViewMode] = useState<"images" | "360">("images");
  const [viewerLoaded, setViewerLoaded] = useState(false);

  useEffect(() => {
    if (!report) { setProduct(null); return; }
    try {
      const raw = sessionStorage.getItem("invicta:selected");
      if (!raw) return;
      const parsed = JSON.parse(raw) as Product;
      if (parsed?.reportNumber?.toLowerCase() === report.toLowerCase()) {
        setProduct(parsed);
      }
    } catch (_) {}
  }, [report]);

  // Mantener el orden de hooks estable en todas las renderizaciones
  useEffect(() => {
    setActiveIdx(0);
    setMainLoaded(false);
    setViewMode("images");
    setViewerLoaded(false);
    // Importante: al cambiar el reporte, aseguramos que no quede el estado de cierre activo
    setIsClosing(false);
  }, [report]);

  // Siempre renderizamos un host estable para evitar diferencias de hidratación
  if (!report) return <div data-modal-host />;

  // Mostrar overlay de carga o de cierre en curso
  if (isClosing || isPending || (report && !product)) {
    return (
      <div className="loading-overlay" data-modal-host>
        <div className="spinner" />
        <span className="loading-text">{isClosing || isPending ? "Closing…" : "Loading details…"}</span>
      </div>
    );
  }

  const close = () => {
    const params = new URLSearchParams(sp.toString());
    params.delete("report");
    const qs = params.toString();
    setIsClosing(true);
    startTransition(() => {
      router.replace(qs ? `/catalog?${qs}` : "/catalog", { scroll: false });
    });
  };

  const gallery = product ? [product.diamondImage, product.idealImage, product.agsImage, product.arrowImage, product.heartImage].filter(Boolean) as string[] : [];

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div />
          <button className="btn btn-ghost-brand" onClick={close}>Close</button>
        </div>

        {product ? (
          <section className="detail-grid">
            <div className="panel glass-surface">
              {product.video && (
                <div className="segmented" style={{ marginBottom: 8 }}>
                  <button
                    className={viewMode === "images" ? "segmented-tab active" : "segmented-tab"}
                    onClick={() => setViewMode("images")}
                  >
                    Images
                  </button>
                  <button
                    className={viewMode === "360" ? "segmented-tab active" : "segmented-tab"}
                    onClick={() => { setViewMode("360"); setViewerLoaded(false); }}
                  >
                    360° View
                  </button>
                </div>
              )}
              {viewMode === "images" ? (
                gallery.length ? (
                  <div className="glass-surface" style={{ position: "relative", width: "100%", aspectRatio: 1 }}>
                    <Image
                      src={gallery[activeIdx]!}
                      alt={`Image ${product.reportNumber}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      style={{ objectFit: "cover" }}
                      loading="lazy"
                      onLoad={() => setMainLoaded(true)}
                    />
                    {!mainLoaded && <div className="skeleton skeleton-fill" />}
                  </div>
                ) : (
                  <div className="glass-surface" style={{ width: "100%", aspectRatio: 1 }} />
                )
              ) : (
                <div className="glass-surface" style={{ position: "relative", width: "100%", aspectRatio: 1 }}>
                  {product.video ? (
                    <iframe
                      src={product.video}
                      title={`360° ${product.reportNumber}`}
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, borderRadius: 12 }}
                      allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups"
                      referrerPolicy="no-referrer"
                      onLoad={() => setViewerLoaded(true)}
                    />
                  ) : null}
                  {!viewerLoaded && <div className="skeleton skeleton-fill" />}
                </div>
              )}
              {viewMode === "images" && (
                <div className="thumbs-grid">
                  {gallery.map((src, idx) => (
                    <div
                      key={idx}
                      className={idx === activeIdx ? "selected" : undefined}
                      onClick={() => setActiveIdx(idx)}
                      style={{ position: "relative", width: "100%", aspectRatio: 1, cursor: "pointer" }}
                    >
                      <Image
                        src={src}
                        alt={`Thumbnail ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 20vw"
                        style={{ objectFit: "cover" }}
                        loading="lazy"
                      />
                    </div>
                  ))}
                  {product.video && (
                    <button
                      type="button"
                      className="thumb-360"
                      onClick={() => { setViewMode("360"); setViewerLoaded(false); }}
                      aria-label="Open 360° view"
                      style={{ width: "100%", aspectRatio: 1 }}
                    >
                      <span style={{ display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: "50%", border: "2px solid var(--brand-yellow)", color: "var(--brand-yellow)" }}>▶</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <aside className="panel glass-surface">
              <div style={{ display: "grid", gap: 8 }}>
                <h2 className="heading" style={{ margin: 0 }}>#{report}</h2>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="pill">{product.shape?.toUpperCase() || "SHAPE"}</span>
                  <span className="muted">• Color {product.color}</span>
                  <span className="muted">• Clarity {product.clarity?.toUpperCase()}</span>
                </div>
                <div className="price-display">
                  {product.totalPrice ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.totalPrice) : "Price not available"}
                </div>
                <div className="price-sub">
                  {product.pricePerCt ? `${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.pricePerCt)} / ct` : ""}
                </div>
              </div>
              <div>
                <dl className="meta-list">
                  <div><dt>Cert</dt><dd>{product.cert?.toUpperCase()}</dd></div>
                  <div><dt>Cert #</dt><dd>{product.certificateNumber}</dd></div>
                  <div><dt>Cut</dt><dd>{product.cutGrade}</dd></div>
                  <div><dt>Polish</dt><dd>{product.polish}</dd></div>
                  <div><dt>Symmetry</dt><dd>{product.symmetry}</dd></div>
                  <div><dt>Size</dt><dd>{product.size}</dd></div>
                  <div><dt>Fluor</dt><dd>{product.fluor}</dd></div>
                  <div><dt>Rapaport</dt><dd>{product.rapaportPrice}</dd></div>
                </dl>
              </div>
              <div className="action-row">
                {product.certLink && (
                  <Link href={product.certLink} target="_blank" rel="noopener noreferrer" className="btn btn-brand">
                    View Certificate
                  </Link>
                )}
                {product.redirectLink && (
                  <Link href={product.redirectLink} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    View on Vendor Site
                  </Link>
                )}
              </div>
              <div className="benefits">
                <span>🚚 Free Shipping</span>
                <span>🔒 Secure Payment</span>
                <span>↩️ 30-Day Returns</span>
              </div>
            </aside>
          </section>
        ) : (
          <div className="solid-surface panel">
            <p>No local data for report #{report}. Open it from the catalog.</p>
          </div>
        )}
      </div>
    </div>
  );
}