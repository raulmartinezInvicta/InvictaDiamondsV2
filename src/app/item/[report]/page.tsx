"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/invicta";

export default function ItemDetail({ params }: { params: { report: string } }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [viewMode, setViewMode] = useState<"images" | "360">("images");
  const [viewerLoaded, setViewerLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("invicta:selected");
      if (!raw) return;
      const parsed = JSON.parse(raw) as Product;
      if (parsed?.reportNumber?.toLowerCase() === params.report.toLowerCase()) {
        setProduct(parsed);
      }
    } catch (_) {
      // noop
    }
  }, [params.report]);

  useEffect(() => { setViewMode("images"); setViewerLoaded(false); }, [params.report]);

  // Muestra el mismo efecto de carga durante la inicialización
  useEffect(() => {
    const id = setTimeout(() => setInitializing(false), 1200);
    return () => clearTimeout(id);
  }, []);

  if (!product && initializing) {
    return (
      <div className="loading-overlay" data-modal-host>
        <div className="spinner" />
        <span className="loading-text">Loading details…</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-wrap">
        <nav className="glass-surface" style={{ padding: 12 }}>
          <Link href="/catalog">← Catalog</Link>
        </nav>
        <div className="glass-surface" style={{ padding: 16 }}>
          <h1>Product not available</h1>
          <p>No local data for report #{params.report}. Open the detail from the catalog.</p>
          <Link href="/catalog" className="btn" style={{ marginTop: 12 }}>Back to catalog</Link>
        </div>
      </div>
    );
  }

  const gallery = [product.diamondImage, product.idealImage, product.agsImage, product.arrowImage, product.heartImage].filter(Boolean) as string[];

  return (
    <div className="page-wrap">
      <nav className="glass-surface catalog-header">
        <Link href="/catalog">← Catalog</Link>
      </nav>
      <header className="glass-surface catalog-header">
        <h1 className="heading">#{product.reportNumber}</h1>
        <span className="muted">{product.shape} • Color {product.color} • Clarity {product.clarity?.toUpperCase()}</span>
      </header>

      <section className="detail-grid">
        <div className="solid-surface panel">
          {product.video && (
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <button className={viewMode === "images" ? "btn btn-brand" : "btn"} onClick={() => setViewMode("images")}>Imágenes</button>
              <button className={viewMode === "360" ? "btn btn-brand" : "btn"} onClick={() => { setViewMode("360"); setViewerLoaded(false); }}>360°</button>
            </div>
          )}

          {viewMode === "images" ? (
            gallery.length ? (
              <div style={{ position: "relative", width: "100%", aspectRatio: 1 }}>
                <Image
                  src={gallery[0]}
                  alt={`Image ${product.reportNumber}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                  loading="lazy"
                />
              </div>
            ) : (
              <div style={{ background: "#f3f4f6", width: "100%", aspectRatio: 1 }} />
            )
          ) : (
            <div style={{ position: "relative", width: "100%", aspectRatio: 1 }}>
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
              {gallery.slice(1).map((src, idx) => (
                <div key={idx} style={{ position: "relative", width: "100%", aspectRatio: 1 }}>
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
            </div>
          )}
        </div>

        <aside className="solid-surface panel">
          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              {product.totalPrice ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(product.totalPrice) : "Price not available"}
            </div>
            <div className="muted">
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
          <div style={{ display: "grid", gap: 8 }}>
            {product.certLink && (
              <Link href={product.certLink} target="_blank" rel="noopener noreferrer" className="btn btn-brand">
                View certificate
              </Link>
            )}
            {product.video && (
              <Link href={product.video} target="_blank" rel="noopener noreferrer" className="btn">
                View 360°
              </Link>
            )}
            {product.redirectLink && (
              <Link href={product.redirectLink} target="_blank" rel="noopener noreferrer" className="btn">
                View on vendor site
              </Link>
            )}
          </div>
        </aside>
      </section>

      {product.description && (
        <section className="glass-surface panel">
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Description</h2>
          <p dangerouslySetInnerHTML={{ __html: product.description }} />
        </section>
      )}
    </div>
  );
}