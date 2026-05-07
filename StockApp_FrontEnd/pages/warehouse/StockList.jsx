import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useWindowSize } from '../../hooks/useWindowSize';

// ── FormFields MUST be outside StockList — never inside ──────────────────────
const FormFields = ({ f, setF, preview, onImageChange, isEdit }) => {
  const { isMobile } = useWindowSize();
  return (
    <>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
        gap: '12px',
      }}>
        <div>
          <label style={S.lbl}>Product Name *</label>
          <input
            style={S.input}
            value={f.name}
            required
            placeholder="e.g. Laptop Dell"
            onChange={e => setF({ ...f, name: e.target.value })}
          />
        </div>
        <div>
          <label style={S.lbl}>SKU</label>
          <input
            style={S.input}
            value={f.sku}
            placeholder="e.g. DELL-001"
            onChange={e => setF({ ...f, sku: e.target.value })}
          />
        </div>
        <div>
          <label style={S.lbl}>Category</label>
          <input
            style={S.input}
            value={f.category}
            placeholder="e.g. Electronics"
            onChange={e => setF({ ...f, category: e.target.value })}
          />
        </div>
        <div>
          <label style={S.lbl}>Low Stock Threshold</label>
          <input
            style={S.input}
            type="number"
            min="0"
            value={f.threshold}
            onChange={e => setF({ ...f, threshold: e.target.value })}
          />
        </div>
      </div>

      <label style={S.lbl}>Description</label>
      <textarea
        style={{ ...S.input, height: '70px', resize: 'vertical' }}
        value={f.description}
        placeholder="Product description..."
        onChange={e => setF({ ...f, description: e.target.value })}
      />

      <label style={S.lbl}>Product Image</label>
      {preview && (
        <img
          src={preview}
          alt="preview"
          style={{
            width: '80px', height: '80px', objectFit: 'cover',
            borderRadius: '8px', marginBottom: '8px', display: 'block',
          }}
        />
      )}
      <input
        type="file"
        accept="image/*"
        style={S.fileInput}
        onChange={onImageChange}
      />
    </>
  );
};

