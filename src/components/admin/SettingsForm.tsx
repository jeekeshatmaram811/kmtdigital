"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "./ImageUploader";

type Settings = {
  siteName: string;
  logoUrl: string | null;
  heroImageUrl: string | null;
  heroHeading: string | null;
  heroSubheading: string | null;
  razorpayKeyId: string | null;
  razorpayKeySecret: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
  socialFacebook: string | null;
  socialInstagram: string | null;
  socialTwitter: string | null;
  socialYoutube: string | null;
  gtmId: string | null;
  ga4Id: string | null;
  metaPixelId: string | null;
  smartlookId: string | null;
  customHeadScript: string | null;
  customBodyScript: string | null;
  freeShippingThreshold: number | null;
  standardShippingFee: number;
};

const inputClass =
  "w-full min-w-0 rounded-md border border-border bg-background px-4 py-2.5 text-foreground placeholder:text-muted focus:border-accent focus:outline-none";
const labelClass = "text-sm font-medium text-foreground";

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className={labelClass}>{label}</label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </div>
  );
}

export default function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [siteName, setSiteName] = useState(settings.siteName);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl ?? "");
  const [heroImageUrl, setHeroImageUrl] = useState(settings.heroImageUrl ?? "");
  const [heroHeading, setHeroHeading] = useState(settings.heroHeading ?? "");
  const [heroSubheading, setHeroSubheading] = useState(settings.heroSubheading ?? "");
  const [razorpayKeyId, setRazorpayKeyId] = useState(settings.razorpayKeyId ?? "");
  const [razorpayKeySecret, setRazorpayKeySecret] = useState(
    settings.razorpayKeySecret ?? ""
  );
  const [contactEmail, setContactEmail] = useState(settings.contactEmail ?? "");
  const [contactPhone, setContactPhone] = useState(settings.contactPhone ?? "");
  const [address, setAddress] = useState(settings.address ?? "");
  const [socialFacebook, setSocialFacebook] = useState(settings.socialFacebook ?? "");
  const [socialInstagram, setSocialInstagram] = useState(settings.socialInstagram ?? "");
  const [socialTwitter, setSocialTwitter] = useState(settings.socialTwitter ?? "");
  const [socialYoutube, setSocialYoutube] = useState(settings.socialYoutube ?? "");
  const [gtmId, setGtmId] = useState(settings.gtmId ?? "");
  const [ga4Id, setGa4Id] = useState(settings.ga4Id ?? "");
  const [metaPixelId, setMetaPixelId] = useState(settings.metaPixelId ?? "");
  const [smartlookId, setSmartlookId] = useState(settings.smartlookId ?? "");
  const [customHeadScript, setCustomHeadScript] = useState(settings.customHeadScript ?? "");
  const [customBodyScript, setCustomBodyScript] = useState(settings.customBodyScript ?? "");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    settings.freeShippingThreshold?.toString() ?? ""
  );
  const [standardShippingFee, setStandardShippingFee] = useState(
    settings.standardShippingFee.toString()
  );

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const payload = {
      siteName,
      logoUrl: logoUrl || null,
      heroImageUrl: heroImageUrl || null,
      heroHeading: heroHeading.trim() || null,
      heroSubheading: heroSubheading.trim() || null,
      razorpayKeyId: razorpayKeyId || null,
      razorpayKeySecret: razorpayKeySecret || null,
      contactEmail: contactEmail || null,
      contactPhone: contactPhone || null,
      address: address || null,
      socialFacebook: socialFacebook || null,
      socialInstagram: socialInstagram || null,
      socialTwitter: socialTwitter || null,
      socialYoutube: socialYoutube || null,
      gtmId: gtmId || null,
      ga4Id: ga4Id || null,
      metaPixelId: metaPixelId || null,
      smartlookId: smartlookId || null,
      customHeadScript: customHeadScript || null,
      customBodyScript: customBodyScript || null,
      freeShippingThreshold: freeShippingThreshold ? Number(freeShippingThreshold) : null,
      standardShippingFee: Number(standardShippingFee),
    };

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!res.ok) {
      setError("Could not save settings");
      return;
    }

    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">General</h2>
        <Field label="Site Name" value={siteName} onChange={setSiteName} />
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Logo</label>
          <ImageUploader
            images={logoUrl ? [{ url: logoUrl }] : []}
            onChange={(images) => setLogoUrl(images[images.length - 1]?.url ?? "")}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Homepage hero</h2>
        <p className="text-sm text-muted">
          The hero shows a collage of four photos. The image you upload here
          becomes the first, larger photo; the rest come from your products.
          A square or portrait photo works best.
        </p>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Hero image</label>
          <ImageUploader
            images={heroImageUrl ? [{ url: heroImageUrl }] : []}
            onChange={(images) => setHeroImageUrl(images[images.length - 1]?.url ?? "")}
          />
        </div>
        <Field
          label="Heading"
          value={heroHeading}
          onChange={setHeroHeading}
          placeholder="Artisanal Home Decor, Modern Kitchenware & Trending Clothing"
        />
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Subheading</label>
          <textarea
            rows={2}
            value={heroSubheading}
            onChange={(e) => setHeroSubheading(e.target.value)}
            placeholder="Curated collections to brighten every corner of your life. Handcrafted, stylish, and made for modern living."
            className={inputClass}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">
          Payment Gateway (Razorpay)
        </h2>
        <p className="text-sm text-muted">
          Find these under your{" "}
          <a
            href="https://dashboard.razorpay.com/app/keys"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline"
          >
            Razorpay Dashboard → Settings → API Keys
          </a>
          . Test keys start with <code>rzp_test_</code>, live keys with{" "}
          <code>rzp_live_</code>. Leave both blank to keep using the server's
          default keys.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Razorpay Key ID"
            value={razorpayKeyId}
            onChange={setRazorpayKeyId}
            placeholder="rzp_live_xxxxxxxxxxxx"
          />
          <Field
            label="Razorpay Key Secret"
            value={razorpayKeySecret}
            onChange={setRazorpayKeySecret}
            placeholder="Leave blank to keep current"
            type="password"
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Contact</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Contact Email" value={contactEmail} onChange={setContactEmail} />
          <Field label="Contact Phone" value={contactPhone} onChange={setContactPhone} />
        </div>
        <Field label="Address" value={address} onChange={setAddress} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Social Links</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Facebook" value={socialFacebook} onChange={setSocialFacebook} />
          <Field label="Instagram" value={socialInstagram} onChange={setSocialInstagram} />
          <Field label="Twitter / X" value={socialTwitter} onChange={setSocialTwitter} />
          <Field label="YouTube" value={socialYoutube} onChange={setSocialYoutube} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">
          Analytics &amp; Tracking
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Google Tag Manager ID"
            value={gtmId}
            onChange={setGtmId}
            placeholder="GTM-XXXXXXX"
          />
          <Field
            label="Google Analytics 4 ID"
            value={ga4Id}
            onChange={setGa4Id}
            placeholder="G-XXXXXXXXXX"
          />
          <Field
            label="Meta Pixel ID"
            value={metaPixelId}
            onChange={setMetaPixelId}
          />
          <Field
            label="Smartlook Project ID"
            value={smartlookId}
            onChange={setSmartlookId}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Custom Head Script</label>
          <textarea
            rows={4}
            value={customHeadScript}
            onChange={(e) => setCustomHeadScript(e.target.value)}
            placeholder="<script>...</script>"
            className={`${inputClass} font-mono text-xs`}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Custom Body Script</label>
          <textarea
            rows={4}
            value={customBodyScript}
            onChange={(e) => setCustomBodyScript(e.target.value)}
            placeholder="<script>...</script>"
            className={`${inputClass} font-mono text-xs`}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Shipping</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Free Shipping Threshold (₹)"
            value={freeShippingThreshold}
            onChange={setFreeShippingThreshold}
          />
          <Field
            label="Standard Shipping Fee (₹)"
            value={standardShippingFee}
            onChange={setStandardShippingFee}
          />
        </div>
      </section>

      {error && (
        <p className="rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
      {saved && !error && <p className="text-sm text-success">Settings saved.</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-fit rounded-md bg-accent px-6 py-3 font-semibold text-accent-foreground transition hover:bg-accent-hover disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save Settings"}
      </button>
    </form>
  );
}
