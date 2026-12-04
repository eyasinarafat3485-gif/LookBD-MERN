import { Plus, Trash2, Upload } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/common/Button.tsx';
import { Modal } from '../../components/common/Modal.tsx';
import { useUI } from '../../contexts/UIContext.tsx';
import { adminService } from '../../services/adminService.ts';
import type { Brand, Category, ImageAsset, Product } from '../../types/store.types.ts';
import { extractApiError, formatPrice } from '../../utils/formatters.ts';

export function AdminProductsPage() {
  const { showToast } = useUI();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [regularPrice, setRegularPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [stock, setStock] = useState('10');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<ImageAsset[]>([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isOffer, setIsOffer] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodRes, cats, brs] = await Promise.all([
        adminService.getProducts(1),
        adminService.getCategories(),
        adminService.getBrands(),
      ]);
      setProducts(prodRes.products);
      setCategories(cats);
      setBrands(brs);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setSku('');
    setCategoryId(categories[0]?._id || '');
    setBrandId('');
    setRegularPrice('');
    setSalePrice('');
    setStock('10');
    setShortDescription('');
    setDescription('');
    setImages([]);
    setIsFeatured(false);
    setIsOffer(false);
    setIsModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p._id);
    setTitle(p.title);
    setSku(p.sku);
    setCategoryId(p.categoryId);
    setBrandId(p.brandId || '');
    setRegularPrice(String(p.regularPrice));
    setSalePrice(p.salePrice !== null && p.salePrice !== undefined ? String(p.salePrice) : '');
    setStock(String(p.stock));
    setShortDescription(p.shortDescription);
    setDescription(p.description);
    setImages(p.images || []);
    setIsFeatured(p.isFeatured);
    setIsOffer(p.isOffer);
    setIsModalOpen(true);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await adminService.uploadImage(file, 'lookbd/products');
      setImages((prev) => [...prev, { ...uploaded, isPrimary: prev.length === 0 }]);
      showToast('Image uploaded to Cloudinary', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Image upload failed'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      showToast('Please upload at least one product image', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        sku: sku.trim(),
        categoryId,
        brandId: brandId || null,
        regularPrice: Number(regularPrice),
        salePrice: salePrice !== '' ? Number(salePrice) : null,
        stock: Number(stock),
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        images,
        isFeatured,
        isOffer,
      };
      if (editingId) {
        await adminService.updateProduct(editingId, payload);
        showToast('Product updated', 'success');
      } else {
        await adminService.createProduct(payload);
        showToast('Product created', 'success');
      }
      setIsModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(extractApiError(err, 'Save failed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (id: string, nextStock: number) => {
    try {
      await adminService.updateProduct(id, { stock: Math.max(0, nextStock) });
      setProducts((prev) =>
        prev.map((p) => (p._id === id ? { ...p, stock: Math.max(0, nextStock) } : p))
      );
      showToast('Stock updated', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update stock'), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminService.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      showToast('Product deleted', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to delete product'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold text-ink">
          Products & Inventory
        </h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading products...</p>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-soft border-b border-slate-200 text-xs uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-semibold">{p.title}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{p.sku}</td>
                  <td className="px-4 py-3 font-bold text-primary">
                    {formatPrice(p.salePrice ?? p.regularPrice)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleQuickStock(p._id, p.stock - 1)}
                        className="px-2 py-0.5 border border-slate-300 rounded text-xs"
                      >
                        -
                      </button>
                      <span
                        className={`font-bold min-w-[2rem] text-center ${
                          p.stock <= 5 ? 'text-red-600' : 'text-ink'
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleQuickStock(p._id, p.stock + 1)}
                        className="px-2 py-0.5 border border-slate-300 rounded text-xs"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(p._id)}
                      className="text-red-600 hover:text-red-800 inline-flex align-middle"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Create Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          <input
            type="text"
            required
            placeholder="Product Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="SKU (e.g. LBD-001)"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Stock"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
            >
              <option value="">No Brand</option>
              {brands.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              required
              min={1}
              placeholder="Regular Price (৳)"
              value={regularPrice}
              onChange={(e) => setRegularPrice(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
            <input
              type="number"
              min={0}
              placeholder="Sale Price (৳, optional)"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Short Description"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Full Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />

          <div className="flex gap-4 text-xs font-semibold">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isOffer}
                onChange={(e) => setIsOffer(e.target.checked)}
              />
              Deals & Offers
            </label>
          </div>

          <div className="border border-dashed border-slate-300 rounded p-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-primary cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload Image (Cloudinary)'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => void handleImageUpload(e.target.files?.[0])}
              />
            </label>
            {images.length > 0 && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {images.map((img, idx) => (
                  <div key={img.publicId || idx} className="relative">
                    <img
                      src={img.url}
                      alt=""
                      className="w-12 h-12 object-cover rounded border"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] leading-none flex items-center justify-center"
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" className="w-full" isLoading={saving}>
            {editingId ? 'Save Changes' : 'Create Product'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
