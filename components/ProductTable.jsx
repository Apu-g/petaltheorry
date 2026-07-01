'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function ProductTable({ products = [], onEdit, onDelete, onToggle }) {
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const startEdit = (product) => {
    setEditingId(product.id);
    setEditPrice(String(product.price));
  };

  const saveEdit = (product) => {
    const newPrice = parseInt(editPrice, 10);
    if (isNaN(newPrice) || newPrice <= 0) return;
    onEdit(product.id, { price: newPrice });
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditPrice('');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gold/10 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-cream-dark flex items-center justify-between">
        <h2 className="text-lg font-semibold text-charcoal">
          Products ({products.length})
        </h2>
      </div>

      {/* Table */}
      <div>
        {/* Mobile Card List View (< md) */}
        <div className="block md:hidden divide-y divide-cream-dark/50">
          {products.map((product) => (
            <div key={product.id} className="p-4 space-y-3 bg-white/40 hover:bg-white/80 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-dark flex-shrink-0 relative border border-gold/20">
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    className="object-cover object-center"
                    sizes="64px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-charcoal text-sm truncate">
                      {product.name}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        product.category === 'flower'
                          ? 'bg-rose/10 text-rose-dark'
                          : 'bg-sage/10 text-sage'
                      }`}
                    >
                      {product.category === 'flower' ? '🌸' : '🔑'} {product.category}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-light line-clamp-2 mt-0.5">
                    {product.description}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    {editingId === product.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-20 px-2 py-1 text-xs border border-gold/30 rounded-lg bg-white"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(product);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                        />
                        <button onClick={() => saveEdit(product)} className="text-sage text-sm">✓</button>
                        <button onClick={cancelEdit} className="text-charcoal-light text-sm">✕</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(product)}
                        className="font-bold text-gold-dark hover:text-gold text-sm transition-colors"
                      >
                        ₹{product.price} <span className="text-[10px] text-charcoal-light/60 font-normal">✎</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Status & Actions Footer */}
              <div className="pt-2 border-t border-cream-dark/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-charcoal-light font-medium">Status:</span>
                  <button
                    onClick={() => onToggle(product.id, !product.is_active)}
                    className={`relative w-9 h-5 rounded-full transition-colors ${
                      product.is_active ? 'bg-sage' : 'bg-charcoal-light/30'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        product.is_active ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                  <span className={`text-[11px] font-bold ${product.is_active ? 'text-sage' : 'text-charcoal-light'}`}>
                    {product.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div>
                  {deletingId === product.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          onDelete(product.id);
                          setDeletingId(null);
                        }}
                        className="text-[11px] px-2 py-1 rounded bg-red-500 text-white font-bold"
                      >
                        Confirm Delete
                      </button>
                      <button
                        onClick={() => setDeletingId(null)}
                        className="text-[11px] px-2 py-1 rounded bg-cream-dark text-charcoal"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeletingId(product.id)}
                      className="text-red-500/80 hover:text-red-600 font-semibold px-2 py-1 bg-red-50 rounded-lg transition-colors"
                    >
                      🗑️ Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-charcoal-light uppercase tracking-wider bg-cream/50">
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Price (₹)</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-dark/50">
              {products.map((product) => (
                <tr key={product.id} className="table-row">
                  {/* Product Info */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-cream-dark flex-shrink-0 relative">
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          className="object-cover object-center"
                          sizes="48px"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-charcoal text-sm">
                          {product.name}
                        </p>
                        <p className="text-xs text-charcoal-light truncate max-w-[200px]">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        product.category === 'flower'
                          ? 'bg-rose/10 text-rose-dark'
                          : 'bg-sage/10 text-sage'
                      }`}
                    >
                      {product.category === 'flower' ? '🌸' : '🔑'}
                      {product.category}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="px-6 py-4">
                    {editingId === product.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-24 px-3 py-1.5 text-sm border border-gold/30 rounded-lg bg-white"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(product);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                        />
                        <button
                          onClick={() => saveEdit(product)}
                          className="text-sage text-sm hover:text-sage/80"
                        >
                          ✓
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="text-charcoal-light text-sm hover:text-charcoal"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(product)}
                        className="font-semibold text-gold-dark hover:text-gold transition-colors cursor-pointer"
                      >
                        ₹{product.price}
                      </button>
                    )}
                  </td>

                  {/* Status Toggle */}
                  <td className="px-6 py-4">
                    <button
                      onClick={() =>
                        onToggle(product.id, !product.is_active)
                      }
                      className={`relative w-10 h-5 rounded-full transition-colors ${
                        product.is_active ? 'bg-sage' : 'bg-charcoal-light/30'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                          product.is_active
                            ? 'translate-x-5'
                            : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right">
                    {deletingId === product.id ? (
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs text-charcoal-light">
                          Delete?
                        </span>
                        <button
                          onClick={() => {
                            onDelete(product.id);
                            setDeletingId(null);
                          }}
                          className="text-xs px-2.5 py-1 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeletingId(null)}
                          className="text-xs px-2.5 py-1 rounded-lg bg-cream-dark text-charcoal-light hover:bg-cream transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeletingId(product.id)}
                        className="text-charcoal-light hover:text-red-500 transition-colors p-1"
                        title="Delete product"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {products.length === 0 && (
        <div className="text-center py-12 text-charcoal-light">
          <p className="text-4xl mb-2">🌸</p>
          <p>No products yet. Add your first product above!</p>
        </div>
      )}
    </div>
  );
}
