'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { loadSiteConfig, saveSiteConfig, DEFAULTS } from '@/lib/siteConfig';

const TABS = [
  { id: 'hero', label: 'Hero' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'bespoke', label: 'Bespoke' },
  { id: 'nav', label: 'Navigation' },
  { id: 'general', label: 'General' },
  { id: 'homepage', label: 'Homepage' },
  { id: 'checkout', label: 'Checkout' },
  { id: 'footer', label: 'Footer' },
];

function Field({ label, value, onChange, type = 'text', rows, placeholder, suffix }) {
  return (
    <div>
      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">{label}</label>
      <div className="relative">
        {rows ? (
          <textarea value={value} onChange={onChange} rows={rows} placeholder={placeholder}
            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 resize-none placeholder:text-white/20"
          />
        ) : (
          <input type={type} value={value} onChange={onChange} placeholder={placeholder}
            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
          />
        )}
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 text-xs">{suffix}</span>}
      </div>
    </div>
  );
}

function ArrayEditor({ items, onChange, fields, itemLabel }) {
  const update = (i, key, val) => {
    const next = items.map((item, idx) => idx === i ? { ...item, [key]: val } : item);
    onChange(next);
  };
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const add = () => {
    const blank = {};
    fields.forEach(f => blank[f.key] = f.default || '');
    onChange([...items, blank]);
  };

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2 items-start bg-white/[0.03] rounded-xl p-3 border border-white/[0.06]">
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {fields.map(f => (
              <div key={f.key}>
                <label className="text-[8px] tracking-wider uppercase text-white/30 mb-0.5 block">{f.label}</label>
                <input type={f.type || 'text'} value={item[f.key] ?? ''}
                  onChange={e => update(i, f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}
                  className="w-full bg-white/[0.06] border border-white/[0.08] text-white/70 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-gold/40"
                />
              </div>
            ))}
          </div>
          <button onClick={() => remove(i)} className="mt-4 p-1 rounded-lg text-white/20 hover:text-red-400 transition-colors" aria-label={`Remove ${itemLabel} item`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
      <button onClick={add} className="text-[10px] tracking-wider uppercase text-gold/60 hover:text-gold transition-colors">
        + Add {itemLabel}
      </button>
    </div>
  );
}

function PairEditor({ items, onChange, keyLabel, valueLabel, keyPlaceholder, valuePlaceholder }) {
  const update = (i, key, val) => {
    const next = items.map((item, idx) => idx === i ? { ...item, [key]: val } : item);
    onChange(next);
  };
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const add = () => onChange([...items, { key: '', value: '' }]);

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input type="text" value={item.key} onChange={e => update(i, 'key', e.target.value)} placeholder={keyPlaceholder}
            className="flex-1 bg-white/[0.04] border border-white/[0.08] text-white/70 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-gold/40"
          />
          <input type="number" value={item.value} onChange={e => update(i, 'value', e.target.value)} placeholder={valuePlaceholder}
            className="w-24 bg-white/[0.04] border border-white/[0.08] text-white/70 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-gold/40"
          />
          <button onClick={() => remove(i)} className="p-1 rounded-lg text-white/20 hover:text-red-400 transition-colors" aria-label="Remove rate">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
      <button onClick={add} className="text-[10px] tracking-wider uppercase text-gold/60 hover:text-gold">+ Add Rate</button>
    </div>
  );
}

