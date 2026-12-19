'use client';

import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { categories } from '@/data/products';
import AutoExpandTextarea from '@/components/admin/responsive/AutoExpandTextarea';

/** Shared Add / Edit product modal with image upload and pricing controls. */
export default function ProductFormModal({
  open,
  mode = 'add',
  form,
  setForm,
  onClose,
  onSubmit,
  saving,
  uploading,
  uploadProgress,
  uploadError,
  onFileUpload,
  onMakePrimaryImage,
  onRemoveImage,
}) {
  const isEdit = mode === 'edit';

  const appendManualImageUrl = (makePrimary = false) => {
    const trimmed = (form.image || '').trim();
    if (!trimmed) return;
    if (!form.images.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        images: makePrimary ? [trimmed, ...prev.images] : [...prev.images, trimmed],
        image: trimmed,
      }));
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong rounded-2xl border border-white/[0.1] w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-serif text-xl font-bold text-white">
                    {isEdit ? 'Edit Product' : 'Add Product'}
                  </h2>
                  {isEdit && (
                    <p className="text-[10px] text-white/30 mt-0.5 tracking-wider">CMS Product</p>
                  )}
                </div>
                <button onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors" aria-label="Close modal">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Product Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                    placeholder="e.g. Premium Kente Stole"
                  />
                </div>

                {isEdit && (
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">URL Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20 font-mono"
                      placeholder="auto-generated-from-name"
                    />
                  </div>
                )}

                <div className="flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, priceType: 'fixed', priceMin: '', priceMax: '' }))}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                      form.priceType === 'fixed'
                        ? 'bg-gold/10 text-gold border border-gold/20'
                        : 'bg-white/[0.04] text-white/40 border border-white/[0.06]'
                    }`}
                  >
                    Fixed Price
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, priceType: 'range', price: '', compareAt: '', discountPercent: '' }))}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                      form.priceType === 'range'
                        ? 'bg-gold/10 text-gold border border-gold/20'
                        : 'bg-white/[0.04] text-white/40 border border-white/[0.06]'
                    }`}
                  >
                    Price Range
                  </button>
                </div>

                {form.priceType === 'fixed' ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Price (GHS)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="any"
                        value={form.price}
                        onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Compare At Price (GHS)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={form.compareAt}
                        onChange={(e) => setForm((f) => ({ ...f, compareAt: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="Original price if on sale"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Min Price (GHS)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="any"
                        value={form.priceMin}
                        onChange={(e) => setForm((f) => ({ ...f, priceMin: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="3200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Max Price (GHS)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="any"
                        value={form.priceMax}
                        onChange={(e) => setForm((f) => ({ ...f, priceMax: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="4500"
                      />
                    </div>
                  </div>
                )}

                {form.priceType === 'fixed' && (
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                      Discount % <span className="normal-case text-white/20">(0 = no discount)</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="99"
                        step="any"
                        value={form.discountPercent}
                        onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="e.g. 15"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 text-sm">%</span>
                    </div>
                    {Number(form.discountPercent) > 0 && form.price && (
                      <p className="text-[10px] text-gold/70 mt-1">
                        Sale price: GHS {Math.round(Number(form.price) * (1 - Number(form.discountPercent) / 100)).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {!isEdit && (
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Slug</label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="Auto-generated"
                      />
                    </div>
                  )}
                  <div className={isEdit ? 'col-span-1' : ''}>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                    >
                      {categories.filter((c) => c.id !== 'all').map((cat) => (
                        <option key={cat.id} value={cat.id} className="bg-onyx">{cat.label}</option>
                      ))}
                    </select>
                  </div>
                  {isEdit && (
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Weave Pattern</label>
                      <input
                        type="text"
                        value={form.weavePattern}
                        onChange={(e) => setForm((f) => ({ ...f, weavePattern: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="e.g. Adwinasa"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {!isEdit && (
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Weave Pattern</label>
                      <input
                        type="text"
                        value={form.weavePattern}
                        onChange={(e) => setForm((f) => ({ ...f, weavePattern: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="e.g. Adwinasa"
                      />
                    </div>
                  )}
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Origin</label>
                    <input
                      type="text"
                      value={form.origin}
                      onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                      placeholder="e.g. Bonwire, Ashanti Region"
                    />
                  </div>
                  {isEdit && (
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Estimated Delivery</label>
                      <p className="text-xs text-white/50 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5">14–21 business days</p>
                    </div>
                  )}
                </div>

                {!isEdit && (
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Estimated Delivery</label>
                    <p className="text-xs text-white/50 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5">14–21 business days</p>
                  </div>
                )}

                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Product Images</label>
                  <div className="border border-dashed border-white/10 hover:border-gold/40 transition-colors rounded-xl p-6 text-center cursor-pointer relative bg-white/[0.02]">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => onFileUpload(e, isEdit)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      disabled={uploading}
                    />
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <svg className="w-6 h-6 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-xs text-white/60">Drag &amp; drop or click to upload pictures</p>
                      <p className="text-[9px] text-white/20">Supports PNG, JPG, WEBP (Max 10MB)</p>
                    </div>
                  </div>

                  {uploading && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-[10px] text-white/45">
                        <span>Uploading images...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-gold transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}

                  {uploadError && (
                    <div className="mt-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                      {uploadError}
                    </div>
                  )}

                  {form.images && form.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {form.images.map((url, index) => (
                        <div key={url} className="aspect-square relative rounded-lg overflow-hidden border border-white/10 group bg-onyx">
                          <Image src={url} alt={`Preview ${index}`} fill className="object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                            {index !== 0 && (
                              <button
                                type="button"
                                onClick={() => onMakePrimaryImage(index, isEdit)}
                                className="p-1 rounded bg-gold text-onyx hover:scale-110 transition-transform"
                                title="Make primary image"
                              >
                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onRemoveImage(index, isEdit)}
                              className="p-1 rounded bg-red-500 text-white hover:scale-110 transition-transform"
                              title="Remove image"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                          {index === 0 && (
                            <div className="absolute top-1 left-1 bg-gold text-[7px] text-onyx px-1 font-bold rounded uppercase">
                              Main
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-3">
                    <label className="text-[9px] tracking-wider uppercase text-white/30 block mb-1">Or add image by URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={form.image}
                        onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                        onBlur={() => appendManualImageUrl(false)}
                        className="flex-1 bg-white/[0.04] border border-white/[0.08] text-white/80 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="e.g. /products/kente.png or external link"
                      />
                      <button
                        type="button"
                        onClick={() => appendManualImageUrl(false)}
                        className="px-3 py-2 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white/70 hover:text-white rounded-lg text-xs transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                <AutoExpandTextarea
                  label="Description"
                  id={isEdit ? 'edit-description' : 'add-description'}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Product description..."
                  minHeight={80}
                  maxHeight={200}
                />

                <AutoExpandTextarea
                  label="Product Details"
                  id={isEdit ? 'edit-details' : 'add-details'}
                  value={form.details}
                  onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                  placeholder={'100% hand-spun silk\nCertificate of authenticity\nPresentation box included'}
                  minHeight={80}
                  maxHeight={250}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                      Quantity <span className="normal-case text-white/20">(optional)</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.quantity}
                      onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                      placeholder="e.g. 50"
                    />
                  </div>
                  <div className="flex items-end gap-4 pb-2.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.inStock}
                        onChange={(e) => setForm((f) => ({ ...f, inStock: e.target.checked }))}
                        className="w-4 h-4 rounded border-white/20 bg-white/[0.04] text-gold focus:ring-gold/40"
                      />
                      <span className="text-xs text-white/60">In Stock</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                        className="w-4 h-4 rounded border-white/20 bg-white/[0.04] text-gold focus:ring-gold/40"
                      />
                      <span className="text-xs text-white/60">Featured</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving === mode}
                    className="flex-1 btn-gold px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50"
                  >
                    {saving === mode ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
