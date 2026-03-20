import Link from "next/link";
import Image from "next/image";
import { fetchInventory } from "@/lib/invicta";
import ItemCard from "@/components/ItemCard";
import FiltersBar from "@/components/FiltersBar";
import ItemDetailModal from "@/components/ItemDetailModal";

type SearchParams = {
  q?: string;
  shape?: string;
  color?: string;
  clarity?: string;
  page?: string;
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const pageNum = Number(sp.page ?? "");
  const { items, nextPage } = await fetchInventory(Number.isFinite(pageNum) && pageNum > 0 ? pageNum : undefined);

  const q = (sp.q ?? "").toLowerCase();
  const shape = (sp.shape ?? "").toLowerCase();
  const color = (sp.color ?? "").toLowerCase();
  const clarity = (sp.clarity ?? "").toLowerCase();

  const filtered = items.filter((it) => {
    const matchesQ = !q || it.reportNumber.toLowerCase().includes(q);
    const matchesShape = !shape || (it.shape ?? "").toLowerCase() === shape;
    const matchesColor = !color || (it.color ?? "").toLowerCase() === color;
    const matchesClarity = !clarity || (it.clarity ?? "").toLowerCase() === clarity;
    return matchesQ && matchesShape && matchesColor && matchesClarity;
  });

  const shapes = Array.from(new Set(items.map((i) => i.shape).filter(Boolean))) as string[];
  const colors = Array.from(new Set(items.map((i) => i.color).filter(Boolean))) as string[];
  const clarities = Array.from(new Set(items.map((i) => i.clarity).filter(Boolean))) as string[];

  return (
    <div className="page-wrap">
      <header className="catalog-header glass-surface">
        <div className="brand">
          <Image src="/logo.webp" alt="Invicta" width={280} height={64} />
          <h1 className="heading brand-tag">Invicta Diamonds</h1>
        </div>
        <nav style={{ display: "flex", gap: 12 }}>
          <Link href="/">Home</Link>
          <Link href="/catalog">Catalog</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </header>

      <FiltersBar
        shapes={shapes}
        colors={colors}
        clarities={clarities}
        defaultQ={sp.q ?? ""}
        defaultShape={(sp.shape ?? "").toLowerCase()}
        defaultColor={(sp.color ?? "").toLowerCase()}
        defaultClarity={(sp.clarity ?? "").toLowerCase()}
      />

      {/* Modal host renders on top when ?report= is present */}
      <ItemDetailModal />

      <div className="section-header">
        <h2 className="heading" style={{ fontSize: 22 }}>Premium Collection</h2>
        <span className="muted">Showing {filtered.length} results</span>
      </div>

      <section className="catalog-grid">
        {filtered.length ? (
          filtered.map((item) => <ItemCard key={item.reportNumber} item={item} />)
        ) : (
          <p>No results. Try adjusting the filters.</p>
        )}
      </section>

      <footer className="catalog-footer glass-surface">
        <span>Results: {filtered.length}</span>
        {nextPage ? (
          <Link
            href={`/catalog?page=${nextPage}${q ? `&q=${encodeURIComponent(q)}` : ""}${shape ? `&shape=${encodeURIComponent(shape)}` : ""}${color ? `&color=${encodeURIComponent(color)}` : ""}${clarity ? `&clarity=${encodeURIComponent(clarity)}` : ""}`}
            className="btn btn-brand"
          >
            Next page
          </Link>
        ) : (
          <span>End of catalog</span>
        )}
      </footer>
    </div>
  );
}