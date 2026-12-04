import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUI } from '../../contexts/UIContext.tsx';
import { Button } from '../common/Button.tsx';
import { Modal } from '../common/Modal.tsx';

export function SearchModal() {
  const { isSearchModalOpen, setSearchModalOpen } = useUI();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchModalOpen(false);
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <Modal
      isOpen={isSearchModalOpen}
      onClose={() => setSearchModalOpen(false)}
      title="Search Products"
    >
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scarves, sunglasses, wallets, bags..."
            autoFocus
            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <Button type="submit">Search</Button>
      </form>
    </Modal>
  );
}
