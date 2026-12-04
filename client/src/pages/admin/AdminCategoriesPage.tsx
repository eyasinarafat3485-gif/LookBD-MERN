import { Trash2, Upload } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/common/Button.tsx';
import { useUI } from '../../contexts/UIContext.tsx';
import { adminService } from '../../services/adminService.ts';
import type { Category, ImageAsset } from '../../types/store.types.ts';
import { extractApiError } from '../../utils/formatters.ts';

export function AdminCategoriesPage() {
  const { showToast } = useUI();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [image, setImage] = useState<ImageAsset | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setCategories(await adminService.getCategories());
    } catch {
      setCategories([]);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const uploaded = await adminService.uploadImage(file, 'lookbd/categories');
      setImage(uploaded);
      showToast('Category image uploaded', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Upload failed'), 'error');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.createCategory({ name: name.trim(), isFeatured, image });
      setName('');
      setImage(null);
      showToast('Category created', 'success');
      await load();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create category'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      showToast('Category deleted', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Delete failed'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-heading font-bold">Categories</h1>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center gap-3"
      >
        <input
          type="text"
          required
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded text-sm flex-1 min-w-[180px]"
        />
        <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          Featured
        </label>
        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-primary cursor-pointer px-3 py-2 border border-slate-300 rounded">
          <Upload className="w-3.5 h-3.5" />
          {image ? 'Image Ready' : 'Upload Image'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files?.[0])}
          />
        </label>
        <Button type="submit" isLoading={saving}>
          Add Category
        </Button>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {categories.map((c) => (
          <div key={c._id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-bold">{c.name}</p>
              <p className="text-xs text-ink-muted">/{c.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(c._id)}
              className="text-red-600 hover:text-red-800"
              aria-label="Delete category"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