// ── Shared styles object — also outside component ────────────────────────────
const S = {
  topRow:   { display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: '20px' },
  heading:  { color: '#1e3a5f', fontSize: '22px', margin: 0 },
  newBtn:   { background: '#4f46e5', color: '#fff', border: 'none',
              padding: '10px 16px', borderRadius: '8px', cursor: 'pointer',
              fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap' },
  card:     { background: '#fff', borderRadius: '10px', padding: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '16px' },
  sub:      { color: '#1e3a5f', fontSize: '16px', marginBottom: '14px' },
  lbl:      { display: 'block', color: '#64748b', fontSize: '13px',
              fontWeight: '600', marginBottom: '4px', marginTop: '10px' },
  input:    { width: '100%', padding: '10px', borderRadius: '8px',
              border: '1px solid #e2e8f0', fontSize: '14px',
              marginBottom: '2px', boxSizing: 'border-box' },
  fileInput:{ width: '100%', padding: '8px', borderRadius: '8px',
              border: '1px dashed #94a3b8', fontSize: '13px',
              background: '#f8fafc', cursor: 'pointer',
              boxSizing: 'border-box', marginBottom: '4px' },
  submitBtn:{ flex: 1, padding: '11px', background: '#4f46e5', color: '#fff',
              border: 'none', borderRadius: '8px', fontSize: '14px',
              fontWeight: '600', cursor: 'pointer' },
  cancelBtn:{ padding: '11px 20px', background: '#f1f5f9', color: '#334155',
              border: '1px solid #e2e8f0', borderRadius: '8px',
              fontSize: '14px', cursor: 'pointer' },
  closeBtn: { background: '#f1f5f9', border: 'none', padding: '6px 12px',
              borderRadius: '6px', cursor: 'pointer', fontSize: '13px',
              color: '#64748b', flexShrink: 0 },
  table:    { width: '100%', borderCollapse: 'collapse' },
  thead:    { background: '#f8fafc' },
  th:       { padding: '10px 12px', textAlign: 'left', fontSize: '12px',
              color: '#64748b', borderBottom: '1px solid #e2e8f0' },
  tr:       { borderBottom: '1px solid #f1f5f9' },
  td:       { padding: '10px 12px', fontSize: '13px', color: '#334155' },
  editBtn:  { background: '#eef2ff', color: '#4f46e5', border: 'none',
              padding: '5px 10px', borderRadius: '6px', cursor: 'pointer',
              fontSize: '12px', fontWeight: '600' },
  delBtn:   { background: '#fee2e2', color: '#b91c1c', border: 'none',
              padding: '5px 10px', borderRadius: '6px', cursor: 'pointer',
              fontSize: '12px' },
  statBox:  { background: '#f8fafc', borderRadius: '6px', padding: '6px 8px' },
  statKey:  { display: 'block', color: '#94a3b8', fontSize: '11px',
              fontWeight: '600', textTransform: 'uppercase' },
  statVal:  { display: 'block', fontWeight: '700', fontSize: '16px',
              color: '#334155' },
  pageBtn:  { padding: '7px 14px', border: '1px solid #e2e8f0',
              borderRadius: '8px', cursor: 'pointer',
              background: '#fff', fontSize: '13px' },
  empty:    { color: '#94a3b8', textAlign: 'center', padding: '32px',
              fontSize: '14px' },
  err:      { color: '#e24b4a', fontSize: '13px', padding: '8px',
              background: '#fff5f5', borderRadius: '6px', marginTop: '8px' },
  ok:       { color: '#0f6e56', fontSize: '13px', padding: '8px',
              background: '#f0fdf4', borderRadius: '6px',
              marginBottom: '12px' },
};

// ── StockList component ───────────────────────────────────────────────────────
const StockList = () => {
  const { hasPermission }   = useAuth();
  const { isMobile }        = useWindowSize();

  const canAdd    = hasPermission('add_stock');
  const canEdit   = hasPermission('edit_stock');
  const canDelete = hasPermission('delete_stock');

  const [data, setData]         = useState({ items: [], total: 0 });
  const [search, setSearch]     = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [page, setPage]         = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const [form, setForm]     = useState({
    name: '', sku: '', description: '', threshold: 10, category: ''
  });
  const [editForm, setEditForm] = useState({
    name: '', sku: '', description: '', threshold: 10, category: ''
  });

  const [image, setImage]           = useState(null);
  const [editImage, setEditImage]   = useState(null);
  const [preview, setPreview]       = useState(null);
  const [editPreview, setEditPreview] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [editError, setEditError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadProducts = () => {
    API.get('/stock', { params: { search, category, page, limit: 20 } })
      .then(r => {
        const d = r.data;
        setData({
          items: Array.isArray(d) ? d : d?.items || [],
          total: d?.total || 0,
        });
      }).catch(() => {});
  };

  useEffect(() => {
    API.get('/stock/categories')
      .then(r => setCategories(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  useEffect(() => { loadProducts(); }, [search, category, page]);

  const loadDetail = async (id) => {
    try {
      const res = await API.get(`/stock/${id}`);
      setSelectedProduct(res.data);
    } catch {}
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
    setImage(file);
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setEditPreview(reader.result);
    reader.readAsDataURL(file);
    setEditImage(file);
  };

  const handleCreate = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      if (image) fd.append('image', image);
      await API.post('/stock', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSuccess('Product created!');
      setForm({ name: '', sku: '', description: '', threshold: 10, category: '' });
      setImage(null); setPreview(null); setShowForm(false);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create.');
    } finally { setLoading(false); }
  };

  const openEdit = (e, p) => {
    e.stopPropagation();
    setEditProduct(p);
    setEditForm({
      name: p.name || '', sku: p.sku || '',
      description: p.description || '',
      threshold: p.threshold || 10,
      category: p.category || '',
    });
    setEditImage(null);
    setEditPreview(p.imageBase64 || null);
    setShowEdit(true); setEditError('');
  };

  const handleEdit = async (e) => {
    e.preventDefault(); setEditError(''); setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => fd.append(k, v));
      if (editImage) fd.append('image', editImage);
      await API.put(`/stock/${editProduct.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowEdit(false); setEditProduct(null);
      setSelectedProduct(null); loadProducts();
    } catch (err) {
      setEditError(err.response?.data?.error || 'Failed to update.');
    } finally { setLoading(false); }
  };

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!canDelete) { alert('No permission to delete.'); return; }
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await API.delete(`/stock/${id}`);
      setSelectedProduct(null); loadProducts();
      setSuccess(`"${name}" deleted.`);
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) { alert(err.response?.data?.error || 'Delete failed.'); }
  };

  const totalPages = Math.ceil(data.total / 20) || 1;

  const statusBadge = (qty, threshold) => {
    if (qty === 0)         return { label: 'Out of Stock', bg: '#fee2e2', color: '#b91c1c' };
    if (qty <= threshold)  return { label: 'Low Stock',    bg: '#fef3c7', color: '#92400e' };
    return                        { label: 'In Stock',     bg: '#dcfce7', color: '#166534' };
  };

  return (
    <div>
      <div style={S.topRow}>
        <h2 style={S.heading}>Stock List</h2>
        {canAdd && (
          <button style={S.newBtn}
            onClick={() => {
              setShowForm(!showForm);
              setShowEdit(false);
              setSelectedProduct(null);
            }}>
            {showForm ? '← Back' : '+ Add Product'}
          </button>
        )}
      </div>

      {success && <p style={S.ok}>{success}</p>}

      {/* ── Create Form ── */}
      {showForm && canAdd && (
        <div style={S.card}>
          <h3 style={S.sub}>Add New Product</h3>
          <form onSubmit={handleCreate}>
            {/* FormFields is defined OUTSIDE — no remount on rerender */}
            <FormFields
              f={form}
              setF={setForm}
              preview={preview}
              onImageChange={handleImageChange}
              isEdit={false}
            />
            {error && <p style={S.err}>{error}</p>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              <button type="submit" style={S.submitBtn} disabled={loading}>
                {loading ? 'Creating...' : 'Create Product'}
              </button>
              <button type="button" style={S.cancelBtn}
                onClick={() => { setShowForm(false); setError(''); }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Edit Form ── */}
      {showEdit && editProduct && canEdit && (
        <div style={{ ...S.card, border: '2px solid #0f6e56' }}>
          <h3 style={{ ...S.sub, color: '#0f6e56' }}>
            Edit: {editProduct.name}
          </h3>
          <form onSubmit={handleEdit}>
            <FormFields
              f={editForm}
              setF={setEditForm}
              preview={editPreview}
              onImageChange={handleEditImageChange}
              isEdit={true}
            />
            {editError && <p style={S.err}>{editError}</p>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              <button type="submit"
                style={{ ...S.submitBtn, background: '#0f6e56' }}
                disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" style={S.cancelBtn}
                onClick={() => { setShowEdit(false); setEditProduct(null); }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Product Detail ── */}
      {selectedProduct && !showForm && !showEdit && (
        <div style={{ ...S.card, border: '2px solid #4f46e5' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between',
                        alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ ...S.sub, margin: 0 }}>{selectedProduct.name}</h3>
            <button style={S.closeBtn}
              onClick={() => setSelectedProduct(null)}>✕</button>
          </div>
          <div style={{
            display: 'flex', gap: '20px',
            flexDirection: isMobile ? 'column' : 'row',
          }}>
            <div style={{
              width: isMobile ? '100%' : '180px',
              height: isMobile ? '200px' : '180px',
              borderRadius: '10px', overflow: 'hidden',
              border: '1px solid #e2e8f0', flexShrink: 0,
              background: '#f8fafc', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              {selectedProduct.imageBase64
                ? <img src={selectedProduct.imageBase64}
                    alt={selectedProduct.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                : <span style={{ color: '#94a3b8', fontSize: '13px' }}>No Image</span>
              }
            </div>
            <div style={{ flex: 1 }}>
              {[
                ['SKU',           selectedProduct.sku || '—'],
                ['Category',      selectedProduct.category || '—'],
                ['Current Stock', selectedProduct.quantity ?? 0],
                ['Min Threshold', selectedProduct.threshold],
                ['Description',   selectedProduct.description || '—'],
              ].map(([k, v]) => (
                <div key={k} style={{
                  display: 'flex', justifyContent: 'space-between',
                  padding: '8px 0', borderBottom: '1px solid #f1f5f9',
                }}>
                  <span style={{ color: '#64748b', fontSize: '13px',
                                  fontWeight: '600' }}>{k}</span>
                  <span style={{
                    color: k === 'Current Stock'
                      ? (v <= selectedProduct.threshold ? '#e24b4a' : '#0f6e56')
                      : '#334155',
                    fontWeight: k === 'Current Stock' ? '700' : '400',
                    fontSize: k === 'Current Stock' ? '18px' : '14px',
                  }}>{v}</span>
                </div>
              ))}
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                {canEdit && (
                  <button style={{ ...S.editBtn, flex: 1, padding: '10px' }}
                    onClick={e => openEdit(e, selectedProduct)}>
                    Edit Product
                  </button>
                )}
                {canDelete && (
                  <button
                    style={{ ...S.delBtn, flex: 1, padding: '10px' }}
                    onClick={e => handleDelete(e, selectedProduct.id,
                                               selectedProduct.name)}>
                    Delete Product
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Filters + Table ── */}
      {!showForm && !showEdit && (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr auto',
            gap: '10px', marginBottom: '14px',
          }}>
            <input style={{ ...S.input, margin: 0 }}
              placeholder="Search by name or SKU..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}/>
            <select style={{ ...S.input, margin: 0,
                             width: isMobile ? '100%' : 'auto' }}
              value={category}
              onChange={e => { setCategory(e.target.value); setPage(1); }}>
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div style={S.card}>
            {data.items.length === 0
              ? <p style={S.empty}>No products found.</p>
              : isMobile
                ? (
                  <div style={{ display: 'flex', flexDirection: 'column',
                                gap: '12px' }}>
                    {data.items.map(p => {
                      const st = statusBadge(p.quantity ?? 0, p.threshold);
                      return (
                        <div key={p.id}
                          style={{ padding: '14px', borderRadius: '10px',
                                   border: '1px solid #e2e8f0', cursor: 'pointer',
                                   background: '#fff' }}
                          onClick={() => loadDetail(p.id)}>
                          <div style={{ display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        marginBottom: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center',
                                          gap: '10px' }}>
                              <div style={{ width: '40px', height: '40px',
                                            background: '#eef2ff', borderRadius: '6px',
                                            display: 'flex', alignItems: 'center',
                                            justifyContent: 'center', fontSize: '18px',
                                            flexShrink: 0 }}>
                                {p.hasImage ? '📷' : '📦'}
                              </div>
                              <div>
                                <p style={{ fontWeight: '700', color: '#1e3a5f',
                                            margin: 0, fontSize: '14px' }}>
                                  {p.name}
                                </p>
                                <p style={{ color: '#94a3b8', fontSize: '12px',
                                            margin: 0 }}>
                                  {p.sku || 'No SKU'} · {p.category || 'No category'}
                                </p>
                              </div>
                            </div>
                            <span style={{ padding: '3px 8px', borderRadius: '8px',
                                           fontSize: '11px', fontWeight: '600',
                                           background: st.bg, color: st.color,
                                           flexShrink: 0 }}>
                              {st.label}
                            </span>
                          </div>
                          <div style={{ display: 'grid',
                                        gridTemplateColumns: '1fr 1fr 1fr',
                                        gap: '8px' }}>
                            <div style={S.statBox}>
                              <span style={S.statKey}>Stock</span>
                              <span style={{
                                ...S.statVal,
                                color: (p.quantity ?? 0) === 0 ? '#e24b4a'
                                  : (p.quantity ?? 0) <= p.threshold ? '#ba7517'
                                  : '#0f6e56',
                              }}>{p.quantity ?? 0}</span>
                            </div>
                            <div style={S.statBox}>
                              <span style={S.statKey}>Min</span>
                              <span style={S.statVal}>{p.threshold}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center',
                                          justifyContent: 'center', gap: '6px' }}>
                              {canEdit && (
                                <button style={S.editBtn}
                                  onClick={e => openEdit(e, p)}>
                                  Edit
                                </button>
                              )}
                              {canDelete && (
                                <button style={S.delBtn}
                                  onClick={e => handleDelete(e, p.id, p.name)}>
                                  Del
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
                : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ ...S.table, minWidth: '650px' }}>
                      <thead>
                        <tr style={S.thead}>
                          {['Image', 'Name', 'SKU', 'Category',
                            'Stock', 'Threshold', 'Status',
                            (canEdit || canDelete) ? 'Actions' : null
                          ].filter(Boolean).map(h => (
                            <th key={h} style={S.th}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.items.map(p => {
                          const st = statusBadge(p.quantity ?? 0, p.threshold);
                          return (
                            <tr key={p.id}
                              style={{ ...S.tr, cursor: 'pointer' }}
                              onClick={() => loadDetail(p.id)}>
                              <td style={S.td}>
                                <div style={{ width: '36px', height: '36px',
                                              background: '#eef2ff', borderRadius: '6px',
                                              display: 'flex', alignItems: 'center',
                                              justifyContent: 'center' }}>
                                  {p.hasImage ? '📷' : '📦'}
                                </div>
                              </td>
                              <td style={{ ...S.td, fontWeight: '600',
                                            color: '#1e3a5f' }}>{p.name}</td>
                              <td style={S.td}>{p.sku || '—'}</td>
                              <td style={S.td}>{p.category || '—'}</td>
                              <td style={S.td}>
                                <span style={{
                                  fontWeight: '700', fontSize: '16px',
                                  color: (p.quantity ?? 0) === 0 ? '#e24b4a'
                                    : (p.quantity ?? 0) <= p.threshold ? '#ba7517'
                                    : '#0f6e56',
                                }}>{p.quantity ?? 0}</span>
                              </td>
                              <td style={S.td}>{p.threshold}</td>
                              <td style={S.td}>
                                <span style={{ padding: '3px 8px', borderRadius: '8px',
                                               fontSize: '12px', fontWeight: '600',
                                               background: st.bg, color: st.color }}>
                                  {st.label}
                                </span>
                              </td>
                              {(canEdit || canDelete) && (
                                <td style={S.td}
                                  onClick={e => e.stopPropagation()}>
                                  <div style={{ display: 'flex', gap: '6px' }}>
                                    {canEdit && (
                                      <button style={S.editBtn}
                                        onClick={e => openEdit(e, p)}>
                                        Edit
                                      </button>
                                    )}
                                    {canDelete && (
                                      <button style={S.delBtn}
                                        onClick={e => handleDelete(e, p.id, p.name)}>
                                        Delete
                                      </button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
            }

            {data.total > 0 && (
              <>
                <p style={{ color: '#94a3b8', fontSize: '12px',
                             textAlign: 'center', margin: '12px 0 4px' }}>
                  {isMobile
                    ? 'Tap any card to view details'
                    : 'Click any row to view full details and image'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center',
                               alignItems: 'center', gap: '12px',
                               marginTop: '12px' }}>
                  <button style={S.pageBtn} disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}>← Prev</button>
                  <span style={{ color: '#64748b', fontSize: '13px' }}>
                    {page} / {totalPages} ({data.total})
                  </span>
                  <button style={S.pageBtn} disabled={page >= totalPages}
                    onClick={() => setPage(p => p + 1)}>Next →</button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default StockList;