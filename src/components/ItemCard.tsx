"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/invicta";

function formatPrice(n?: number) {
  if (!n && n !== 0) return "";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

const BLUR_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/axK9L8AAAAASUVORK5CYII=";

export default function ItemCard({ item }: { item: Product }) {
  const img = item.diamondImage || item.idealImage || item.agsImage || item.arrowImage || item.heartImage;
  const ref = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("reveal");
            obs.unobserve(el);
          }
        });
      },
      { rootMargin: "50px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="glass-card">
      <div className="card-image">
        {img ? (
          <Image
            src={img}
            alt={item.reportNumber}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            style={{ objectFit: "cover" }}
            loading="lazy"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            onLoad={() => setLoaded(true)}
          />
        ) : (
          <div style={{ background: "#f3f4f6", width: "100%", height: "100%" }} />
        )}
        {!loaded && <div className="skeleton skeleton-fill" />}
      </div>
      <div className="card-body glass-surface">
        <div className="card-header">
          <strong>#{item.reportNumber}</strong>
          <span className="price">{formatPrice(item.totalPrice)}</span>
        </div>
        <div className="card-tags">
          {item.shape && <span className="pill pill-brand">{item.shape}</span>}
          {item.color && <span className="pill">Color {item.color}</span>}
          {item.clarity && <span className="pill">Clarity {item.clarity.toUpperCase()}</span>}
          {item.cutGrade && <span className="pill">Cut {item.cutGrade}</span>}
        </div>
        <Link
          href={`/catalog?report=${item.reportNumber}`}
          className="card-btn btn-brand"
          prefetch={false}
          onClick={() => {
            try {
              sessionStorage.setItem("invicta:selected", JSON.stringify(item));
            } catch (e) {
              // noop
            }
          }}
        >
          View details
        </Link>
      </div>
    </div>
  );
}