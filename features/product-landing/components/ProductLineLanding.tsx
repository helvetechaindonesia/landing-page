"use client";

import type { SiteCMSData } from "@/domain/types";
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
  initialCms?: SiteCMSData;
}

export default function ProductLineLanding({
  slug,
  initialCms,
}: ProductLineLandingProps) {
  const { cms: contextCms } = useSiteCMS();
  const cms = initialCms ?? contextCms;

  const normalizedSlug = slug.toLowerCase();
  const product = cms.products.find(
    (p) => p.id.toLowerCase() === normalizedSlug
  );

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
    <div className="min-h-dvh studio-canvas-bg text-zinc-900 selection:bg-emerald-600 selection:text-white">
      <ProductLandingHeader
        brand={cms.brand}
        productTitle={product.title}
        showPricing={showPricing}
        onBackToMain={handleBackToMain}
      />

      <main className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 space-y-20 sm:space-y-28">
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
    </div>
  );
}
