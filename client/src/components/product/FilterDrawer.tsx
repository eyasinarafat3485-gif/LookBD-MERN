import { Search } from 'lucide-react';
import type { Brand, Category } from '../../types/store.types.ts';
import { Button } from '../common/Button.tsx';
import { Drawer } from '../common/Drawer.tsx';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  search: string;
  selectedCategory: string;
  selectedBrand: string;
  categories: Category[];
  brands: Brand[];
  onApply: (filters: {
    search: string;
    category: string;
    brand: string;
  }) => void;
  onReset: () => void;
}

export function FilterDrawer({
  isOpen,
  onClose,
  search,
  selectedCategory,
  selectedBrand,
  categories,
  brands,
  onApply,
  onReset,
}: FilterDrawerProps) {
  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Filter Products" position="left">
      <div className="p-5 space-y-6">
        {/* Search */}
        <div>
          <label className="block text-sm font-bold text-ink mb-2">
            Search Products
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) =>
                onApply({
                  search: e.target.value,
                  category: selectedCategory,
                  brand: selectedBrand,
                })
              }
              placeholder="Search products..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Categories */}
        <div>
          <h3 className="text-sm font-bold text-ink mb-2.5">Categories</h3>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="category-filter"
                checked={!selectedCategory}
                onChange={() =>
                  onApply({ search, category: '', brand: selectedBrand })
                }
                className="accent-primary"
              />
              <span>All Categories</span>
            </label>
            {categories.map((cat) => (
              <label
                key={cat._id}
                className="flex items-center justify-between text-sm cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="category-filter"
                    checked={selectedCategory === cat.slug}
                    onChange={() =>
                      onApply({ search, category: cat.slug, brand: selectedBrand })
                    }
                    className="accent-primary"
                  />
                  <span>{cat.name}</span>
                </span>
                {typeof cat.productCount === 'number' && (
                  <span className="text-xs text-ink-muted">({cat.productCount})</span>
                )}
              </label>
            ))}
          </div>
        </div>

        {/* Brands */}
        {brands.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-ink mb-2.5">Brands</h3>
            <div className="space-y-2 max-h-44 overflow-y-auto">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="brand-filter"
                  checked={!selectedBrand}
                  onChange={() =>
                    onApply({ search, category: selectedCategory, brand: '' })
                  }
                  className="accent-primary"
                />
                <span>All Brands</span>
              </label>
              {brands.map((b) => (
                <label
                  key={b._id}
                  className="flex items-center gap-2 text-sm cursor-pointer"
                >
                  <input
                    type="radio"
                    name="brand-filter"
                    checked={selectedBrand === b.slug}
                    onChange={() =>
                      onApply({ search, category: selectedCategory, brand: b.slug })
                    }
                    className="accent-primary"
                  />
                  <span>{b.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onReset}>
            Reset
          </Button>
          <Button className="flex-1" onClick={onClose}>
            Apply
          </Button>
        </div>
      </div>
    </Drawer>
  );
}
