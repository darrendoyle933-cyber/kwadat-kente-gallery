"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import AdminTable from "@/components/admin/AdminTable";
import Modal from "@/components/Modal";
import { api } from "@/lib/client-api";
import { toast } from "@/components/Toast";
import { Badge, ErrorNote, PageHead, btnDanger, btnGhost, btnPrimary, cardCls, inputCls, labelCls, tdCls, thCls } from "@/components/admin/StatCard";

type Product = {
  id: string; name: string; category: string; collection: string; price: number; unit: string;
  stock: number; active: boolean; featured: boolean; image: string; shortLine: string;
  description: string; timeline: string; colourways: string[]; patterns: string[]; lengths: string[];
};
type Category = { id: string; name: string; slug: string };
type Collection = { id: string; name: string; slug: string; description: string };
type Pattern = { id: string; name: string; category: string; description: string; active: boolean; regions: { key: string; label: string; defaultColour: string }[] };
type Palette = { id: string; name: string; colours: string[] };

const EMPTY_PRODUCT: Omit<Product, "id"> = {
  name: "", category: "Kente Cloth", collection: "Classic", price: 0, unit: "each", stock: 0,
  active: true, featured: false, image: "/images/product-classic.jpg", shortLine: "",
  description: "", timeline: "Timeline confirmed on enquiry", colourways: ["Gold dominant"],
  patterns: ["Classic stripes"], lengths: ["Standard"],
};

/** Product photos Eric can pick from on his phone (files in public/images/). */
const IMAGE_OPTIONS = [
  "/images/product-classic.jpg",
  "/images/product-royal-gold.jpg",
  "/images/product-heritage.jpg",
  "/images/product-kumasi-queen.jpg",
  "/images/product-elegant.jpg",
  "/images/product-beaded.jpg",
  "/images/product-celebration.jpg",
  "/images/product-accra.jpg",
  "/images/fabrics-display.jpg",
  "/images/fabrics-market.jpg",
  "/images/hero-weaving.jpg",
  "/images/loom-closeup.jpg",
  "/images/hands-weaving.jpg",
  "/images/occasion-family.jpg",
  "/images/festival-accra.jpg",
];

