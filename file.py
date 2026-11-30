cd /home/daya/Projects/vastuvihar/new/vastu-vihar-nepal && python3 - <<'PY'
from pathlib import Path

updates = {}


def read(name):
    path = Path("src") / name
    if path not in updates:
        updates[path] = path.read_text(encoding="utf-8")
    return updates[path]


def put(name, source):
    read(name)
    updates[Path("src") / name] = source


def edit(name, old, new):
    source = read(name)
    if (new and new in source) or (not new and old not in source):
        return
    if source.count(old) != 1:
        raise SystemExit(f"{name}: expected one occurrence of {old!r}. No files were changed.")
    put(name, source.replace(old, new, 1))


listing = "app/price-list/page.tsx"
edit(listing, '  type PriceListBranchItem,\n', '')
edit(
    listing,
    'import { getAllPriceLists } from "@/lib/priceLists";',
    '''import { getAllPriceLists } from "@/lib/priceLists";
import { getCities } from "@/lib/priceListCities";
import { applyCityDetails } from "@/lib/priceListTypes";''',
)
source = read(listing)
start = source.index("function readPrice(" if "function readPrice(" in source else "export default async function PriceListPage()")
end = source.index("  return (\n    <main>", start)
put(listing, source[:start] + r'''function readPrice(value?: string): number {
  const price = String(value ?? "").trim().replace(/^(?:NPR|Rs\.?)\s*/i, "");
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?$/.test(price)) {
    return 0;
  }
  const amount = Number(price.replace(/,/g, ""));
  return Number.isSafeInteger(Math.round(amount * 100)) ? amount : 0;
}

function formatStartingPrice(amount: number) {
  const inLakhs = amount >= 100_000 && amount % 1_000 === 0;
  const formatted = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(
    inLakhs ? amount / 100_000 : amount,
  );
  return `From Rs. ${formatted}${inLakhs ? " Lakhs" : ""}`;
}

export default async function PriceListPage() {
  const cities = await getCities();
  const visibleCities = new Map(cities.filter(city => city.isActive).map(city => [city.slug, city]));
  const entries = await getAllPriceLists(cities);
  const branches = entries.flatMap(entry => {
    const city = entry.citySlug ? visibleCities.get(entry.citySlug) : undefined;
    if (entry.status !== "active" || !city) return [];

    const project = applyCityDetails(entry.project, city);
    const units = [...(project.bungalows ?? []), ...(project.flats ?? []), ...(project.shops ?? [])];
    const prices = units
      .flatMap(unit => [readPrice(unit.deluxePrice), readPrice(unit.luxuryPrice)])
      .filter(price => price > 0);

    return [{
      slug: project.slug,
      name: project.projectName,
      phase: project.phaseLabel,
      siteAddress: project.siteAddress,
      modelsCount: units.length,
      startingPrice: prices.length ? formatStartingPrice(Math.min(...prices)) : undefined,
      bhkRange: entry.isBuiltIn && project.bungalows?.length ? "2 to 7 BHK Duplex & Villas" : undefined,
    }];
  });

''' + source[end:])

loader = "lib/priceLists.ts"
edit(loader, "  type PriceListProject,\n", "  type PriceListCity,\n  type PriceListProject,\n")
edit(
    loader,
    "export async function getAllPriceLists(): Promise<PriceListEntry[]> {",
    "export async function getAllPriceLists(knownCities?: PriceListCity[]): Promise<PriceListEntry[]> {",
)
edit(loader, "    getCities(),\n", "    knownCities ?? getCities(),\n")

cards = "components/price-list/PriceListHome.tsx"
edit(cards, 'import { priceListData } from "@/data/priceList";\n', '')
edit(cards, "  branches?: PriceListBranchItem[];", "  branches: PriceListBranchItem[];")
edit(
    cards,
    "export function PriceListHome({ branches }: PriceListHomeProps = {}) {",
    "export function PriceListHome({ branches }: PriceListHomeProps) {",
)
source = read(cards)
if "  const items: PriceListBranchItem[] =" in source:
    start = source.index("  const items: PriceListBranchItem[] =")
    end = source.index("  const constructionMilestones", start)
    put(cards, source[:start] + source[end:])
edit(
    cards,
    "          {items.map((loc) => {",
    '''          {branches.length === 0 && (
            <p className={styles.description}>No price lists are currently available.</p>
          )}
          {branches.map((loc) => {''',
)
edit(
    cards,
    '''                    Starting investment: <strong>{loc.startingPrice || "From Rs. 35 Lakhs"}</strong>''',
    '''                    {loc.startingPrice
                      ? <>Starting investment: <strong>{loc.startingPrice}</strong></>
                      : <strong>Price on request</strong>}''',
)
edit(
    cards,
    '''                    <div className={styles.specChip}>
                      <HomeIcon className={styles.chipIcon} />
                      <span>{loc.bhkRange || "2 to 7 BHK Duplex & Villas"}</span>
                    </div>''',
    '''                    {loc.bhkRange && (
                      <div className={styles.specChip}>
                        <HomeIcon className={styles.chipIcon} />
                        <span>{loc.bhkRange}</span>
                      </div>
                    )}''',
)

