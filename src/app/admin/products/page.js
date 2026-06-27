'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { doc, setDoc, collection, getDocs, deleteDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { getFirebaseDb, getFirebaseStorage } from '@/lib/firebaseClient';
import { invalidateCatalogCache } from '@/lib/catalogClient';
import { products as hardcodedProducts, categories } from '@/data/products';
import { productToOverridePayload, buildProductCatalog } from '@/lib/mergeProducts';
import { formatCurrency } from '@/lib/currency';
import EmptyState from '@/components/EmptyState';
import AutoExpandTextarea from '@/components/admin/responsive/AutoExpandTextarea';

const productImages = {
  'bonwire-kente': '/kente_royal.png',
  'northern-kente': '/kente_traditional.png',
  'men-smock': '/kente_ceremonial.png',
  'women-smock': '/kente_bridal.png',
  'kids-smock': '/kente_contemporary.png',
};

function getImageSrc(product) {
  if (product.images && product.images.length > 0) return product.images[0];
  if (product.image) return product.image;
  return productImages[product.category] || null;
}

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [cmsProducts, setCmsProducts] = useState([]);
  const [overrides, setOverrides] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    price: '',
    priceType: 'fixed',
    priceMin: '',
    priceMax: '',
    compareAt: '',
    discountPercent: '',
    category: 'bonwire-kente',
    weavePattern: '',
    origin: '',
    estimatedDelivery: '14–21 business days',
    description: '',
    inStock: true,
    featured: false,
    quantity: '',
    image: '',
    images: [],
    details: '',
  });
  const [editForm, setEditForm] = useState({
    name: '',
    slug: '',
    price: '',
    priceType: 'fixed',
    priceMin: '',
    priceMax: '',
    compareAt: '',
    discountPercent: '',
    category: 'bonwire-kente',
    weavePattern: '',
    origin: '',
    estimatedDelivery: '14–21 business days',
    description: '',
    inStock: true,
    featured: false,
    quantity: '',
    image: '',
    images: [],
    details: '',
  });

  const openEditModal = (product) => {
    setEditingProduct(product);
    const isRange = (product.priceType || 'fixed') === 'range';
    const toStr = (val) => val != null && val !== 0 ? String(val) : '';
    setEditForm({
      name: product.name || '',
      slug: product.slug || '',
      price: toStr(product.price),
      priceType: product.priceType || 'fixed',
      priceMin: isRange ? toStr(product.priceMin) : '',
      priceMax: isRange ? toStr(product.priceMax) : '',
      compareAt: isRange ? '' : toStr(product.compareAt),
      discountPercent: isRange ? '' : toStr(product.discountPercent),
      category: product.category || 'bonwire-kente',
      weavePattern: product.weavePattern || '',
      origin: product.origin || '',
      estimatedDelivery: product.estimatedDelivery || '14–21 business days',
      description: product.description || '',
      inStock: product.inStock ?? true,
      featured: product.featured ?? false,
      quantity: toStr(product.quantity),
      image: product.image || '',
      images: product.images || (product.image ? [product.image] : []),
      details: product.details ? product.details.join('\n') : '',
    });
    setShowEditForm(true);
  };


  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setLoadError(null);
      try {
        console.log('[AdminProducts] Starting loadData...');
        const db = getFirebaseDb();
        console.log('[AdminProducts] Got db instance');
        const [cmsSnap, overrideSnap] = await Promise.all([
          getDocs(collection(db, 'cms_products')),
          getDocs(collection(db, 'product_overrides')),
        ]);
        console.log('[AdminProducts] Got snapshots, cms:', cmsSnap.size, 'overrides:', overrideSnap.size);
        const cmsItems = cmsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        const overrideMap = {};
        overrideSnap.docs.forEach(d => { overrideMap[d.id] = d.data(); });

        if (cmsItems.length === 0 && Object.keys(overrideMap).length === 0) {
          console.log('[AdminProducts] No data, seeding...');
          for (const product of hardcodedProducts) {
            const id = String(product.id);
            const payload = productToOverridePayload(product);
            await setDoc(doc(db, 'product_overrides', id), payload);
            overrideMap[id] = payload;
          }
        }

        setCmsProducts(cmsItems.filter(p => !p._deleted));
        setOverrides(overrideMap);
        console.log('[AdminProducts] State updated, loading false');
      } catch (e) {
        console.error('[AdminProducts] Error loading products data:', e);
        setLoadError(e.message || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const allProducts = useMemo(() => {
    return buildProductCatalog({ overrides, cmsProducts });
  }, [cmsProducts, overrides]);

  const resetCatalog = async () => {
    if (!confirm('Reset all catalog products to default names and prices? This cannot be undone.')) return;
    try {
      const db = getFirebaseDb();
      for (const product of hardcodedProducts) {
        const id = String(product.id);
        await setDoc(doc(db, 'product_overrides', id), productToOverridePayload(product));
      }
      const snap = await getDocs(collection(db, 'product_overrides'));
      const overrideMap = {};
      snap.docs.forEach((d) => { overrideMap[d.id] = d.data(); });
      setOverrides(overrideMap);
    } catch (e) {
      console.error('Error resetting catalog:', e);
    }
  };

  const filtered = useMemo(() => {
    let result = [...allProducts];
    if (categoryFilter !== 'all') result = result.filter(p => p.category === categoryFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [allProducts, categoryFilter, search]);

  const toggleField = async (product, field) => {
    const id = String(product.id);
    const db = getFirebaseDb();
    const ref = doc(db, 'product_overrides', id);
    const current = overrides[id] || {};
    const newVal = !(current[field] ?? product[field]);
    await setDoc(ref, { ...current, [field]: newVal }, { merge: true });
    setOverrides(prev => ({ ...prev, [id]: { ...prev[id], [field]: newVal } }));
  };

  const handleFileUpload = async (e, isEdit = false) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploadError(null);
    setUploading(true);
    setUploadProgress(0);

    try {
      const storage = getFirebaseStorage();
      const uploadedUrls = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        await new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              const overallProgress = Math.round(((i + progress / 100) / files.length) * 100);
              setUploadProgress(overallProgress);
            },
            (error) => {
              console.error('Upload error:', error);
              reject(error);
            },
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              uploadedUrls.push(downloadURL);
              resolve();
            }
          );
        });
      }

      if (isEdit) {
        setEditForm((prev) => {
          const nextImages = [...(prev.images || []), ...uploadedUrls];
          return {
            ...prev,
            images: nextImages,
            image: nextImages[0] || '',
          };
        });
      } else {
        setForm((prev) => {
          const nextImages = [...(prev.images || []), ...uploadedUrls];
          return {
            ...prev,
            images: nextImages,
            image: nextImages[0] || '',
          };
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error?.code === 'storage/unauthorized'
        ? 'Upload failed — permission denied. Make sure Firebase Storage rules are deployed.'
        : error?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const removeImage = (index, isEdit = false) => {
    if (isEdit) {
      setEditForm((prev) => {
        const nextImages = prev.images.filter((_, idx) => idx !== index);
        return {
          ...prev,
          images: nextImages,
          image: nextImages[0] || '',
        };
      });
    } else {
      setForm((prev) => {
        const nextImages = prev.images.filter((_, idx) => idx !== index);
        return {
          ...prev,
          images: nextImages,
          image: nextImages[0] || '',
        };
      });
    }
  };

  const makePrimaryImage = (index, isEdit = false) => {
    if (isEdit) {
      setEditForm((prev) => {
        const nextImages = [...prev.images];
        const [moved] = nextImages.splice(index, 1);
        nextImages.unshift(moved);
        return {
          ...prev,
          images: nextImages,
          image: nextImages[0] || '',
        };
      });
    } else {
      setForm((prev) => {
        const nextImages = [...prev.images];
        const [moved] = nextImages.splice(index, 1);
        nextImages.unshift(moved);
        return {
          ...prev,
          images: nextImages,
          image: nextImages[0] || '',
        };
      });
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setSaving('add');
    try {
      const db = getFirebaseDb();
      const ref = doc(collection(db, 'cms_products'));
      const detailsArray = form.details
        ? form.details.split('\n').map(d => d.trim()).filter(Boolean)
        : [];

      const toNum = (val) => {
        if (val == null || val === '') return null;
        const n = Number(val);
        return isNaN(n) ? null : n;
      };

      await setDoc(ref, {
        name: form.name,
        slug: (form.slug || form.name.toLowerCase().replace(/\s+/g, '-')).replace(/'/g, ''),
        priceType: form.priceType || 'fixed',
        price: form.priceType === 'range' ? toNum(form.priceMin) : toNum(form.price),
        priceMin: form.priceType === 'range' ? toNum(form.priceMin) : null,
        priceMax: form.priceType === 'range' ? toNum(form.priceMax) : null,
        compareAt: form.priceType === 'range' ? null : toNum(form.compareAt),
        discountPercent: form.priceType === 'range' ? 0 : toNum(form.discountPercent),
        category: form.category,
        weavePattern: form.weavePattern || null,
        origin: form.origin || null,
        estimatedDelivery: '14–21 business days',
        description: form.description,
        inStock: form.inStock,
        featured: form.featured,
        quantity: toNum(form.quantity),
        image: form.image || null,
        images: form.images || [],
        details: detailsArray,
        createdAt: new Date().toISOString(),
      });
      setForm({
        name: '',
        slug: '',
        price: '',
        priceType: 'fixed',
        priceMin: '',
        priceMax: '',
        compareAt: '',
        discountPercent: '',
        category: 'bonwire-kente',
        weavePattern: '',
        origin: '',
        estimatedDelivery: '14–21 business days',
        description: '',
        inStock: true,
        featured: false,
        quantity: '',
        image: '',
        images: [],
        details: '',
      });
      setShowAddForm(false);
      invalidateCatalogCache();
      const snap = await getDocs(collection(db, 'cms_products'));
      setCmsProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error('Error adding product:', e);
    }
    setSaving(null);
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    setSaving('edit');
    try {
      const db = getFirebaseDb();
      const detailsArray = editForm.details
        ? editForm.details.split('\n').map(d => d.trim()).filter(Boolean)
        : [];

      const toNum = (val) => {
        if (val == null || val === '') return null;
        const n = Number(val);
        return isNaN(n) ? null : n;
      };

      const updatedFields = {
        name: editForm.name,
        slug: (editForm.slug || editForm.name.toLowerCase().replace(/\s+/g, '-')).replace(/'/g, ''),
        priceType: editForm.priceType || 'fixed',
        price: editForm.priceType === 'range' ? toNum(editForm.priceMin) : toNum(editForm.price),
        priceMin: editForm.priceType === 'range' ? toNum(editForm.priceMin) : null,
        priceMax: editForm.priceType === 'range' ? toNum(editForm.priceMax) : null,
        compareAt: editForm.priceType === 'range' ? null : toNum(editForm.compareAt),
        discountPercent: editForm.priceType === 'range' ? 0 : toNum(editForm.discountPercent),
        category: editForm.category,
        weavePattern: editForm.weavePattern || null,
        origin: editForm.origin || null,
        estimatedDelivery: '14–21 business days',
        description: editForm.description,
        inStock: editForm.inStock,
        featured: editForm.featured,
        quantity: toNum(editForm.quantity),
        image: editForm.image || null,
        images: editForm.images || [],
        details: detailsArray,
      };

      if (editingProduct._cms) {
        const id = String(editingProduct.id).replace('cms_', '');
        const ref = doc(db, 'cms_products', id);
        await setDoc(ref, updatedFields, { merge: true });
        // Reload CMS products from Firestore to ensure consistency
        const cmsSnap = await getDocs(collection(db, 'cms_products'));
        setCmsProducts(cmsSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => !p._deleted));
      } else {
        const id = String(editingProduct.id);
        const ref = doc(db, 'product_overrides', id);
        await setDoc(ref, updatedFields, { merge: true });
        // Reload overrides from Firestore to ensure consistency
        const overrideSnap = await getDocs(collection(db, 'product_overrides'));
        const overrideMap = {};
        overrideSnap.docs.forEach(d => { overrideMap[d.id] = d.data(); });
        setOverrides(overrideMap);
      }
      invalidateCatalogCache();
      setShowEditForm(false);
      setEditingProduct(null);
    } catch (e) {
      console.error('Error saving edits:', e);
    }
    setSaving(null);
  };

  const deleteProduct = async (product) => {
    if (!confirm(`Delete "${product.name}"?`)) return;
    try {
      const db = getFirebaseDb();
      if (product._cms) {
        const id = String(product.id).replace('cms_', '');
        await updateDoc(doc(db, 'cms_products', id), { _deleted: true, _deletedAt: new Date().toISOString() });
        setCmsProducts(prev => prev.filter(p => p.id !== id));
      } else {
        const id = String(product.id);
        await setDoc(doc(db, 'product_overrides', id), { _deleted: true }, { merge: true });
        setOverrides(prev => ({ ...prev, [id]: { ...(prev[id] || {}), _deleted: true } }));
      }
      invalidateCatalogCache();
    } catch (e) {
      console.error('Error deleting product:', e);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-8 lg:py-10 overflow-x-hidden">
      <div className="max-w-7xl mx-auto w-full">

        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-3 mb-5 sm:mb-8">
          <div className="space-y-1">
            <span className="text-[10px] tracking-[0.35em] uppercase text-gold/55 block">Inventory</span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">Products</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={resetCatalog}
              className="text-[8px] tracking-widest uppercase text-white/15 hover:text-white/35 transition-all px-2 py-2"
              title="Reset to defaults"
            >
              Reset
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-gold px-4 py-2.5 rounded-xl text-[10px] tracking-widest uppercase whitespace-nowrap min-h-[44px]"
            >
              + Add
            </button>
          </div>
        </div>

        {/* ── Search ── */}
        <div className="mb-3 sm:mb-4">
          <div className="relative w-full">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/[0.05] border border-white/[0.08] text-white/80 text-sm rounded-xl pl-9 pr-3 py-2.5 sm:py-3 focus:outline-none focus:border-gold/40 focus:bg-white/[0.07] placeholder:text-white/20 transition-all"
            />
          </div>
        </div>

        {/* ── Category Pills ── */}
        <div className="mb-3 sm:mb-4">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`shrink-0 h-7 sm:h-8 px-3 sm:px-3.5 rounded-full text-[8px] sm:text-[9px] font-semibold tracking-[0.2em] uppercase transition-all duration-200 ${
                  categoryFilter === cat.id
                    ? 'bg-gold text-onyx shadow-gold-glow'
                    : 'bg-white/[0.06] text-white/40 hover:text-white/70 hover:bg-white/[0.1] border border-white/[0.08]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="mt-2">
            <span className="text-[10px] sm:text-[11px] text-white/30 tracking-wide">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="glass rounded-2xl p-6 sm:p-10 text-center border border-white/[0.06] w-full">
            <div className="flex items-center justify-center gap-3">
              <div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
              <span className="text-white/60 text-sm">Loading products...</span>
            </div>
          </div>
        ) : loadError ? (
          <div className="glass rounded-2xl p-6 sm:p-10 text-center border border-red-500/20 w-full">
            <p className="text-red-400 text-sm font-medium">Error loading products: {loadError}</p>
            <button onClick={() => window.location.reload()} className="mt-3 btn-gold px-4 py-2 rounded-xl text-xs tracking-widest uppercase">
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass rounded-2xl p-6 sm:p-10 text-center border border-white/[0.06] w-full">
            <p className="text-white/30 text-sm font-light">No products found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {filtered.map((product) => {
              const imgSrc = getImageSrc(product);
              const isCms = product._cms;
              return (
                <div key={product.id} className="w-full bg-white/[0.04] rounded-xl sm:rounded-2xl overflow-hidden border border-white/[0.06] transition-all duration-200 hover:border-white/[0.12]">
                  <div className="relative">
                    {/* Image */}
                    <div className="aspect-[4/5] relative bg-onyx-50">
                      {imgSrc ? (
                        <Image src={imgSrc} alt={product.name} fill className="object-cover" sizes="(max-width: 640px) 50vw, 25vw" />
                      ) : product.palette ? (
                        <EmptyState message="No image" />
                      ) : (
                        <EmptyState message="No image" />
                      )}
                      {/* CMS badge */}
                      {isCms && (
                        <span className="absolute top-1.5 left-1.5 px-1 py-0.5 rounded text-[6px] font-medium bg-purple-500/20 text-purple-300 border border-purple-500/20 uppercase tracking-wider">
                          CMS
                        </span>
                      )}
                      {/* Action icons — top right */}
                      <div className="absolute top-1.5 right-1.5 flex flex-col gap-1">
                        <button
                          onClick={() => toggleField(product, 'featured')}
                          className={`w-7 h-7 flex items-center justify-center rounded-lg backdrop-blur-sm transition-all ${
                            product.featured
                              ? 'bg-gold/30 text-gold border border-gold/30'
                              : 'bg-black/40 text-white/50 border border-white/[0.12] hover:text-gold hover:bg-black/60'
                          }`}
                          title={product.featured ? 'Unfeature' : 'Feature'}
                        >
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => openEditModal(product)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/40 text-white/50 border border-white/[0.12] hover:text-blue-400 hover:bg-black/60 backdrop-blur-sm transition-all"
                          title="Edit"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => deleteProduct(product)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/40 text-white/50 border border-white/[0.12] hover:text-red-400 hover:bg-black/60 backdrop-blur-sm transition-all"
                          title="Delete"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3 space-y-1.5">
                    <h3 className="text-xs sm:text-sm text-white/85 font-semibold leading-snug line-clamp-2">{product.name}</h3>
                    <p className="text-[8px] sm:text-[9px] text-white/30 font-medium tracking-wider uppercase truncate">{product.category?.replace(/-/g, ' ')}</p>
                    <div className="flex items-center justify-between">
                      <p className="font-serif text-xs sm:text-sm font-bold text-gold-metallic">
                        {product.priceType === 'range' && product.priceMin != null && product.priceMax != null
                          ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                          : formatCurrency(product.price)}
                      </p>
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7px] sm:text-[8px] font-medium ${
                        product.inStock
                          ? 'bg-green-500/12 text-green-400'
                          : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          product.inStock ? 'bg-green-400' : 'bg-yellow-400'
                        }`} />
                        {product.inStock
                          ? (product.quantity ? `${product.quantity} in stock` : 'In stock')
                          : 'Made to order'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAddForm(false)}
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
                    <h2 className="font-serif text-xl font-bold text-white">Add Product</h2>
                    <button onClick={() => setShowAddForm(false)} className="text-white/30 hover:text-white/60 transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Product Name</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="e.g. Premium Kente Stole"
                      />
                    </div>                     <div className="flex gap-2 mb-3">
                      <button type="button" onClick={() => setForm(f => ({ ...f, priceType: 'fixed', priceMin: '', priceMax: '' }))}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                          form.priceType === 'fixed'
                            ? 'bg-gold/10 text-gold border border-gold/20'
                            : 'bg-white/[0.04] text-white/40 border border-white/[0.06]'
                        }`}>
                        Fixed Price
                      </button>
                      <button type="button" onClick={() => setForm(f => ({ ...f, priceType: 'range', price: '', compareAt: '', discountPercent: '' }))}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                          form.priceType === 'range'
                            ? 'bg-gold/10 text-gold border border-gold/20'
                            : 'bg-white/[0.04] text-white/40 border border-white/[0.06]'
                        }`}>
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
                            onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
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
                            onChange={e => setForm(f => ({ ...f, compareAt: e.target.value }))}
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
                            onChange={e => setForm(f => ({ ...f, priceMin: e.target.value }))}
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
                            onChange={e => setForm(f => ({ ...f, priceMax: e.target.value }))}
                            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                            placeholder="4500"
                          />
                        </div>
                      </div>
                    )}

                    {/* Discount Percent — only for fixed pricing */}
                    {form.priceType === 'fixed' && (
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                          Discount %{' '}
                          <span className="normal-case text-white/20">(0 = no discount)</span>
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="99"
                            step="any"
                            value={form.discountPercent}
                            onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))}
                            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                            placeholder="e.g. 15"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 text-sm">%</span>
                        </div>
                        {form.discountPercent > 0 && form.price && (
                          <p className="text-[10px] text-gold/70 mt-1">
                            Sale price: GHS {Math.round(Number(form.price) * (1 - Number(form.discountPercent) / 100)).toLocaleString()}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Slug</label>
                        <input
                          type="text"
                          value={form.slug}
                          onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="Auto-generated"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Category</label>
                        <select
                          value={form.category}
                          onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                        >
                          {categories.filter(c => c.id !== 'all').map(cat => (
                            <option key={cat.id} value={cat.id} className="bg-onyx">{cat.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Weave Pattern</label>
                        <input
                          type="text"
                          value={form.weavePattern}
                          onChange={e => setForm(f => ({ ...f, weavePattern: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="e.g. Adwinasa"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Origin</label>
                        <input
                          type="text"
                          value={form.origin}
                          onChange={e => setForm(f => ({ ...f, origin: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="e.g. Bonwire, Ashanti Region"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Estimated Delivery</label>
                      <p className="text-xs text-white/50 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5">14–21 business days</p>
                    </div>

                    {/* Images List & Upload */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                        Product Images
                      </label>
                      
                      {/* Upload Dropzone */}
                      <div className="border border-dashed border-white/10 hover:border-gold/40 transition-colors rounded-xl p-6 text-center cursor-pointer relative bg-white/[0.02]">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, false)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={uploading}
                        />
                        <div className="flex flex-col items-center justify-center space-y-1">
                          <svg className="w-6 h-6 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-xs text-white/60">Drag & drop or click to upload pictures</p>
                          <p className="text-[9px] text-white/20">Supports PNG, JPG, WEBP (Max 10MB)</p>
                        </div>
                      </div>

                      {/* Progress bar */}
                      {uploading && (
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-[10px] text-white/45">
                            <span>Uploading images...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-gold transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                        </div>
                      )}

                      {uploadError && (
                        <div className="mt-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                          {uploadError}
                        </div>
                      )}

                      {/* Thumbnail previews */}
                      {form.images && form.images.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 mt-3">
                          {form.images.map((url, index) => (
                            <div key={url} className="aspect-square relative rounded-lg overflow-hidden border border-white/10 group bg-onyx">
                              <Image src={url} alt={`Preview ${index}`} fill className="object-cover" />
                              
                              {/* Overlay Actions */}
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                                {index !== 0 && (
                                  <button
                                    type="button"
                                    onClick={() => makePrimaryImage(index, false)}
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
                                  onClick={() => removeImage(index, false)}
                                  className="p-1 rounded bg-red-500 text-white hover:scale-110 transition-transform"
                                  title="Remove image"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>

                              {/* Primary Badge */}
                              {index === 0 && (
                                <div className="absolute top-1 left-1 bg-gold text-[7px] text-onyx px-1 font-bold rounded uppercase">
                                  Main
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Manual Image URL field */}
                      <div className="mt-3">
                        <label className="text-[9px] tracking-wider uppercase text-white/30 block mb-1">Or add image by URL</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={form.image}
                            onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                            onBlur={() => {
                              if (form.image.trim() && !form.images.includes(form.image.trim())) {
                                setForm(f => ({
                                  ...f,
                                  images: [...f.images, f.image.trim()],
                                  image: f.image.trim()
                                }));
                              }
                            }}
                            className="flex-1 bg-white/[0.04] border border-white/[0.08] text-white/80 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                            placeholder="e.g. /products/kente.png or external link"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (form.image.trim() && !form.images.includes(form.image.trim())) {
                                setForm(f => ({
                                  ...f,
                                  images: [...f.images, f.image.trim()]
                                }));
                              }
                            }}
                            className="px-3 py-2 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white/70 hover:text-white rounded-lg text-xs transition-colors"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>

                    <AutoExpandTextarea
                      label="Description"
                      id="add-description"
                      value={form.description}
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="Product description..."
                      minHeight={80}
                      maxHeight={200}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                          Quantity <span className="normal-case text-white/20">(optional)</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={form.quantity}
                          onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="e.g. 50"
                        />
                      </div>
                      <div className="flex items-end gap-4 pb-2.5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.inStock}
                            onChange={e => setForm(f => ({ ...f, inStock: e.target.checked }))}
                            className="w-4 h-4 rounded border-white/20 bg-white/[0.04] text-gold focus:ring-gold/40"
                          />
                          <span className="text-xs text-white/60">In Stock</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.featured}
                            onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))}
                            className="w-4 h-4 rounded border-white/20 bg-white/[0.04] text-gold focus:ring-gold/40"
                          />
                          <span className="text-xs text-white/60">Featured</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="flex-1 px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving === 'add'}
                        className="flex-1 btn-gold px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50"
                      >
                        {saving === 'add' ? 'Saving...' : 'Add Product'}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* â”€â”€â”€ EDIT PRODUCT MODAL â”€â”€â”€ */}
        <AnimatePresence>
          {showEditForm && editingProduct && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowEditForm(false)}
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
                      <h2 className="font-serif text-xl font-bold text-white">Edit Product</h2>
                      <p className="text-[10px] text-white/30 mt-0.5 tracking-wider">{editingProduct._cms ? 'CMS Product' : 'Static Product — saves to overrides'}</p>
                    </div>
                    <button onClick={() => setShowEditForm(false)} className="text-white/30 hover:text-white/60 transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <form onSubmit={handleEditProduct} className="space-y-4">
                    {/* Product Name */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Product Name</label>
                      <input
                        type="text"
                        required
                        value={editForm.name}
                        onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="Product name"
                      />
                    </div>

                    {/* Slug */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">URL Slug</label>
                      <input
                        type="text"
                        value={editForm.slug}
                        onChange={e => setEditForm(f => ({ ...f, slug: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20 font-mono"
                        placeholder="auto-generated-from-name"
                      />
                    </div>

                     <div className="flex gap-2 mb-3">
                      <button type="button" onClick={() => setEditForm(f => ({ ...f, priceType: 'fixed', priceMin: '', priceMax: '' }))}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                          editForm.priceType === 'fixed'
                            ? 'bg-gold/10 text-gold border border-gold/20'
                            : 'bg-white/[0.04] text-white/40 border border-white/[0.06]'
                        }`}>
                        Fixed Price
                      </button>
                      <button type="button" onClick={() => setEditForm(f => ({ ...f, priceType: 'range', price: '', compareAt: '', discountPercent: '' }))}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                          editForm.priceType === 'range'
                            ? 'bg-gold/10 text-gold border border-gold/20'
                            : 'bg-white/[0.04] text-white/40 border border-white/[0.06]'
                        }`}>
                        Price Range
                      </button>
                    </div>

                    {editForm.priceType === 'fixed' ? (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Price (GHS)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            step="any"
                            value={editForm.price}
                            onChange={e => setEditForm(f => ({ ...f, price: e.target.value }))}
                            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Compare At Price (GHS)</label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={editForm.compareAt}
                            onChange={e => setEditForm(f => ({ ...f, compareAt: e.target.value }))}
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
                            value={editForm.priceMin}
                            onChange={e => setEditForm(f => ({ ...f, priceMin: e.target.value }))}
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
                            value={editForm.priceMax}
                            onChange={e => setEditForm(f => ({ ...f, priceMax: e.target.value }))}
                            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                            placeholder="4500"
                          />
                        </div>
                      </div>
                    )}

                    {/* Discount Percent — only for fixed pricing */}
                    {editForm.priceType === 'fixed' && (
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                          Discount %{' '}
                          <span className="normal-case text-white/20">(0 = no discount)</span>
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="99"
                            step="any"
                            value={editForm.discountPercent}
                            onChange={e => setEditForm(f => ({ ...f, discountPercent: e.target.value }))}
                            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                            placeholder="e.g. 15"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 text-sm">%</span>
                        </div>
                        {editForm.discountPercent > 0 && editForm.price && (
                          <p className="text-[10px] text-gold/70 mt-1">
                            Sale price: GHS {Math.round(Number(editForm.price) * (1 - Number(editForm.discountPercent) / 100)).toLocaleString()}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Category</label>
                        <select
                          value={editForm.category}
                          onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                        >
                          {categories.filter(c => c.id !== 'all').map(cat => (
                            <option key={cat.id} value={cat.id} className="bg-onyx">{cat.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Weave Pattern</label>
                        <input
                          type="text"
                          value={editForm.weavePattern}
                          onChange={e => setEditForm(f => ({ ...f, weavePattern: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="e.g. Adwinasa"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Origin</label>
                        <input
                          type="text"
                          value={editForm.origin}
                          onChange={e => setEditForm(f => ({ ...f, origin: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="e.g. Bonwire, Ashanti Region"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Estimated Delivery</label>
                        <p className="text-xs text-white/50 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5">14–21 business days</p>
                      </div>
                    </div>

                    {/* Images List & Upload */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                        Product Images
                      </label>
                      
                      {/* Upload Dropzone */}
                      <div className="border border-dashed border-white/10 hover:border-gold/40 transition-colors rounded-xl p-6 text-center cursor-pointer relative bg-white/[0.02]">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, true)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={uploading}
                        />
                        <div className="flex flex-col items-center justify-center space-y-1">
                          <svg className="w-6 h-6 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-xs text-white/60">Drag & drop or click to upload pictures</p>
                          <p className="text-[9px] text-white/20">Supports PNG, JPG, WEBP (Max 10MB)</p>
                        </div>
                      </div>

                      {/* Progress bar */}
                      {uploading && (
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-[10px] text-white/45">
                            <span>Uploading images...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-gold transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                        </div>
                      )}

                      {uploadError && (
                        <div className="mt-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                          {uploadError}
                        </div>
                      )}

                      {/* Thumbnail previews */}
                      {editForm.images && editForm.images.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 mt-3">
                          {editForm.images.map((url, index) => (
                            <div key={url} className="aspect-square relative rounded-lg overflow-hidden border border-white/10 group bg-onyx">
                              <Image src={url} alt={`Preview ${index}`} fill className="object-cover" />
                              
                              {/* Overlay Actions */}
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                                {index !== 0 && (
                                  <button
                                    type="button"
                                    onClick={() => makePrimaryImage(index, true)}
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
                                  onClick={() => removeImage(index, true)}
                                  className="p-1 rounded bg-red-500 text-white hover:scale-110 transition-transform"
                                  title="Remove image"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>

                              {/* Primary Badge */}
                              {index === 0 && (
                                <div className="absolute top-1 left-1 bg-gold text-[7px] text-onyx px-1 font-bold rounded uppercase">
                                  Main
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Manual Image URL field */}
                      <div className="mt-3">
                        <label className="text-[9px] tracking-wider uppercase text-white/30 block mb-1">Or add image by URL</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editForm.image}
                            onChange={e => setEditForm(f => ({ ...f, image: e.target.value }))}
                            onBlur={() => {
                              if (editForm.image.trim() && !editForm.images.includes(editForm.image.trim())) {
                                setEditForm(f => ({
                                  ...f,
                                  images: [...f.images, editForm.image.trim()],
                                  image: editForm.image.trim()
                                }));
                              }
                            }}
                            className="flex-1 bg-white/[0.04] border border-white/[0.08] text-white/80 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                            placeholder="e.g. /products/kente.png or external link"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editForm.image.trim() && !editForm.images.includes(editForm.image.trim())) {
                                setEditForm(f => ({
                                  ...f,
                                  images: [...f.images, editForm.image.trim()]
                                }));
                              }
                            }}
                            className="px-3 py-2 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white/70 hover:text-white rounded-lg text-xs transition-colors"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>

                    <AutoExpandTextarea
                      label="Description"
                      id="edit-description"
                      value={editForm.description}
                      onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="Product description..."
                      minHeight={80}
                      maxHeight={200}
                    />

                    {/* Details (one per line) */}
                    <AutoExpandTextarea
                      label="Product Details"
                      id="edit-details"
                      value={editForm.details}
                      onChange={e => setEditForm(f => ({ ...f, details: e.target.value }))}
                      placeholder={`100% hand-spun silk\nCertificate of authenticity\nPresentation box included`}
                      minHeight={100}
                      maxHeight={250}
                    />

                    {/* Quantity + Toggles */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                          Quantity <span className="normal-case text-white/20">(optional)</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={editForm.quantity}
                          onChange={e => setEditForm(f => ({ ...f, quantity: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="e.g. 50"
                        />
                      </div>
                      <div className="flex items-end gap-4 pb-2.5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.inStock}
                            onChange={e => setEditForm(f => ({ ...f, inStock: e.target.checked }))}
                            className="w-4 h-4 rounded border-white/20 bg-white/[0.04] text-gold focus:ring-gold/40"
                          />
                          <span className="text-xs text-white/60">In Stock</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.featured}
                            onChange={e => setEditForm(f => ({ ...f, featured: e.target.checked }))}
                            className="w-4 h-4 rounded border-white/20 bg-white/[0.04] text-gold focus:ring-gold/40"
                          />
                          <span className="text-xs text-white/60">Featured</span>
                        </label>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowEditForm(false)}
                        className="flex-1 px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving === 'edit'}
                        className="flex-1 btn-gold px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50"
                      >
                        {saving === 'edit' ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
