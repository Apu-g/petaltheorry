'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import ImageUploader from './ImageUploader';

export default function AddProductForm({ onAdd, supabase }) {
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const handleImageUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.publicUrl) {
          setImageUrl(data.publicUrl);
          return;
        }
      }
    } catch (e) {
      console.warn('API upload failed, trying client storage:', e);
    }

    if (!supabase) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      return;
    }

    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const bucket = 'product-images';

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, { cacheControl: '3600', upsert: false });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    setImageUrl(urlData.publicUrl);
  };

  const onSubmit = async (formData) => {
    if (!imageUrl) {
      alert('Please upload an image first');
      return;
    }

    await onAdd({
      name: formData.name,
      category: formData.category,
      price: parseInt(formData.price, 10),
      description: formData.description || '',
      image_url: imageUrl,
      is_active: true,
      display_order: 0,
    });

    // Reset form
    reset();
    setImageUrl('');
    setShowForm(false);
  };

  return (
    <div className="mb-6">
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-3 px-6 rounded-xl border-2 border-dashed border-gold/30 text-gold-dark font-medium hover:bg-gold/5 hover:border-gold/50 transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Product
        </button>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gold/10 p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-charcoal">
              Add New Product
            </h3>
            <button
              onClick={() => {
                setShowForm(false);
                reset();
                setImageUrl('');
              }}
              className="text-charcoal-light hover:text-charcoal text-sm"
            >
              ✕ Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Row: Name + Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="product-name" className="block text-sm font-medium text-charcoal mb-1.5">
                  Product Name *
                </label>
                <input
                  id="product-name"
                  type="text"
                  placeholder="e.g., Pink Tulip Bouquet"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm bg-white ${
                    errors.name ? 'border-red-400' : 'border-gold/20'
                  }`}
                  {...register('name', { required: 'Name is required' })}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="product-category" className="block text-sm font-medium text-charcoal mb-1.5">
                  Category *
                </label>
                <select
                  id="product-category"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm bg-white ${
                    errors.category ? 'border-red-400' : 'border-gold/20'
                  }`}
                  {...register('category', { required: 'Category is required' })}
                >
                  <option value="">Select...</option>
                  <option value="flower">🌸 Flower</option>
                  <option value="keychain">🔑 Keychain</option>
                </select>
                {errors.category && (
                  <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>
                )}
              </div>
            </div>

            {/* Row: Price + Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="product-price" className="block text-sm font-medium text-charcoal mb-1.5">
                  Price (₹) *
                </label>
                <input
                  id="product-price"
                  type="number"
                  placeholder="299"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm bg-white ${
                    errors.price ? 'border-red-400' : 'border-gold/20'
                  }`}
                  {...register('price', {
                    required: 'Price is required',
                    min: { value: 1, message: 'Price must be positive' },
                  })}
                />
                {errors.price && (
                  <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="product-desc" className="block text-sm font-medium text-charcoal mb-1.5">
                  Description
                </label>
                <input
                  id="product-desc"
                  type="text"
                  placeholder="Short description (optional)"
                  className="w-full px-4 py-2.5 rounded-xl border border-gold/20 text-sm bg-white"
                  {...register('description')}
                />
              </div>
            </div>

            {/* Image Upload */}
            <ImageUploader
              onUpload={handleImageUpload}
              uploading={uploading}
              setUploading={setUploading}
            />

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting || uploading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-white font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Adding...' : '✨ Add Product'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
