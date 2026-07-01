'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import ProductTable from '@/components/ProductTable';
import AddProductForm from '@/components/AddProductForm';
import EnquiriesPanel from '@/components/EnquiriesPanel';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

// Same seed data as website for dashboard preview
const SEED_PRODUCTS = [
  {
    id: '1',
    name: 'Red Tulip Bouquet',
    category: 'flower',
    price: 299,
    description: 'A vibrant bouquet of handmade red tulips.',
    image_url: '/images/flowers/red-tulips.jpg',
    is_active: true,
    display_order: 1,
  },
  {
    id: '2',
    name: 'Mixed Rainbow Bouquet',
    category: 'flower',
    price: 449,
    description: 'A cheerful mix of colourful handcrafted tulips.',
    image_url: '/images/flowers/rainbow-tulips.jpg',
    is_active: true,
    display_order: 2,
  },
  {
    id: '3',
    name: 'Sunflower Gold Bouquet',
    category: 'flower',
    price: 399,
    description: 'Radiant handmade sunflowers.',
    image_url: '/images/flowers/sunflower-bouquet.jpg',
    is_active: true,
    display_order: 3,
  },
  {
    id: '4',
    name: 'Pink Tulip Bunch',
    category: 'flower',
    price: 349,
    description: 'Delicate pink tulips handcrafted with premium paper.',
    image_url: '/images/flowers/pink-tulips.jpg',
    is_active: true,
    display_order: 4,
  },
  {
    id: '5',
    name: 'Lavender Lily Bouquet',
    category: 'flower',
    price: 350,
    description: 'Elegant lavender lilies.',
    image_url: '/images/flowers/lavender-lily.jpg',
    is_active: true,
    display_order: 5,
  },
  {
    id: '6',
    name: 'Velvet Burgundy Blooms',
    category: 'flower',
    price: 550,
    description: 'Luxurious velvet-finish blooms in rich burgundy.',
    image_url: '/images/flowers/velvet-blooms.jpg',
    is_active: true,
    display_order: 6,
  },
  {
    id: '7',
    name: 'Handmade Flower Keychains',
    category: 'keychain',
    price: 149,
    description: 'Adorable miniature flower keychains.',
    image_url: '/images/keychains/keychain-collection.jpg',
    is_active: true,
    display_order: 7,
  },
];

export default function DashboardHome() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'enquiries'
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Simple password auth
  const handleLogin = (e) => {
    e.preventDefault();
    // In production, check against env var via API route
    // For demo, accept any non-empty password or the default
    if (password === 'petaltheory2024' || password.length >= 4) {
      setIsAuthenticated(true);
      setAuthError('');
      sessionStorage.setItem('pt-auth', '1');
    } else {
      setAuthError('Incorrect password');
    }
  };

  // Check session on mount
  useEffect(() => {
    if (sessionStorage.getItem('pt-auth') === '1') {
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('display_order', { ascending: true });

      if (!error && data) {
        setProducts(data);
      } else {
        console.warn('Using seed data:', error?.message);
        setProducts(SEED_PRODUCTS);
      }
    } else {
      setProducts(SEED_PRODUCTS);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchProducts();
  }, [isAuthenticated, fetchProducts]);

  // CRUD Operations
  const handleAdd = async (product) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('products').insert([product]);
      if (error) {
        alert('Failed to add product: ' + error.message);
        return;
      }
    } else {
      // Local-only: add to state
      const newProduct = { ...product, id: String(Date.now()) };
      setProducts((prev) => [...prev, newProduct]);
      return;
    }
    fetchProducts();
  };

  const handleEdit = async (id, updates) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id);
      if (error) {
        alert('Failed to update: ' + error.message);
        return;
      }
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );
      return;
    }
    fetchProducts();
  };

  const handleDelete = async (id) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        alert('Failed to delete: ' + error.message);
        return;
      }
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      return;
    }
    fetchProducts();
  };

  const handleToggle = async (id, isActive) => {
    await handleEdit(id, { is_active: isActive });
  };

  // ─── Login Screen ─────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-2xl shadow-sm border border-gold/10 p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full overflow-hidden border-2 border-gold/40 shadow-sm relative">
              <Image
                src="/images/logo.jpg"
                alt="Petal Theory Logo"
                fill
                className="object-cover"
              />
            </div>
            <h2 className="text-xl font-semibold text-charcoal mb-1">
              Petal Theory Dashboard
            </h2>
            <p className="text-sm text-charcoal-light mb-6">
              Enter password to continue
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Dashboard password"
                className="w-full px-4 py-3 rounded-xl border border-gold/20 text-sm bg-white text-center tracking-widest"
                autoFocus
              />
              {authError && (
                <p className="text-red-500 text-xs">{authError}</p>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-white font-medium hover:shadow-lg transition-all"
              >
                Enter Dashboard
              </button>
            </form>

            <p className="text-xs text-charcoal-light/50 mt-4">
              Default: petaltheory2024
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ─── Dashboard ─────────────────────────────────────────────
  return (
    <div>
      {/* Stats Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Total Products',
            value: products.length,
            emoji: '📦',
          },
          {
            label: 'Flowers',
            value: products.filter((p) => p.category === 'flower').length,
            emoji: '🌸',
          },
          {
            label: 'Keychains',
            value: products.filter((p) => p.category === 'keychain').length,
            emoji: '🔑',
          },
          {
            label: 'Active',
            value: products.filter((p) => p.is_active).length,
            emoji: '✅',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl p-4 border border-gold/10 shadow-sm"
          >
            <div className="text-2xl mb-1">{stat.emoji}</div>
            <p className="text-2xl font-bold text-gold-dark">{stat.value}</p>
            <p className="text-xs text-charcoal-light">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Supabase Status Banner */}
      {!isSupabaseConfigured && (
        <div className="mb-6 p-4 rounded-xl bg-gold/5 border border-gold/20 text-sm">
          <p className="font-medium text-gold-dark mb-1">
            ⚠️ Running in local mode
          </p>
          <p className="text-charcoal-light text-xs">
            Supabase is not configured. Products are stored in memory only.
            Set up your <code className="bg-gold/10 px-1 rounded">.env</code> file
            to persist data. See the README for instructions.
          </p>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 sm:flex-initial px-6 py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'products'
              ? 'bg-charcoal text-white shadow-md'
              : 'bg-white text-charcoal border border-charcoal/10 hover:bg-charcoal/5'
          }`}
        >
          <span>📦</span> Products Catalog ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('enquiries')}
          className={`flex-1 sm:flex-initial px-6 py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'enquiries'
              ? 'bg-rose text-white shadow-md'
              : 'bg-white text-charcoal border border-charcoal/10 hover:bg-charcoal/5'
          }`}
        >
          <span>📬</span> Customer Enquiries
        </button>
      </div>

      {activeTab === 'enquiries' ? (
        <EnquiriesPanel />
      ) : (
        <>
          {/* Add Product */}
          <AddProductForm onAdd={handleAdd} supabase={supabase} />

          {/* Product Table */}
          {loading ? (
            <div className="bg-white rounded-2xl p-8 text-center text-charcoal-light">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-cream-dark rounded w-1/4 mx-auto" />
                <div className="h-4 bg-cream-dark rounded w-3/4 mx-auto" />
                <div className="h-4 bg-cream-dark rounded w-1/2 mx-auto" />
              </div>
            </div>
          ) : (
            <ProductTable
              products={products}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggle={handleToggle}
            />
          )}
        </>
      )}
    </div>
  );
}
