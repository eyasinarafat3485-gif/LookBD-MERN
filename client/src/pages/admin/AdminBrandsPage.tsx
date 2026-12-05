import { Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/common/Button.tsx';
import { useUI } from '../../contexts/UIContext.tsx';
import { adminService } from '../../services/adminService.ts';
import type { Brand } from '../../types/store.types.ts';
import { extractApiError } from '../../utils/formatters.ts';

export function AdminBrandsPage() {
  const { showToast } = useUI();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setBrands(await adminService.getBrands());
    } catch {
      setBrands([]);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.createBrand({ name: name.trim() });
      setName('');
      showToast('Brand created', 'success');
      await load();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create brand'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminService.deleteBrand(id);
      setBrands((prev) => prev.filter((b) => b._id !== id));
      showToast('Brand deleted', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Delete failed'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-lg sm:text-2xl font-heading font-bold text-ink whitespace-nowrap">Brands</h1>

     <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-lg p-3.5 sm:p-5 flex items-center gap-2 sm:gap-3"
      >
        <input
          type="text"
          required
          placeholder="Brand Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded text-sm flex-1 min-w-0"
        />
        <Button
          type="submit"
          isLoading={saving}
          className="text-xs sm:text-sm px-3.5 py-2 sm:px-4 whitespace-nowrap shrink-0"
        >
          Add Brand
        </Button>
      </form>
      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {brands.map((b) => (
          <div key={b._id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-bold">{b.name}</p>
              <p className="text-xs text-ink-muted">/{b.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(b._id)}
              className="text-red-600 hover:text-red-800"
              aria-label="Delete brand"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