export default function AdminContentPage() {
  const { isSuperAdmin } = useAuth();
  const { addNotification } = useNotifications();
  const [tab, setTab] = useState('hero');
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const data = await loadSiteConfig();
      if (!cancelled) setConfig(data);
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const save = async () => {
    setSaving(true);
    const result = await saveSiteConfig(config);
    if (result.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      addNotification({ title: 'Content Saved', message: 'Site content has been updated.', type: 'info' });
    } else {
      addNotification({ title: 'Save Failed', message: result.error || 'Unknown error', type: 'info' });
    }
    setSaving(false);
  };

  const update = (path, value) => {
    setConfig(prev => {
      const next = { ...prev };
      const keys = path.split('.');
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cur[keys[i]] = { ...cur[keys[i]] };
        cur = cur[keys[i]];
      }
      cur[keys[keys.length - 1]] = value;
      return next;
    });
  };

  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-red-400/60 mb-3 block">Restricted Area</span>
          <h1 className="font-serif text-2xl font-bold text-white mb-3">Super Admin Required</h1>
          <p className="text-white/40 text-sm mb-6 font-light leading-relaxed">
            The Site Content editor is only accessible to <span className="text-red-400 font-medium">Super Admins</span>.
          </p>
          <Link href="/admin" className="btn-gold inline-flex px-6 py-3 rounded-xl text-xs tracking-[0.2em]">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (loading || !config) {
    return (
      <div className="p-6 lg:p-10">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-white/30">Loading content...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">CMS</span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Site Content</h1>
          </div>
          <button onClick={save} disabled={saving}
            className="btn-gold px-5 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50"
          >
            {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-none">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`shrink-0 px-4 py-2.5 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                tab === t.id
                  ? 'bg-gold/10 text-gold border border-gold/20'
                  : 'bg-white/[0.04] text-white/40 hover:text-white/70 border border-white/[0.06]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="glass rounded-2xl border border-white/[0.06] p-5 sm:p-6">
          {/* HERO */}
          {tab === 'hero' && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white mb-4">Hero Section</h2>
              <Field label="Headline" value={config.hero.headline} onChange={e => update('hero.headline', e.target.value)} />
              <Field label="Subtitle" value={config.hero.subtitle} onChange={e => update('hero.subtitle', e.target.value)} rows={2} />
              <Field label="CTA Button" value={config.hero.cta} onChange={e => update('hero.cta', e.target.value)} />
            </div>
          )}

          {/* ABOUT */}
          {tab === 'about' && (
            <div className="space-y-6">
              <h2 className="font-serif text-lg font-bold text-white mb-4">About Page</h2>
              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Hero Section</h3>
                <Field label="Label" value={config.about.heroLabel} onChange={e => update('about.heroLabel', e.target.value)} />
                <Field label="Heading" value={config.about.heroHeading} onChange={e => update('about.heroHeading', e.target.value)} />
                <Field label="Tagline" value={config.about.heroTagline} onChange={e => update('about.heroTagline', e.target.value)} rows={2} />
              </div>
              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Mission</h3>
                <Field label="Mission Label" value={config.about.missionLabel} onChange={e => update('about.missionLabel', e.target.value)} />
                <Field label="Mission Statement" value={config.about.mission} onChange={e => update('about.mission', e.target.value)} rows={2} />
                <Field label="Description" value={config.about.description} onChange={e => update('about.description', e.target.value)} rows={5} />
              </div>
              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Quote</h3>
                <Field label="Quote Text" value={config.about.quote} onChange={e => update('about.quote', e.target.value)} rows={2} />
                <Field label="Attribution" value={config.about.quoteAttribution} onChange={e => update('about.quoteAttribution', e.target.value)} />
              </div>
              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Values Section</h3>
                <Field label="Section Label" value={config.about.valuesLabel} onChange={e => update('about.valuesLabel', e.target.value)} />
                <Field label="Heading" value={config.about.valuesHeading} onChange={e => update('about.valuesHeading', e.target.value)} />
                <p className="text-[11px] text-white/30 font-light mb-2">Values (title, desc, icon) — edit with caution</p>
                <ArrayEditor
                  items={config.about.values || []}
                  onChange={v => update('about.values', v)}
                  fields={[
                    { key: 'title', label: 'Title', default: '' },
                    { key: 'desc', label: 'Description', default: '' },
                    { key: 'icon', label: 'SVG Path', default: '' },
                  ]}
                  itemLabel="Value"
                />
              </div>
              <div>
                <h3 className="text-sm font-medium text-white/70 mb-3">CTA Section</h3>
                <Field label="CTA Label" value={config.about.ctaLabel} onChange={e => update('about.ctaLabel', e.target.value)} />
                <Field label="CTA Tagline" value={config.about.ctaTagline} onChange={e => update('about.ctaTagline', e.target.value)} rows={2} />
                <Field label="Primary Button" value={config.about.ctaPrimary} onChange={e => update('about.ctaPrimary', e.target.value)} />
                <Field label="Secondary Button" value={config.about.ctaSecondary} onChange={e => update('about.ctaSecondary', e.target.value)} />
              </div>
            </div>
          )}

          {/* CONTACT */}
          {tab === 'contact' && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white mb-4">Contact Information</h2>
              <Field label="Phone" value={config.contact.phone} onChange={e => update('contact.phone', e.target.value)} />
              <Field label="WhatsApp Link" value={config.contact.whatsapp} onChange={e => update('contact.whatsapp', e.target.value)} />
              <Field label="Facebook URL" value={config.contact.facebook || ''} onChange={e => update('contact.facebook', e.target.value)} />
              <Field label="TikTok URL" value={config.contact.tiktok || ''} onChange={e => update('contact.tiktok', e.target.value)} />
              <Field label="Email" value={config.contact.email} onChange={e => update('contact.email', e.target.value)} type="email" />
              <Field label="Address" value={config.contact.address} onChange={e => update('contact.address', e.target.value)} rows={2} />
            </div>
          )}

          {/* SHIPPING */}
          {tab === 'shipping' && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white mb-4">Shipping Rates (GHS)</h2>
              <p className="text-[11px] text-white/30 font-light mb-2">Set shipping cost per country. Zero means free shipping.</p>
              <PairEditor
                items={Object.entries(config.shippingRates).map(([key, value]) => ({ key, value: String(value) }))}
                onChange={(items) => {
                  const obj = {};
                  items.forEach(i => { if (i.key.trim()) obj[i.key.trim()] = Number(i.value) || 0; });
                  update('shippingRates', obj);
                }}
                keyLabel="Country"
                valueLabel="Cost (GHS)"
                keyPlaceholder="Country name"
                valuePlaceholder="0"
              />
            </div>
          )}

          {/* BESPOKE */}
          {tab === 'bespoke' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-lg font-bold text-white mb-4">Pattern Styles</h2>
                <ArrayEditor
                  items={config.bespoke.patterns}
                  onChange={v => update('bespoke.patterns', v)}
                  fields={[
                    { key: 'id', label: 'ID', default: '' },
                    { key: 'label', label: 'Label', default: '' },
                    { key: 'subLabel', label: 'Sub Label', default: '' },
                    { key: 'multiplier', label: 'Multiplier', type: 'number', default: 1 },
                  ]}
                  itemLabel="Pattern"
                />
              </div>
              <div className="border-t border-white/[0.06] pt-6">
                <h2 className="font-serif text-lg font-bold text-white mb-4">Materials</h2>
                <ArrayEditor
                  items={config.bespoke.materials}
                  onChange={v => update('bespoke.materials', v)}
                  fields={[
                    { key: 'id', label: 'ID', default: '' },
                    { key: 'label', label: 'Label', default: '' },
                    { key: 'subLabel', label: 'Sub Label', default: '' },
                    { key: 'pricePerYard', label: 'Price/Yard', type: 'number', default: 0 },
                  ]}
                  itemLabel="Material"
                />
              </div>
              <div className="border-t border-white/[0.06] pt-6">
                <h2 className="font-serif text-lg font-bold text-white mb-4">Occasions</h2>
                <p className="text-[11px] text-white/30 font-light mb-2">One per line</p>
                <textarea
                  value={config.bespoke.occasions.join('\n')}
                  onChange={e => update('bespoke.occasions', e.target.value.split('\n').map(s => s.trim()).filter(Boolean))}
                  rows={5}
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 resize-none"
                />
              </div>
            </div>
          )}

          {/* NAV */}
          {tab === 'nav' && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white mb-4">Navigation Links</h2>
              <ArrayEditor
                items={config.navLinks}
                onChange={v => update('navLinks', v)}
                fields={[
                  { key: 'label', label: 'Label', default: '' },
                  { key: 'href', label: 'URL', default: '/' },
                ]}
                itemLabel="Link"
              />
            </div>
          )}

          {/* GENERAL */}
          {tab === 'general' && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white mb-4">General Settings</h2>
              <Field label="Site Name" value={config.siteName} onChange={e => update('siteName', e.target.value)} />
              <Field label="Tagline" value={config.tagline} onChange={e => update('tagline', e.target.value)} />
              <Field label="Founded Year" value={String(config.foundedYear)} onChange={e => update('foundedYear', Number(e.target.value))} type="number" />
              <div className="border-t border-white/[0.06] pt-4">
                <h3 className="text-sm font-medium text-white/70 mb-3">Social Proof</h3>
                <Field label="Rating" value={config.socialProof.rating} onChange={e => update('socialProof.rating', e.target.value)} />
                <Field label="Collectors Count" value={config.socialProof.collectors} onChange={e => update('socialProof.collectors', e.target.value)} />
              </div>
            </div>
          )}

          {/* HOMEPAGE SECTIONS */}
          {tab === 'homepage' && (
            <div className="space-y-6">
              <h2 className="font-serif text-lg font-bold text-white mb-4">Homepage Sections</h2>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Featured Collection</h3>
                <Field label="Label" value={config.homepage.featuredCollection.label} onChange={e => update('homepage.featuredCollection.label', e.target.value)} />
                <Field label="Heading" value={config.homepage.featuredCollection.heading} onChange={e => update('homepage.featuredCollection.heading', e.target.value)} />
                <Field label="Tagline" value={config.homepage.featuredCollection.tagline} onChange={e => update('homepage.featuredCollection.tagline', e.target.value)} rows={2} />
                <Field label="CTA Button" value={config.homepage.featuredCollection.cta} onChange={e => update('homepage.featuredCollection.cta', e.target.value)} />
              </div>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Testimonials</h3>
                <Field label="Label" value={config.homepage.testimonials.label} onChange={e => update('homepage.testimonials.label', e.target.value)} />
                <Field label="Heading" value={config.homepage.testimonials.heading} onChange={e => update('homepage.testimonials.heading', e.target.value)} />
                <Field label="Tagline" value={config.homepage.testimonials.tagline} onChange={e => update('homepage.testimonials.tagline', e.target.value)} rows={2} />
              </div>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Heritage Story</h3>
                <Field label="Section Label" value={config.homepage.heritageStory.label} onChange={e => update('homepage.heritageStory.label', e.target.value)} />
                <Field label="Heading" value={config.homepage.heritageStory.heading} onChange={e => update('homepage.heritageStory.heading', e.target.value)} />
                <Field label="Tagline" value={config.homepage.heritageStory.tagline} onChange={e => update('homepage.heritageStory.tagline', e.target.value)} rows={3} />
                <Field label="Loom Heading" value={config.homepage.heritageStory.loomHeading} onChange={e => update('homepage.heritageStory.loomHeading', e.target.value)} />
                <Field label="Location" value={config.homepage.heritageStory.location} onChange={e => update('homepage.heritageStory.location', e.target.value)} />
              </div>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Artisan Section</h3>
                <Field label="Label" value={config.homepage.heritageStory.artisanSection.label} onChange={e => update('homepage.heritageStory.artisanSection.label', e.target.value)} />
                <Field label="Heading" value={config.homepage.heritageStory.artisanSection.heading} onChange={e => update('homepage.heritageStory.artisanSection.heading', e.target.value)} />
                <Field label="Tagline" value={config.homepage.heritageStory.artisanSection.tagline} onChange={e => update('homepage.heritageStory.artisanSection.tagline', e.target.value)} rows={2} />
                <div className="mt-4 pt-4 border-t border-white/[0.06]">
                  <h4 className="text-xs font-medium text-white/60 mb-3">Weaver Profiles</h4>
                  <ArrayEditor
                    items={config.homepage.heritageStory.weavers || config._weavers || []}
                    onChange={v => {
                      update('homepage.heritageStory.weavers', v);
                      update('_weavers', v);
                    }}
                    fields={[
                      { key: 'name', label: 'Name', default: '' },
                      { key: 'region', label: 'Region', default: '' },
                      { key: 'years', label: 'Years', type: 'number', default: 0 },
                      { key: 'specialty', label: 'Specialty', default: '' },
                      { key: 'initials', label: 'Initials', default: '' },
                      { key: 'accent', label: 'Accent Color', default: '#D4AF37' },
                    ]}
                    itemLabel="Weaver"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-white/70 mb-3">Map Section</h3>
                <Field label="Badge" value={config.homepage.mapSection.badge} onChange={e => update('homepage.mapSection.badge', e.target.value)} />
                <Field label="Heading" value={config.homepage.mapSection.heading} onChange={e => update('homepage.mapSection.heading', e.target.value)} />
                <Field label="Tagline" value={config.homepage.mapSection.tagline} onChange={e => update('homepage.mapSection.tagline', e.target.value)} rows={2} />
              </div>
            </div>
          )}

          {/* CHECKOUT */}
          {tab === 'checkout' && (
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white mb-4">Checkout Settings</h2>
              <Field label="Order Number Prefix" value={config.checkout.orderPrefix} onChange={e => update('checkout.orderPrefix', e.target.value)} />
              <Field label="Delivery Note" value={config.checkout.deliveryNote} onChange={e => update('checkout.deliveryNote', e.target.value)} rows={4} />
              <div>
                <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Order Status Steps</label>
                <p className="text-[11px] text-white/30 font-light mb-2">One per line</p>
                <textarea
                  value={config.checkout.steps.join('\n')}
                  onChange={e => update('checkout.steps', e.target.value.split('\n').map(s => s.trim()).filter(Boolean))}
                  rows={5}
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 resize-none"
                />
              </div>
            </div>
          )}

          {/* FOOTER */}
          {tab === 'footer' && (
            <div className="space-y-6">
              <h2 className="font-serif text-lg font-bold text-white mb-4">Footer Settings</h2>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Newsletter Section</h3>
                <Field label="Label" value={config.footer.newsletter.label} onChange={e => update('footer.newsletter.label', e.target.value)} />
                <Field label="Heading" value={config.footer.newsletter.heading} onChange={e => update('footer.newsletter.heading', e.target.value)} />
                <Field label="Tagline" value={config.footer.newsletter.tagline} onChange={e => update('footer.newsletter.tagline', e.target.value)} rows={2} />
                <Field label="Success Message" value={config.footer.newsletter.successMessage} onChange={e => update('footer.newsletter.successMessage', e.target.value)} rows={2} />
              </div>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Brand Tagline</h3>
                <Field label="Brand Tagline (below logo)" value={config.footer.brandTagline} onChange={e => update('footer.brandTagline', e.target.value)} rows={2} />
                <Field label="Bottom Tagline (copyright area)" value={config.footer.bottomTagline} onChange={e => update('footer.bottomTagline', e.target.value)} />
              </div>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Collections Links</h3>
                <ArrayEditor
                  items={config.footer.links.collections || []}
                  onChange={v => update('footer.links.collections', v)}
                  fields={[
                    { key: 'label', label: 'Label', default: '' },
                    { key: 'href', label: 'URL', default: '/' },
                  ]}
                  itemLabel="Link"
                />
              </div>

              <div className="border-b border-white/[0.06] pb-6">
                <h3 className="text-sm font-medium text-white/70 mb-3">Company Links</h3>
                <ArrayEditor
                  items={config.footer.links.company || []}
                  onChange={v => update('footer.links.company', v)}
                  fields={[
                    { key: 'label', label: 'Label', default: '' },
                    { key: 'href', label: 'URL', default: '/' },
                  ]}
                  itemLabel="Link"
                />
              </div>

              <div>
                <h3 className="text-sm font-medium text-white/70 mb-3">Support Links</h3>
                <ArrayEditor
                  items={config.footer.links.support || []}
                  onChange={v => update('footer.links.support', v)}
                  fields={[
                    { key: 'label', label: 'Label', default: '' },
                    { key: 'href', label: 'URL', default: '/' },
                  ]}
                  itemLabel="Link"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
