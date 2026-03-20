"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Dropdown from "@/components/Dropdown";

type Props = {
  shapes: string[];
  colors: string[];
  clarities: string[];
  defaultQ?: string;
  defaultShape?: string;
  defaultColor?: string;
  defaultClarity?: string;
};

export default function FiltersBar({ shapes, colors, clarities, defaultQ = "", defaultShape = "", defaultColor = "", defaultClarity = "" }: Props) {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState(defaultQ);
  const [shape, setShape] = useState(defaultShape);
  const [color, setColor] = useState(defaultColor);
  const [clarity, setClarity] = useState(defaultClarity);

  const page = sp.get("page") || "1";

  const onSubmit = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (shape) params.set("shape", shape);
    if (color) params.set("color", color);
    if (clarity) params.set("clarity", clarity);
    if (page) params.set("page", page);
    router.push(`/catalog?${params.toString()}`);
  };

  const clearAll = () => {
    setQ("");
    setShape("");
    setColor("");
    setClarity("");
    router.push(`/catalog`);
  };

  const placeholderFor = (title: string) => `${title}: Any`;

  return (
    <div className="filter-bar glass-surface sticky">
      <input
        className="filter-input"
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by Report Number (e.g. #C17143)"
      />
      <Dropdown items={shapes} value={shape} onChange={setShape} placeholder={placeholderFor("Shape")} />
      <Dropdown items={colors} value={color} onChange={setColor} placeholder={placeholderFor("Color")} />
      <Dropdown items={clarities} value={clarity} onChange={setClarity} placeholder={placeholderFor("Clarity")} />
      <button className="btn btn-brand" onClick={onSubmit}>Filter</button>
      <button className="btn btn-ghost-brand" onClick={clearAll}>Clear</button>
    </div>
  );
}