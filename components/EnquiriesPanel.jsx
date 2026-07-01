'use client';

import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function EnquiriesPanel() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEnquiries = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setEnquiries(data);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    // Optimistic UI update
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
    );

    if (isSupabaseConfigured) {
      await supabase
        .from('enquiries')
        .update({ status: newStatus })
        .eq('id', id);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this enquiry?')) return;

    setEnquiries((prev) => prev.filter((e) => e.id !== id));

    if (isSupabaseConfigured) {
      await supabase.from('enquiries').delete().eq('id', id);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-charcoal/10 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-charcoal/10 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-charcoal">Customer Enquiries</h2>
          <p className="text-sm text-charcoal-light mt-1">
            View customer contact details and call them directly to confirm orders.
          </p>
        </div>
        <button
          onClick={fetchEnquiries}
          className="px-4 py-2 text-sm font-medium bg-charcoal/5 hover:bg-charcoal/10 rounded-xl transition-colors flex items-center gap-1.5"
        >
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-charcoal-light">
          Loading enquiries...
        </div>
      ) : enquiries.length === 0 ? (
        <div className="p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <h3 className="text-lg font-semibold text-charcoal">No Enquiries Yet</h3>
          <p className="text-sm text-charcoal-light mt-1 max-w-md mx-auto">
            When customers click &quot;Enquire Now&quot; and submit their phone number on your website, they will appear here instantly!
          </p>
        </div>
      ) : (
        <div>
          {/* Mobile Card List View (< md) */}
          <div className="block md:hidden divide-y divide-charcoal/10">
            {enquiries.map((enq) => (
              <div key={enq.id} className="p-4 space-y-3 bg-white/50 hover:bg-white transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-charcoal text-base">
                    {enq.customer_name}
                  </div>
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
                      enq.status === 'contacted'
                        ? 'bg-green-100 text-green-800 border border-green-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse'
                    }`}
                  >
                    {enq.status === 'contacted' ? '✓ Contacted' : '🔥 New Lead'}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 text-sm">
                  <div className="flex items-center justify-between text-charcoal/80">
                    <span className="text-xs text-charcoal-light uppercase font-semibold">Phone:</span>
                    <a
                      href={`tel:${enq.customer_phone}`}
                      className="inline-flex items-center gap-1 font-bold text-rose hover:underline"
                    >
                      <span>📞</span> {enq.customer_phone}
                    </a>
                  </div>
                  <div className="flex items-center justify-between text-charcoal/80">
                    <span className="text-xs text-charcoal-light uppercase font-semibold">Product:</span>
                    <span className="font-medium text-right">
                      {enq.product_name} <span className="text-gold-dark font-bold">(₹{enq.product_price})</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-charcoal/80">
                    <span className="text-xs text-charcoal-light uppercase font-semibold">Date:</span>
                    <span className="text-xs text-charcoal-light">
                      {new Date(enq.created_at).toLocaleDateString()}{' '}
                      {new Date(enq.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2 border-t border-charcoal/5">
                  {enq.status === 'new' ? (
                    <button
                      onClick={() => handleStatusChange(enq.id, 'contacted')}
                      className="flex-1 py-2 px-3 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                    >
                      ✓ Mark Contacted
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(enq.id, 'new')}
                      className="flex-1 py-2 px-3 bg-charcoal/10 hover:bg-charcoal/20 text-charcoal rounded-xl text-xs font-medium transition-colors"
                    >
                      Mark New
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(enq.id)}
                    className="p-2 text-charcoal/40 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    title="Delete enquiry"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-charcoal/5 border-b border-charcoal/10 text-xs font-semibold text-charcoal uppercase tracking-wider">
                  <th className="py-4 px-6">Customer</th>
                  <th className="py-4 px-6">Phone Number</th>
                  <th className="py-4 px-6">Product Enquired</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/10 text-sm">
                {enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-charcoal/[0.02] transition-colors">
                    <td className="py-4 px-6 font-medium text-charcoal">
                      {enq.customer_name}
                    </td>
                    <td className="py-4 px-6">
                      <a
                        href={`tel:${enq.customer_phone}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-rose hover:underline"
                      >
                        <span>📞</span> {enq.customer_phone}
                      </a>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-charcoal">{enq.product_name}</div>
                      <div className="text-xs text-gold-dark font-semibold">₹{enq.product_price}</div>
                    </td>
                    <td className="py-4 px-6 text-charcoal-light text-xs">
                      {new Date(enq.created_at).toLocaleDateString()}{' '}
                      {new Date(enq.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                          enq.status === 'contacted'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {enq.status === 'contacted' ? 'Contacted' : 'New Lead'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      {enq.status === 'new' ? (
                        <button
                          onClick={() => handleStatusChange(enq.id, 'contacted')}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                          Mark Contacted
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStatusChange(enq.id, 'new')}
                          className="px-3 py-1 bg-charcoal/10 hover:bg-charcoal/20 text-charcoal rounded-lg text-xs font-medium transition-colors"
                        >
                          Mark New
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(enq.id)}
                        className="p-1.5 text-charcoal/40 hover:text-red-500 rounded-lg transition-colors"
                        title="Delete enquiry"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
