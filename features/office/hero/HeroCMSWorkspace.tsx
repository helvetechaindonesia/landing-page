"use client";

import { useState } from "react";
import type { OfficeModuleProps } from "@/features/office/shared/types";
import ContactTemplatesEditor from "./ContactTemplatesEditor";
import HeroEditor from "./HeroEditor";

export default function HeroCMSWorkspace({
  cms,
  saving,
  onSave,
}: OfficeModuleProps) {
  const [hero, setHero] = useState(cms.hero);
  const [brand, setBrand] = useState(cms.brand);

  const handleSave = () => {
    onSave(
      { hero, brand },
      {
        module: "Beranda (Hero)",
        summary: "Memperbarui headline, visual hero, dan saluran kontak",
      }
    );
  };

  return (
    <div className="space-y-6">
      <HeroEditor
        hero={hero}
        saving={saving}
        onChange={setHero}
        onSave={handleSave}
      />
      <ContactTemplatesEditor
        brand={brand}
        saving={saving}
        onChange={setBrand}
        onSave={handleSave}
      />
    </div>
  );
}