export default function AdminProductsPage() {
  const [tab, setTab] = useState<"products" | "categories" | "patterns">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [palettes, setPalettes] = useState<Palette[]>([]);
  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingPattern, setEditingPattern] = useState<Pattern | null>(null);
  const [patternForm, setPatternForm] = useState<{ name: string; category: string; description: string; regions: { key: string; label: string; defaultColour: string }[] }>({ name: "", category: "", description: "", regions: [] });
  const [form, setForm] = useState<Omit<Product, "id">>(EMPTY_PRODUCT);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<"category" | "collection">("category");
  const [newDesc, setNewDesc] = useState("");
  const [patternName, setPatternName] = useState("");
  const [patternCategory, setPatternCategory] = useState("Classic");
  const [patternDesc, setPatternDesc] = useState("");
  const [paletteName, setPaletteName] = useState("");
  const [paletteColours, setPaletteColours] = useState("#C9A227,#8C1D18,#1E5B3C,#141210");

  // Each section loads independently: one failing endpoint must never
  // blank the whole page (round 3 — a single 401 used to zero everything).
  const load = useCallback(async () => {
    setError(null);
    try {
      const [p, c, pat] = await Promise.allSettled([
        api<{ products: Product[] }>("/api/admin/products"),
        api<{ categories: Category[]; collections: Collection[] }>("/api/admin/categories"),
        api<{ patterns: Pattern[]; palettes: Palette[] }>("/api/admin/patterns"),
      ]);
      if (p.status === "fulfilled") setProducts(p.value.products);
      if (c.status === "fulfilled") {
        setCategories(c.value.categories);
        setCollections(c.value.collections);
      }
      if (pat.status === "fulfilled") {
        setPatterns(pat.value.patterns);
        setPalettes(pat.value.palettes);
      }
      const failed = [p, c, pat].filter((r) => r.status === "rejected");
      if (p.status === "rejected") {
        setError(p.reason instanceof Error ? p.reason.message : "Could not load products.");
      } else if (failed.length > 0) {
        setError("Some sections failed to load — try reloading the page.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = products.filter(
    (p) =>
      (catFilter === "all" || p.category === catFilter) &&
      (!q || `${p.name} ${p.category} ${p.collection}`.toLowerCase().includes(q.toLowerCase())),
  );

  async function saveProduct(e: FormEvent) {
    e.preventDefault();
    try {
      if (editing) {
        const res = await api<{ product: Product }>(`/api/admin/products/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        setProducts((prev) => prev.map((p) => (p.id === editing.id ? res.product : p)));
        toast("Product updated.");
      } else {
        const res = await api<{ product: Product }>("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(form),
        });
        setProducts((prev) => [res.product, ...prev]);
        toast("Product added.");
      }
      setEditing(null);
      setAdding(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save the product.");
    }
  }

  function openEdit(p: Product) {
    setForm({ ...p });
    setEditing(p);
  }
  function openAdd() {
    setForm(EMPTY_PRODUCT);
    setAdding(true);
  }

  async function deactivate(p: Product) {
    if (!confirm(`Deactivate ${p.name}? Past orders keep their history.`)) return;
    try {
      await api(`/api/admin/products/${p.id}`, { method: "DELETE" });
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, active: false } : x)));
      toast(`${p.name} deactivated.`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not deactivate.");
    }
  }

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await api<{ item: Category & Collection }>("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify({ kind: newKind, name: newName, description: newDesc }),
      });
      if (newKind === "collection") setCollections((prev) => [...prev, res.item as Collection]);
      else setCategories((prev) => [...prev, res.item as Category]);
      setNewName("");
      setNewDesc("");
      toast(`${newKind === "collection" ? "Collection" : "Category"} added.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not add it.");
    }
  }

  async function deleteCategory(id: string, kind: "category" | "collection", name: string) {
    if (!confirm(`Delete ${name}?`)) return;
    try {
      await api(`/api/admin/categories/${id}?kind=${kind}`, { method: "DELETE" });
      if (kind === "collection") setCollections((prev) => prev.filter((c) => c.id !== id));
      else setCategories((prev) => prev.filter((c) => c.id !== id));
      toast("Deleted.");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not delete it.");
    }
  }

  async function addPattern(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await api<{ pattern: Pattern }>("/api/admin/patterns", {
        method: "POST",
        body: JSON.stringify({ name: patternName, category: patternCategory, description: patternDesc }),
      });
      setPatterns((prev) => [...prev, res.pattern]);
      setPatternName("");
      setPatternDesc("");
      toast("Fabric design added.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not add the design.");
    }
  }

  async function togglePattern(p: Pattern) {
    try {
      const res = await api<{ pattern: Pattern }>(`/api/admin/patterns/${p.id}?kind=pattern`, {
        method: "PATCH",
        body: JSON.stringify({ active: !p.active }),
      });
      setPatterns((prev) => prev.map((x) => (x.id === p.id ? res.pattern : x)));
      toast(res.pattern.active ? "Design activated." : "Design deactivated.");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update the design.");
    }
  }

  function openPatternEdit(p: Pattern) {
    setPatternForm({ name: p.name, category: p.category, description: p.description, regions: p.regions.map((r) => ({ ...r })) });
    setEditingPattern(p);
  }

  async function savePattern(e: FormEvent) {
    e.preventDefault();
    if (!editingPattern) return;
    try {
      const res = await api<{ pattern: Pattern }>(`/api/admin/patterns/${editingPattern.id}?kind=pattern`, {
        method: "PATCH",
        body: JSON.stringify(patternForm),
      });
      setPatterns((prev) => prev.map((x) => (x.id === editingPattern.id ? res.pattern : x)));
      setEditingPattern(null);
      toast("Design colours updated.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save the design.");
    }
  }

  async function addPalette(e: FormEvent) {
    e.preventDefault();
    const colours = paletteColours.split(",").map((s) => s.trim()).filter(Boolean);
    try {
      const res = await api<{ palette: Palette }>("/api/admin/patterns", {
        method: "POST",
        body: JSON.stringify({ kind: "palette", name: paletteName, colours }),
      });
      setPalettes((prev) => [...prev, res.palette]);
      setPaletteName("");
      toast("Quick-pick palette added.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not add the palette.");
    }
  }

  async function deletePalette(id: string, name: string) {
    if (!confirm(`Delete palette ${name}?`)) return;
    try {
      await api(`/api/admin/patterns/${id}?kind=palette`, { method: "DELETE" });
      setPalettes((prev) => prev.filter((p) => p.id !== id));
      toast("Palette deleted.");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not delete the palette.");
    }
  }

  const productForm = (
    <form onSubmit={saveProduct} className="space-y-3 text-[13px]">
      <div>
        <label className={labelCls} htmlFor="pf-name">Name</label>
        <input id="pf-name" className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls} htmlFor="pf-cat">Category</label>
          <select id="pf-cat" className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            {!categories.some((c) => c.name === form.category) ? <option value={form.category}>{form.category}</option> : null}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="pf-col">Collection</label>
          <select id="pf-col" className={inputCls} value={form.collection} onChange={(e) => setForm({ ...form, collection: e.target.value })}>
            {collections.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            {!collections.some((c) => c.name === form.collection) ? <option value={form.collection}>{form.collection}</option> : null}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="pf-price">Price (GH₵)</label>
          <input id="pf-price" type="number" min={0} className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
        </div>
        <div>
          <label className={labelCls} htmlFor="pf-stock">Stock</label>
          <input id="pf-stock" type="number" min={0} className={inputCls} value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} required />
        </div>
        <div>
          <label className={labelCls} htmlFor="pf-unit">Unit</label>
          <input id="pf-unit" className={inputCls} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
        </div>
        <div>
          <label className={labelCls} htmlFor="pf-timeline">Timeline</label>
          <input id="pf-timeline" className={inputCls} value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} />
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor="pf-short">Short line</label>
        <input id="pf-short" className={inputCls} value={form.shortLine} onChange={(e) => setForm({ ...form, shortLine: e.target.value })} />
      </div>
      <div>
        <label className={labelCls} htmlFor="pf-desc">Description</label>
        <textarea id="pf-desc" rows={3} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div>
        <label className={labelCls} id="pf-image-label">Product photo — tap a photo to use it</label>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="pf-image-label">
          {IMAGE_OPTIONS.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setForm({ ...form, image: src })}
              aria-pressed={form.image === src}
              aria-label={`Use photo ${src.split("/").pop()}`}
              className={`h-14 w-14 overflow-hidden rounded-xl border-2 ${form.image === src ? "border-ink" : "border-border"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <label className={`${labelCls} mt-2`} htmlFor="pf-image">Or paste an image path</label>
        <input id="pf-image" className={inputCls} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="/images/product-classic.jpg" />
        {form.image ? (
          <p className="mt-2 flex items-center gap-2 text-xs text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.image} alt="Chosen product photo preview" className="h-12 w-12 rounded-lg border border-border object-cover" />
            Current photo: <span className="break-all font-mono">{form.image}</span>
          </p>
        ) : null}
      </div>
      <div className="flex gap-3 text-[13px]">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active
        </label>
      </div>
      <p className="text-xs text-muted">Prices are placeholders until Eric supplies the official price list.</p>
      <button type="submit" className={btnPrimary}>{editing ? "Save changes" : "Add product"}</button>
    </form>
  );

  return (
    <div>
      <PageHead title="Products & fabric" intro="Products, categories, collections, fabric designs and quick-pick colour palettes." />
      <ErrorNote message={error} />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Product management sections">
        {(["products", "categories", "patterns"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-[13px] font-medium ${tab === t ? "bg-ink text-bg" : "border border-border bg-surface"}`}
          >
            {t === "products" ? "Products" : t === "categories" ? "Categories & collections" : "Designs & palettes"}
          </button>
        ))}
      </div>

      {loading ? <p className="text-[13px] text-muted">Loading…</p> : null}

      {tab === "products" && !loading ? (
        <AdminTable
          search={q}
          onSearch={setQ}
          searchPlaceholder="Search products…"
          filterLabel="Category"
          filterValue={catFilter}
          onFilterChange={setCatFilter}
          filterOptions={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c.name, label: c.name }))]}
          count={filtered.length}
          empty={filtered.length === 0}
          actions={<button type="button" onClick={openAdd} className={btnPrimary}>Add product</button>}
        >
          <thead>
            <tr className="border-b border-border">
              <th className={thCls}>Product</th>
              <th className={thCls}>Category</th>
              <th className={thCls}>Price</th>
              <th className={thCls}>Stock</th>
              <th className={thCls}>Featured</th>
              <th className={thCls}>Status</th>
              <th className={thCls} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0 hover:bg-surface-warm/50">
                <td className={tdCls}>
                  <button type="button" onClick={() => setViewing(p)} className="font-medium underline decoration-accent underline-offset-2">
                    {p.name}
                  </button>
                  <span className="block text-xs text-muted">{p.collection} · {p.unit}</span>
                </td>
                <td className={tdCls}>{p.category}</td>
                <td className={tdCls}>
                  <input
                    type="number" min={0} defaultValue={p.price} aria-label={`Price for ${p.name}`}
                    className="w-24 rounded-lg border border-border bg-surface px-2 py-1 text-[13px]"
                    onBlur={async (e) => {
                      const v = Number(e.target.value);
                      if (v !== p.price && Number.isFinite(v)) {
                        try {
                          await api(`/api/admin/products/${p.id}`, { method: "PATCH", body: JSON.stringify({ price: v }) });
                          setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, price: v } : x)));
                          toast("Price updated.");
                        } catch (err) { toast(err instanceof Error ? err.message : "Price update failed."); e.target.value = String(p.price); }
                      }
                    }}
                  />
                </td>
                <td className={tdCls}>
                  <input
                    type="number" min={0} defaultValue={p.stock} aria-label={`Stock for ${p.name}`}
                    className="w-20 rounded-lg border border-border bg-surface px-2 py-1 text-[13px]"
                    onBlur={async (e) => {
                      const v = Number(e.target.value);
                      if (v !== p.stock && Number.isFinite(v)) {
                        try {
                          await api(`/api/admin/products/${p.id}`, { method: "PATCH", body: JSON.stringify({ stock: v }) });
                          setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, stock: v } : x)));
                          toast("Stock updated.");
                        } catch (err) { toast(err instanceof Error ? err.message : "Stock update failed."); e.target.value = String(p.stock); }
                      }
                    }}
                  />
                </td>
                <td className={tdCls}>
                  <button
                    type="button"
                    aria-label={`Toggle featured for ${p.name}`}
                    onClick={async () => {
                      try {
                        const res = await api<{ product: Product }>(`/api/admin/products/${p.id}`, { method: "PATCH", body: JSON.stringify({ featured: !p.featured }) });
                        setProducts((prev) => prev.map((x) => (x.id === p.id ? res.product : x)));
                      } catch (e) { toast(e instanceof Error ? e.message : "Could not toggle featured."); }
                    }}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.featured ? "bg-accent/20 text-gold-deep" : "bg-surface-warm text-muted"}`}
                  >
                    {p.featured ? "Featured" : "Not featured"}
                  </button>
                </td>
                <td className={tdCls}>{p.active ? <Badge tone="green">Active</Badge> : <Badge tone="grey">Inactive</Badge>}</td>
                <td className={tdCls}>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => setViewing(p)} className={btnGhost}>View</button>
                    <button type="button" onClick={() => openEdit(p)} className={btnGhost}>Edit</button>
                    {p.active ? <button type="button" onClick={() => deactivate(p)} className={btnDanger}>Deactivate</button> : null}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      ) : null}

      {tab === "categories" && !loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={cardCls}>
            <h2 className="mb-3 font-display text-lg font-bold">Add category / collection</h2>
            <form onSubmit={addCategory} className="space-y-3 text-[13px]">
              <div>
                <label className={labelCls} htmlFor="nc-kind">Type</label>
                <select id="nc-kind" className={inputCls} value={newKind} onChange={(e) => setNewKind(e.target.value as "category" | "collection")}>
                  <option value="category">Category</option>
                  <option value="collection">Collection</option>
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="nc-name">Name</label>
                <input id="nc-name" className={inputCls} value={newName} onChange={(e) => setNewName(e.target.value)} required />
              </div>
              {newKind === "collection" ? (
                <div>
                  <label className={labelCls} htmlFor="nc-desc">Description</label>
                  <input id="nc-desc" className={inputCls} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                </div>
              ) : null}
              <button type="submit" className={btnPrimary}>Add</button>
            </form>
          </section>
          <div className="space-y-4">
            <section className={cardCls}>
              <h2 className="mb-2 font-display text-lg font-bold">Categories ({categories.length})</h2>
              <ul className="divide-y divide-border text-[13px]">
                {categories.map((c) => (
                  <li key={c.id} className="flex items-center justify-between py-2">
                    <span>{c.name} <span className="text-xs text-muted">/{c.slug}</span></span>
                    <button type="button" onClick={() => deleteCategory(c.id, "category", c.name)} className={btnDanger}>Delete</button>
                  </li>
                ))}
              </ul>
            </section>
            <section className={cardCls}>
              <h2 className="mb-2 font-display text-lg font-bold">Collections ({collections.length})</h2>
              <ul className="divide-y divide-border text-[13px]">
                {collections.map((c) => (
                  <li key={c.id} className="flex items-center justify-between py-2">
                    <span>{c.name} <span className="block text-xs text-muted">{c.description}</span></span>
                    <button type="button" onClick={() => deleteCategory(c.id, "collection", c.name)} className={btnDanger}>Delete</button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      ) : null}

      {tab === "patterns" && !loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={cardCls}>
            <h2 className="mb-3 font-display text-lg font-bold">Fabric designs ({patterns.length})</h2>
            <form onSubmit={addPattern} className="mb-4 space-y-3 text-[13px]">
              <div>
                <label className={labelCls} htmlFor="pt-name">Design name</label>
                <input id="pt-name" className={inputCls} value={patternName} onChange={(e) => setPatternName(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls} htmlFor="pt-cat">Category</label>
                <input id="pt-cat" className={inputCls} value={patternCategory} onChange={(e) => setPatternCategory(e.target.value)} />
              </div>
              <div>
                <label className={labelCls} htmlFor="pt-desc">Description</label>
                <input id="pt-desc" className={inputCls} value={patternDesc} onChange={(e) => setPatternDesc(e.target.value)} />
              </div>
              <button type="submit" className={btnPrimary}>Add design</button>
            </form>
            <ul className="divide-y divide-border text-[13px]">
              {patterns.map((p) => (
                <li key={p.id} className="py-2.5">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{p.name}</span>
                    {p.active ? <Badge tone="green">Active</Badge> : <Badge tone="grey">Inactive</Badge>}
                    <span className="ml-auto flex gap-1">
                      <button type="button" onClick={() => openPatternEdit(p)} className={btnGhost}>Edit colours</button>
                      <button type="button" onClick={() => togglePattern(p)} className={btnGhost}>
                        {p.active ? "Deactivate" : "Activate"}
                      </button>
                    </span>
                  </span>
                  <span className="block text-xs text-muted">{p.category} — {p.description}</span>
                  <span className="mt-1 flex gap-1">
                    {p.regions.map((r) => (
                      <span key={r.key} className="inline-flex items-center gap-1 text-xs text-muted" title={`${r.label}: ${r.defaultColour}`}>
                        <span className="inline-block h-3.5 w-3.5 rounded-full border border-border" style={{ backgroundColor: r.defaultColour }} />
                        {r.label}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className={cardCls}>
            <h2 className="mb-3 font-display text-lg font-bold">Quick-pick palettes ({palettes.length})</h2>
            <form onSubmit={addPalette} className="mb-4 space-y-3 text-[13px]">
              <div>
                <label className={labelCls} htmlFor="pal-name">Palette name</label>
                <input id="pal-name" className={inputCls} value={paletteName} onChange={(e) => setPaletteName(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls} htmlFor="pal-colours">Colours (comma-separated HEX)</label>
                <input id="pal-colours" className={inputCls} value={paletteColours} onChange={(e) => setPaletteColours(e.target.value)} required />
              </div>
              <button type="submit" className={btnPrimary}>Add palette</button>
            </form>
            <ul className="divide-y divide-border text-[13px]">
              {palettes.map((p) => (
                <li key={p.id} className="flex items-center gap-2 py-2.5">
                  <span className="font-medium">{p.name}</span>
                  <span className="flex gap-1">
                    {p.colours.map((c) => (
                      <span key={c} className="inline-block h-5 w-5 rounded-full border border-border" style={{ backgroundColor: c }} title={c} />
                    ))}
                  </span>
                  <button type="button" onClick={() => deletePalette(p.id, p.name)} className={`${btnDanger} ml-auto`}>Delete</button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">Original artwork uploads live under Design &amp; Security — originals are kept in protected storage and never served publicly.</p>
          </section>
        </div>
      ) : null}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing ? `Edit ${editing.name}` : "Edit product"} wide>
        {productForm}
      </Modal>
      <Modal open={viewing !== null} onClose={() => setViewing(null)} title={viewing ? viewing.name : "Product"} wide>
        {viewing ? (
          <div className="space-y-4 text-[13px]">
            <img src={viewing.image} alt={viewing.name} className="h-44 w-full rounded-xl object-cover" />
            <div className="grid gap-2 sm:grid-cols-2">
              <p><span className="text-muted">Price:</span> GH₵{viewing.price.toLocaleString()} <span className="text-muted">per {viewing.unit}</span></p>
              <p><span className="text-muted">Stock:</span> {viewing.stock}</p>
              <p><span className="text-muted">Category:</span> {viewing.category}</p>
              <p><span className="text-muted">Collection:</span> {viewing.collection}</p>
              <p><span className="text-muted">Timeline:</span> {viewing.timeline}</p>
              <p><span className="text-muted">Status:</span> {viewing.active ? <Badge tone="green">Active</Badge> : <Badge tone="grey">Inactive</Badge>} {viewing.featured ? <Badge tone="gold">Featured</Badge> : null}</p>
            </div>
            <p><span className="text-muted">Short line:</span> {viewing.shortLine || "—"}</p>
            <p className="whitespace-pre-wrap">{viewing.description || "No description yet."}</p>
            <div>
              <h3 className="font-display text-base font-bold">Variations</h3>
              <p className="mt-1"><span className="text-muted">Colourways:</span> {viewing.colourways.join(", ") || "—"}</p>
              <p className="mt-1"><span className="text-muted">Patterns:</span> {viewing.patterns.join(", ") || "—"}</p>
              <p className="mt-1"><span className="text-muted">Lengths:</span> {viewing.lengths.join(", ") || "—"}</p>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <Link href={`/shop/${viewing.id}`} className={btnPrimary}>View in shop →</Link>
              <button type="button" onClick={() => { const p = viewing; setViewing(null); openEdit(p); }} className={btnGhost}>Edit product</button>
              <Link href="/customize" className={btnGhost}>Customize this cloth →</Link>
            </div>
          </div>
        ) : null}
      </Modal>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add product" wide>
        {productForm}
      </Modal>
      <Modal open={editingPattern !== null} onClose={() => setEditingPattern(null)} title={editingPattern ? `Edit ${editingPattern.name} colours` : "Edit design colours"} wide>
        <form onSubmit={savePattern} className="space-y-3 text-[13px]">
          <div>
            <label className={labelCls} htmlFor="pe-name">Design name</label>
            <input id="pe-name" className={inputCls} value={patternForm.name} onChange={(e) => setPatternForm({ ...patternForm, name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls} htmlFor="pe-cat">Category</label>
              <input id="pe-cat" className={inputCls} value={patternForm.category} onChange={(e) => setPatternForm({ ...patternForm, category: e.target.value })} />
            </div>
            <div>
              <label className={labelCls} htmlFor="pe-desc">Description</label>
              <input id="pe-desc" className={inputCls} value={patternForm.description} onChange={(e) => setPatternForm({ ...patternForm, description: e.target.value })} />
            </div>
          </div>
          <p className="text-xs text-muted">These are the default colours customers see first in the customizer studio. Tap a swatch to change a region colour.</p>
          <div className="space-y-3">
            {patternForm.regions.map((r, i) => (
              <div key={r.key} className="flex items-center gap-3 rounded-xl border border-border bg-bg px-3 py-2">
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(r.defaultColour) ? r.defaultColour : "#C9A227"}
                  onChange={(e) => setPatternForm({ ...patternForm, regions: patternForm.regions.map((x, j) => (j === i ? { ...x, defaultColour: e.target.value.toUpperCase() } : x)) })}
                  className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-border bg-surface p-1"
                  aria-label={`${r.label} colour`}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{r.label}</span>
                  <span className="block text-xs text-muted">{r.key}</span>
                </span>
                <input
                  type="text"
                  value={r.defaultColour}
                  onChange={(e) => setPatternForm({ ...patternForm, regions: patternForm.regions.map((x, j) => (j === i ? { ...x, defaultColour: e.target.value.toUpperCase() } : x)) })}
                  className="w-24 shrink-0 rounded-lg border border-border bg-surface px-2 py-2 font-mono text-[13px]"
                  aria-label={`${r.label} HEX value`}
                />
              </div>
            ))}
          </div>
          <button type="submit" className={btnPrimary}>Save design colours</button>
        </form>
      </Modal>
    </div>
  );
}
