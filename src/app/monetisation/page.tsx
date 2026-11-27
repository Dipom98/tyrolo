"use client";

import React, { useEffect, useState } from "react";
import { Plus, DollarSign } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Product {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  productType: string;
  salesCount: number;
}

interface Sponsorship {
  id: string;
  brandName: string;
  campaignName: string;
  amountCents: number;
  status: string;
  deliverables: string;
}

interface Transaction {
  id: string;
  source: string;
  description: string;
  amountCents: number;
  occurredAt: string;
}

export default function MonetisationPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sponsorships, setSponsorships] = useState<Sponsorship[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalRevenueCents, setTotalRevenueCents] = useState(0);

  const [prodTitle, setProdTitle] = useState("");
  const [prodPrice, setProdPrice] = useState("29");
  const [prodType, setProdType] = useState("DIGITAL_DOWNLOAD");
  const [prodDesc, setProdDesc] = useState("");

  const [brandName, setBrandName] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [dealAmount, setDealAmount] = useState("2500");

  async function load() {
    const res = await fetch("/api/monetisation");
    if (res.ok) {
      const d = await res.json();
      setProducts(d.products || []);
      setSponsorships(d.sponsorships || []);
      setTransactions(d.transactions || []);
      setTotalRevenueCents(d.totalRevenueCents || 0);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addProduct(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/monetisation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "PRODUCT",
        title: prodTitle,
        priceDollars: Number(prodPrice),
        productType: prodType,
        description: prodDesc,
      }),
    });
    setProdTitle("");
    setProdDesc("");
    await load();
  }

  async function addSponsorship(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/monetisation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "SPONSORSHIP",
        brandName,
        campaignName,
        amountDollars: Number(dealAmount),
      }),
    });
    setBrandName("");
    setCampaignName("");
    await load();
  }

  async function updateDealStatus(id: string, status: string) {
    await fetch("/api/monetisation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "SPONSORSHIP", id, status }),
    });
    await load();
  }

  return (
    <AppShell
      title="Monetisation"
      subtitle="Digital products, subscriptions, brand sponsorships, and revenue analytics."
      actions={
        <Badge variant="success">
          <DollarSign className="h-3.5 w-3.5" /> Total Tracked: $
          {(totalRevenueCents / 100).toLocaleString()}
        </Badge>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Digital Products */}
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-[#F8FAFC]">Digital Products & Subscriptions</h2>
          <form onSubmit={addProduct} className="mb-4 grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              required
              value={prodTitle}
              onChange={(e) => setProdTitle(e.target.value)}
              placeholder="Product title"
              className="rounded-lg border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
            />
            <input
              type="number"
              required
              value={prodPrice}
              onChange={(e) => setProdPrice(e.target.value)}
              placeholder="Price ($)"
              className="rounded-lg border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
            />
            <select
              value={prodType}
              onChange={(e) => setProdType(e.target.value)}
              className="rounded-lg border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
            >
              <option value="DIGITAL_DOWNLOAD">Digital Download</option>
              <option value="SUBSCRIPTION">Subscription</option>
              <option value="COURSE">Course</option>
              <option value="PRESET">Preset Pack</option>
            </select>
            <input
              type="text"
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              placeholder="Short description…"
              className="rounded-lg border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC] sm:col-span-2"
            />
            <Button type="submit" size="sm">
              <Plus className="h-3.5 w-3.5" /> Add Product
            </Button>
          </form>

          <div className="space-y-2.5">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-lg border border-[#273449] bg-[#111A2E] p-3"
              >
                <div>
                  <div className="text-sm font-medium text-[#F8FAFC]">{p.title}</div>
                  <div className="text-xs text-[#94A3B8]">
                    {p.productType} · {p.salesCount} sales
                  </div>
                </div>
                <Badge variant="cyan">${(p.priceCents / 100).toFixed(2)}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Sponsorships */}
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-[#F8FAFC]">Sponsorship Pipeline</h2>
          <form onSubmit={addSponsorship} className="mb-4 grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Brand name"
              className="rounded-lg border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
            />
            <input
              type="text"
              required
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="Campaign"
              className="rounded-lg border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
            />
            <div className="flex gap-1.5">
              <input
                type="number"
                required
                value={dealAmount}
                onChange={(e) => setDealAmount(e.target.value)}
                placeholder="$"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
              />
              <Button type="submit" size="sm">
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </form>

          <div className="space-y-2.5">
            {sponsorships.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-[#273449] bg-[#111A2E] p-3"
              >
                <div>
                  <div className="text-sm font-medium text-[#F8FAFC]">
                    {s.brandName} — {s.campaignName}
                  </div>
                  <div className="text-xs text-[#94A3B8]">
                    ${(s.amountCents / 100).toLocaleString()} · {s.deliverables}
                  </div>
                </div>
                <select
                  value={s.status}
                  onChange={(e) => updateDealStatus(s.id, e.target.value)}
                  className="rounded-md border border-[#273449] bg-[#0B1020] px-2 py-1 text-xs text-[#F8FAFC]"
                >
                  {["LEAD", "NEGOTIATING", "IN_PROGRESS", "DELIVERED", "PAID"].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-[#273449] px-5 py-3.5">
          <h2 className="text-sm font-semibold text-[#F8FAFC]">Revenue Ledger</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#273449] bg-[#111A2E] text-[#94A3B8]">
              <tr>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#273449]">
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3"><Badge variant="primary">{t.source}</Badge></td>
                  <td className="px-5 py-3 text-[#F8FAFC]">{t.description}</td>
                  <td className="px-5 py-3 font-semibold text-emerald-400">
                    ${(t.amountCents / 100).toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-[#94A3B8]">
                    {new Date(t.occurredAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
