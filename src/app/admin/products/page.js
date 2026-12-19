'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { doc, setDoc, collection, getDocs, updateDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { getFirebaseDb, getFirebaseStorage } from '@/lib/firebaseClient';
import { invalidateCatalogCache } from '@/lib/catalogClient';
import { categories } from '@/data/products';
import { buildProductCatalog } from '@/lib/mergeProducts';
import AdminProductCard from '@/components/admin/AdminProductCard';
import ProductFormModal from '@/components/admin/ProductFormModal';

const EMPTY_FORM = {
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
};

const toNum = (val) => {
  if (val == null || val === '') return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : n;
};

function serializeProductForm(formState) {
  const detailsArray = formState.details
    ? formState.details.split('\n').map((d) => d.trim()).filter(Boolean)
    : [];
  const isRange = formState.priceType === 'range';

  return {
    name: formState.name,
    slug: (formState.slug || formState.name.toLowerCase().replace(/\s+/g, '-')).replace(/'/g, ''),
    priceType: formState.priceType || 'fixed',
    price: isRange ? toNum(formState.priceMin) : toNum(formState.price),
    priceMin: isRange ? toNum(formState.priceMin) : null,
    priceMax: isRange ? toNum(formState.priceMax) : null,
    compareAt: isRange ? null : toNum(formState.compareAt),
    discountPercent: isRange ? 0 : toNum(formState.discountPercent),
    category: formState.category,
    weavePattern: formState.weavePattern || null,
    origin: formState.origin || null,
    estimatedDelivery: '14–21 business days',
    description: formState.description,
    inStock: formState.inStock,
    featured: formState.featured,
    quantity: toNum(formState.quantity),
    image: formState.image || formState.images?.[0] || null,
    images: formState.images || [],
    details: detailsArray,
  };
}

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [cmsProducts, setCmsProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const reloadCmsProducts = async () => {
    const db = getFirebaseDb();
    const snap = await getDocs(collection(db, 'cms_products'));
    setCmsProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => !p._deleted));
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setLoadError(null);
      try {
        await reloadCmsProducts();
      } catch (e) {
        console.error('[AdminProducts] Error loading products data:', e);
        setLoadError(e.message || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const allProducts = useMemo(() => buildProductCatalog({ cmsProducts }), [cmsProducts]);

  const filtered = useMemo(() => {
    let result = [...allProducts];
    if (categoryFilter !== 'all') result = result.filter((p) => p.category === categoryFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) => p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [allProducts, categoryFilter, search]);

  const openEditModal = (product) => {
    setEditingProduct(product);
    const isRange = (product.priceType || 'fixed') === 'range';
    const toStr = (val) => (val != null && val !== 0 ? String(val) : '');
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
      quantity: product.quantity != null && product.quantity !== '' ? String(product.quantity) : '',
      image: product.image || '',
      images: product.images || (product.image ? [product.image] : []),
      details: product.details ? product.details.join('\n') : '',
    });
    setShowEditForm(true);
  };

  const toggleFeatured = async (product) => {
    const docId = String(product.id).replace(/^cms_/, '');
    try {
      const db = getFirebaseDb();
      const nextVal = !product.featured;
      await updateDoc(doc(db, 'cms_products', docId), { featured: nextVal });
      setCmsProducts((prev) => prev.map((p) => (p.id === docId ? { ...p, featured: nextVal } : p)));
      invalidateCatalogCache();
    } catch (e) {
      console.error('Error toggling featured status:', e);
    }
  };

  const handleFileUpload = async (e, isEdit = false) => {
    const files = Array.from(e.target.files || []);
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
              setUploadProgress(Math.round(((i + progress / 100) / files.length) * 100));
            },
            reject,
            async () => {
              uploadedUrls.push(await getDownloadURL(uploadTask.snapshot.ref));
              resolve();
            }
          );
        });
      }

      const setter = isEdit ? setEditForm : setForm;
      setter((prev) => {
        const nextImages = [...(prev.images || []), ...uploadedUrls];
        return { ...prev, images: nextImages, image: nextImages[0] || '' };
      });
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(
        error?.code === 'storage/unauthorized'
          ? 'Upload failed — permission denied. Make sure Firebase Storage rules are deployed.'
          : error?.message || 'Upload failed. Please try again.'
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const removeImage = (index, isEdit = false) => {
    const setter = isEdit ? setEditForm : setForm;
    setter((prev) => {
      const nextImages = prev.images.filter((_, idx) => idx !== index);
      return { ...prev, images: nextImages, image: nextImages[0] || '' };
    });
  };

  const makePrimaryImage = (index, isEdit = false) => {
    const setter = isEdit ? setEditForm : setForm;
    setter((prev) => {
      const nextImages = [...prev.images];
      const [moved] = nextImages.splice(index, 1);
      nextImages.unshift(moved);
      return { ...prev, images: nextImages, image: nextImages[0] || '' };
    });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setSaving('add');
    try {
      const db = getFirebaseDb();
      const newRef = doc(collection(db, 'cms_products'));
      await setDoc(newRef, {
        ...serializeProductForm(form),
        createdAt: new Date().toISOString(),
      });
      setForm(EMPTY_FORM);
      setShowAddForm(false);
      invalidateCatalogCache();
      await reloadCmsProducts();
    } catch (e) {
      console.error('Error adding product:', e);
    }
    setSaving(null);
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSaving('edit');
    try {
      const db = getFirebaseDb();
      const docId = String(editingProduct.id).replace(/^cms_/, '');
      await setDoc(doc(db, 'cms_products', docId), serializeProductForm(editForm), { merge: true });
      invalidateCatalogCache();
      await reloadCmsProducts();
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
      const docId = String(product.id).replace(/^cms_/, '');
      await updateDoc(doc(db, 'cms_products', docId), {
        _deleted: true,
        _deletedAt: new Date().toISOString(),
      });
      setCmsProducts((prev) => prev.filter((p) => p.id !== docId));
      invalidateCatalogCache();
    } catch (e) {
      console.error('Error deleting product:', e);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-8 lg:py-10 overflow-x-hidden">
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex items-start justify-between gap-3 mb-5 sm:mb-8">
          <div className="space-y-1">
            <span className="text-[10px] tracking-[0.35em] uppercase text-gold/55 block">Inventory</span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">Products</h1>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-gold px-4 py-2.5 rounded-xl text-[10px] tracking-widest uppercase whitespace-nowrap min-h-[44px] shrink-0"
          >
            + Add
          </button>
        </div>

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

        <div className="mb-3 sm:mb-4">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
            {categories.map((cat) => (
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
            {filtered.map((product) => (
              <AdminProductCard
                key={product.id}
                product={product}
                onToggleFeatured={toggleFeatured}
                onEdit={openEditModal}
                onDelete={deleteProduct}
              />
            ))}
          </div>
        )}

        <ProductFormModal
          open={showAddForm}
          mode="add"
          form={form}
          setForm={setForm}
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddProduct}
          saving={saving}
          uploading={uploading}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
          onFileUpload={handleFileUpload}
          onMakePrimaryImage={makePrimaryImage}
          onRemoveImage={removeImage}
        />

        <ProductFormModal
          open={showEditForm && Boolean(editingProduct)}
          mode="edit"
          form={editForm}
          setForm={setEditForm}
          onClose={() => setShowEditForm(false)}
          onSubmit={handleEditProduct}
          saving={saving}
          uploading={uploading}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
          onFileUpload={handleFileUpload}
          onMakePrimaryImage={makePrimaryImage}
          onRemoveImage={removeImage}
        />
      </div>
    </motion.div>
  );
}
