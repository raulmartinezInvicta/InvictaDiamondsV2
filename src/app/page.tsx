import CatalogPage from "./catalog/page";

export default function Home({ searchParams }: { searchParams: Promise<any> }) {
  return <CatalogPage searchParams={searchParams} />;
}
