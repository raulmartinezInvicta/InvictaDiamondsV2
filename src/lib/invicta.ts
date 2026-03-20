export type Product = {
  reportNumber: string;
  shape?: string;
  color?: string;
  clarity?: string;
  cert?: string;
  certificateNumber?: string;
  size?: number;
  cutGrade?: string;
  polish?: string;
  symmetry?: string;
  fluor?: string;
  rapaportPrice?: number;
  percentOffRap?: number;
  pricePerCt?: number;
  totalPrice?: number;
  description?: string;
  certLink?: string;
  diamondImage?: string;
  heartImage?: string;
  arrowImage?: string;
  agsImage?: string;
  idealImage?: string;
  video?: string;
  redirectLink?: string;
};

type InventoryResponse = {
  data: any[];
  next_page_url?: string | null;
};

function cleanUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  // Remove backticks and spaces around URL as shown in sample
  return String(url).replace(/`/g, "").replace(/\s+/g, "").trim();
}

function toNumber(val: any): number | undefined {
  if (val === null || val === undefined) return undefined;
  const n = Number(String(val).replace(/[,]/g, ""));
  return Number.isFinite(n) ? n : undefined;
}

function normalizeItem(raw: any): Product | null {
  const report = raw["Report Number"] ?? raw["report_number"] ?? raw["report"];
  if (!report) return null;
  return {
    reportNumber: String(report),
    shape: raw["Shape"],
    color: raw["Color"],
    clarity: raw["Clarity"],
    cert: raw["Cert"],
    certificateNumber: raw["Certificate #"],
    size: toNumber(raw["Size"]),
    cutGrade: raw["Cut Grade"],
    polish: raw["Polish"],
    symmetry: raw["Symmetry"],
    fluor: raw["Fluor"],
    rapaportPrice: toNumber(raw["Rapaport Price"]),
    percentOffRap: toNumber(raw["% Off RAP"]),
    pricePerCt: toNumber(raw["Price/Ct"]),
    totalPrice: toNumber(raw["total_price"] ?? raw["actual_price"] ?? raw["ldi_price"]),
    description: raw["Description/Comments"],
    certLink: cleanUrl(raw["Cert Link"] ?? raw["hidden cert url"]),
    diamondImage: cleanUrl(raw["Diamond Image"] ?? raw["top image"]),
    heartImage: cleanUrl(raw["heart image"]),
    arrowImage: cleanUrl(raw["arrow image"]),
    agsImage: cleanUrl(raw["ags image"]),
    idealImage: cleanUrl(raw["ideal image"]),
    video: cleanUrl(raw["Video"]),
    redirectLink: cleanUrl(raw["redirect_links"]),
  };
}

export async function fetchInventory(page?: number): Promise<{ items: Product[]; nextPage: number | null }> {
  const rawBaseUrl = (process.env.INVICTA_API_URL || "");
  const baseUrl = String(rawBaseUrl).replace(/`/g, "").trim();
  const username = (process.env.INVICTA_API_USER || "").trim();
  const password = (process.env.INVICTA_API_PASSWORD || "").trim();
  if (!baseUrl) throw new Error("Config error: INVICTA_API_URL no está definido");
  if (!username || !password) throw new Error("Config error: faltan INVICTA_API_USER o INVICTA_API_PASSWORD");
  const url = page ? `${baseUrl}?page=${page}` : baseUrl;
  const auth = Buffer.from(`${username}:${password}`, "utf-8").toString("base64");

  const res = await fetch(url, {
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: "application/json",
      "User-Agent": "InvictaDiamonds/1.0 (+Next.js)",
    },
    // App Router server component fetch
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API Invicta error ${res.status}: ${text}`);
  }

  const json: InventoryResponse = await res.json();
  const items = (json.data ?? [])
    .map(normalizeItem)
    .filter((x): x is Product => !!x);

  let nextPage: number | null = null;
  const nextUrl = json.next_page_url ?? null;
  if (nextUrl) {
    const match = String(nextUrl).match(/page=(\d+)/);
    nextPage = match ? Number(match[1]) : null;
  }

  return { items, nextPage };
}

export async function fetchItemByReportNumber(reportNumber: string, maxPages = 5): Promise<Product | null> {
  // Itera páginas hasta encontrar el item o agotar límites
  let page: number | undefined = undefined;
  for (let i = 0; i < maxPages; i++) {
    const { items, nextPage } = await fetchInventory(page);
    const found = items.find((it) => it.reportNumber === reportNumber);
    if (found) return found;
    if (!nextPage) break;
    page = nextPage;
  }
  return null;
}