detail = "app/price-list/[slug]/page.tsx"
edit(detail, 'import { Suspense } from "react";', 'import { cache } from "react";')
edit(detail, "  priceListData,\n", "")
edit(detail, "import { getPublicPriceList, getAllPriceLists }", "import { getPublicPriceList }")
edit(
    detail,
    'import type { PriceListProject, PdfTemplate } from "@/lib/priceListTypes";',
    '''import type { PriceListProject } from "@/lib/priceListTypes";

export const dynamic = "force-dynamic";
const loadPriceList = cache(getPublicPriceList);''',
)
source = read(detail)
start = source.index("export async function generateStaticParams()") if "export async function generateStaticParams()" in source else source.index("export async function generateMetadata(")
end = source.index("function projectToLocationData", start)
put(detail, source[:start] + '''export async function generateMetadata({
  params,
}: PriceListPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadPriceList(slug.toLowerCase());
  if (!data) return { title: "Price List Not Found | Vastu Vihar Nepal" };

  return {
    title: `${data.project.projectName} Price Details | Vastu Vihar Nepal`,
    description: `Official price list, specifications, and staged payment schedules for ${data.project.projectName}, Nepal.`,
  };
}

''' + source[end:])
source = read(detail)
old_export = "async function PriceListDetail("
new_export = "export default async function Page("
start = source.index(old_export if old_export in source else new_export)
end = source.index("  const displayName", start)
last = source.index("\nexport default function Page(", end) if "\nexport default function Page(" in source[end:] else len(source)
put(detail, source[:start] + '''export default async function Page({ params }: PriceListPageProps) {
  const { slug } = await params;
  const data = await loadPriceList(slug.toLowerCase());
  if (!data) notFound();

  const { project, pdfTemplate } = data;
  const { locationData, specifications, paymentSchedules, notes } = projectToLocationData(project);

''' + source[end:last].rstrip() + "\n")

storage = "lib/storage.ts"
edit(
    storage,
    '"blogs", "gallery", "content", "resumes"] as const',
    '"blogs", "gallery", "content", "resumes", "price-list-logos"] as const',
)
if "function uploadBucket(" in read(storage):
    edit(
        storage,
        '  if (folder === "blogs") return bindings?.BLOG_UPLOADS;',
        '  if (folder === "blogs" || folder === "price-list-logos") return bindings?.BLOG_UPLOADS;',
    )
elif "BLOG_UPLOADS" in read(storage):
    edit(
        storage,
        '  if (folder === "blogs" && bindings?.BLOG_UPLOADS) {',
        '  if ((folder === "blogs" || folder === "price-list-logos") && bindings?.BLOG_UPLOADS) {',
    )
    edit(
        storage,
        '  if (key.startsWith("blogs/") && bindings?.BLOG_UPLOADS) {',
        '  if ((key.startsWith("blogs/") || key.startsWith("price-list-logos/")) && bindings?.BLOG_UPLOADS) {',
    )
if 'super(folder === "blogs"' in read(storage):
    edit(
        storage,
        '''    super(folder === "blogs"
      ? "Blog image storage is unavailable. Bind an R2 bucket as BLOG_UPLOADS or a KV namespace as UPLOADS."''',
        '''    super(folder === "blogs" || folder === "price-list-logos"
      ? "Image storage is unavailable. Bind an R2 bucket as BLOG_UPLOADS or a KV namespace as UPLOADS."''',
    )

put("lib/privateStorage.ts", '''import { getExtension, storeFile } from '@/lib/storage';

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

export async function savePriceListLogo(file: File): Promise<{ url?: string; error?: string }> {
  if (!IMAGE_EXTENSIONS.includes(getExtension(file.name))) {
    return { error: 'Choose a JPG, PNG, WebP, or GIF image.' };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { error: 'Choose a logo no larger than 10 MB.' };
  }

  return { url: await storeFile('price-list-logos', file) };
}
''')

template = "app/api/admin/price-list-template/route.ts"
edit(
    template,
    "import { saveBlogImage } from '@/lib/privateStorage';",
    "import { savePriceListLogo } from '@/lib/privateStorage';\nimport { StorageNotConfiguredError } from '@/lib/storage';",
)
edit(template, "saveBlogImage(file, 'price-list-logo')", "savePriceListLogo(file)")
edit(
    template,
    "    logError('admin.priceListTemplate.logo', error);",
    """    if (error instanceof StorageNotConfiguredError) return jsonError(error.message, 503);
    logError('admin.priceListTemplate.logo', error);""",
)

for path, contents in updates.items():
    if contents != path.read_text(encoding="utf-8"):
        path.write_text(contents, encoding="utf-8")
        print(f"Updated {path}")
PY
