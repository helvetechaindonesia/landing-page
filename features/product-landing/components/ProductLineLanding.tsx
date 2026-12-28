"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Mail, MessageCircle } from "lucide-react";
import { buildGmailUrl, buildWaUrl } from "@/services/contact.service";
import {
  buildMainSiteUrl,
  buildProductSubdomainUrl,
  normalizeStandardSpecs,
  resolveProductLandingProfile,
  shouldShowPricingTable,
} from "@/services/product.service";
import { useSiteCMS } from "@/state/cms-context";
import ProductClosingSection, {
  ProductFooterSwitcher,
} from "./ProductClosingSection";
import ProductHeroSection from "./ProductHeroSection";
import ProductLandingHeader from "./ProductLandingHeader";
import ProductLicenseSection from "./ProductLicenseSection";
import ProductModulesSection from "./ProductModulesSection";
import ProductNotFoundView from "./ProductNotFoundView";
import ProductScenariosSection from "./ProductScenariosSection";
import ProductPricingSection from "./ProductPricingSection";

interface ProductLineLandingProps {
  slug: string;
}

export default function ProductLineLanding({ slug }: ProductLineLandingProps) {
  const { cms } = useSiteCMS();
  const pageRef = useRef<HTMLDivElement>(null);

  const normalizedSlug = slug.toLowerCase();
  const product = cms.products.find(
    (p) => p.id.toLowerCase() === normalizedSlug
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-pl-rise]", {
        y: 22,
        duration: 0.48,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [normalizedSlug]);

  const handleBackToMain = () => {
    window.location.assign(buildMainSiteUrl());
  };

  const handleGoProduct = (targetSlug: string) => {
    window.location.assign(buildProductSubdomainUrl(targetSlug));
  };

  if (!product) {
    return (
      <ProductNotFoundView
        slug={slug}
        brand={cms.brand}
        products={cms.products}
        onBackToMain={handleBackToMain}
        onSelectProduct={handleGoProduct}
      />
    );
  }

  const profile = resolveProductLandingProfile(product, cms.brand.legalName);
  const showPricing = shouldShowPricingTable(product, profile);
  const standardSpecs = normalizeStandardSpecs(product);
  const matchedTier =
    cms.licenseTiers.find((t) => t.id === profile.licenseId) ||
    cms.licenseTiers[0];

  const waProductUrl = buildWaUrl(cms.brand.waNumber, profile.waTemplate);
  const emailProductUrl = buildGmailUrl(
    cms.brand.emailAddress,
    profile.emailSubject,
    profile.emailBody
  );

  return (
    <div
      ref={pageRef}
      className="min-h-dvh studio-canvas-bg text-zinc-900 selection:bg-emerald-600 selection:text-white"
    >
      <ProductLandingHeader
        brand={cms.brand}
        productTitle={product.title}
        showPricing={showPricing}
        onBackToMain={handleBackToMain}
      />

      <main className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-16 lg:py-20 space-y-14 sm:space-y-28">
        <ProductHeroSection
          product={product}
          profile={profile}
          standardSpecs={standardSpecs}
          waProductUrl={waProductUrl}
        />

        <ProductModulesSection
          key={product.id}
          product={product}
          profile={profile}
        />

        <ProductScenariosSection profile={profile} />

        {showPricing && (
          <ProductPricingSection
            product={product}
            profile={profile}
            waNumber={cms.brand.waNumber}
          />
        )}

        {matchedTier && (
          <ProductLicenseSection
            profile={profile}
            matchedTier={matchedTier}
            productTypeValue={standardSpecs[1]?.value || matchedTier.productType}
          />
        )}

        <ProductClosingSection
          product={product}
          profile={profile}
          waProductUrl={waProductUrl}
          emailProductUrl={emailProductUrl}
        />
      </main>

      <ProductFooterSwitcher
        currentProductId={product.id}
        allProducts={cms.products}
        legalName={cms.brand.legalName}
        onSelectProduct={handleGoProduct}
      />

      {/* Mobile PWA Sticky Bottom Order Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 pwa-dock border-t border-zinc-200/85 px-4 pt-2.5 pwa-safe-bottom">
        <div className="flex items-center gap-2.5 max-w-md mx-auto">
          <a
            href={waProductUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>Pesan {product.title}</span>
          </a>
          <a
            href={emailProductUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Email tentang ${product.title}`}
            className="min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-full bg-white border border-zinc-200 text-zinc-800 hover:border-emerald-600 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
