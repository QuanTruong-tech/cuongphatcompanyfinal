import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, ArrowLeft, Upload, Image, Search } from 'lucide-react';
import { createSlug } from '../lib/posts';
import { uploadLandingImage } from '../lib/landingMedia';
import { landingConfigs } from './landingConfigs';
import './landing-content-admin.css';

function readableError(error) {
  return error?.code === '23505' ? 'Đường dẫn slug đã tồn tại. Hãy chọn đường dẫn khác.' : error?.message || 'Có lỗi xảy ra.';
}

function safeImageUrl(value) {
  if (!value?.trim()) return '';
  try {
    const url = new URL(value.trim());
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

function ListPage({ config, kind }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    config.api.list().then(data => {
      if (!ignore) { setItems(data); setError(''); }
    }).catch(err => {
      if (!ignore) setError(readableError(err));
    }).finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [config, reload]);

  async function toggle(item) {
    if (pending) return;
    setPending(item.id);
    setError('');
    try {
      const updated = await config.api.save({ is_active: !item.is_active }, item.id);
      setItems(previous => previous.map(row => row.id === item.id ? updated : row));
    } catch (err) { setError(readableError(err)); }
    finally { setPending(null); }
  }

  async function remove(item) {
    if (pending || !window.confirm('Xóa “' + item[config.nameKey] + '”? Không thể hoàn tác. Ảnh trong thư viện sẽ được giữ lại.')) return;
    setPending(item.id);
    setError('');
    try {
      await config.api.remove(item.id);
      setItems(previous => previous.filter(row => row.id !== item.id));
    } catch (err) { setError(readableError(err)); }
    finally { setPending(null); }
  }

  const visible = items.filter(item =>
    (filter === 'all' || (filter === 'active' ? item.is_active : !item.is_active))
    && [item[config.nameKey], item.category, item.brand].some(value =>
      String(value ?? '').toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi')))
  );

  return (
    <div className="cp-lc">
      <div className="cp-lc-heading">
        <div><h1>{config.title}</h1><p>Quản lý nội dung xuất hiện trên website.</p></div>
        <Link className="cp-lc-primary" to={config.base + '/new'}><Plus size={18}/> Thêm mới</Link>
      </div>
      {error && <div className="cp-lc-error" role="alert">{error}</div>}
      <div className="cp-lc-stats">
        <div><span>Tổng số</span><strong>{items.length}</strong></div>
        <div><span>Công khai</span><strong>{items.filter(row => row.is_active).length}</strong></div>
        <div><span>Bản nháp / ẩn</span><strong>{items.filter(row => !row.is_active).length}</strong></div>
      </div>
      <section className="cp-lc-panel">
        <div className="cp-lc-toolbar">
          <label className="cp-lc-search"><Search size={18}/><input aria-label="Tìm kiếm nội dung" value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm theo tên, danh mục..."/></label>
          <select aria-label="Lọc trạng thái" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">Tất cả trạng thái</option><option value="active">Công khai</option><option value="draft">Bản nháp / ẩn</option>
          </select>
          <button type="button" className="cp-lc-secondary" disabled={loading || !!pending} onClick={() => {setLoading(true); setReload(v => v + 1);}}>Tải lại</button>
        </div>
        {loading ? <p role="status">Đang tải dữ liệu...</p> : !visible.length ? <p>{search || filter !== 'all' ? 'Không tìm thấy nội dung phù hợp.' : 'Chưa có nội dung. Hãy thêm mới.'}</p> :
          <div className="cp-lc-table-wrap"><table className="cp-lc-table">
            <thead><tr><th>Nội dung</th><th>Thứ tự</th><th>Trạng thái</th>{kind === 'equipment' && <th>Nổi bật</th>}<th>Thao tác</th></tr></thead>
            <tbody>{visible.map(row => <tr key={row.id}>
              <td><div className="cp-lc-item">
                {safeImageUrl(row.image_url) ? <img src={safeImageUrl(row.image_url)} alt={row.image_alt || ''} loading="lazy"/> : <span className="cp-lc-placeholder"><Image size={21}/></span>}
                <div><strong>{row[config.nameKey]}</strong>{row.is_reference && <small>Tham khảo</small>}{row.category && <small>{row.category}</small>}</div>
              </div></td><td>{row.sort_order}</td>
              <td><span className={'cp-lc-badge ' + (row.is_active ? 'is-active' : '')}>{row.is_active ? 'Công khai' : 'Bản nháp / ẩn'}</span></td>
              {kind === 'equipment' && <td>{row.is_featured ? 'Có' : 'Không'}</td>}
              <td><div className="cp-lc-actions">
                <Link className="cp-lc-secondary" to={config.base + '/' + row.id + '/edit'}><Pencil size={15}/> Sửa</Link>
                <button type="button" className="cp-lc-secondary" disabled={!!pending} onClick={() => toggle(row)}>{row.is_active ? 'Ẩn' : 'Công khai'}</button>
                <button type="button" className="cp-lc-danger" disabled={!!pending} onClick={() => remove(row)}><Trash2 size={15}/> Xóa</button>
              </div></td>
            </tr>)}</tbody>
          </table></div>}
      </section>
    </div>
  );
}

function initialValues(config, row) {
  const data = { is_active: false, is_reference: true, is_featured: false };
  for (const field of config.fields) {
    if (field.type === 'specs') {
      data[field.key] = JSON.stringify(row?.[field.key] ?? {}, null, 2);
    } else {
      data[field.key] = row?.[field.key] ?? (field.type === 'number' ? 0 : field.type === 'select' ? field.options[0] : '');
    }
  }
  for (const key of ['is_active', 'is_reference', 'is_featured']) {
    if (row?.[key] !== undefined) data[key] = row[key];
  }
  return data;
}

function Editor({ config, kind, id, row }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(() => initialValues(config, row));
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  function set(key, value) {
    setValues(prev => ({ ...prev, [key]: value }));
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || uploading || saving) return;
    setUploading(true); setError('');
    try { set('image_url', await uploadLandingImage(file, kind)); }
    catch (err) { setError(readableError(err)); }
    finally { setUploading(false); }
  }

  async function submit(event) {
    event.preventDefault();
    if (uploading || saving) return;
    setError('');
    try {
      const payload = { ...values };
      for (const field of config.fields) {
        if (typeof payload[field.key] === 'string') payload[field.key] = payload[field.key].trim();
        if (field.required && !payload[field.key]) throw new Error('Vui lòng nhập ' + field.label.toLowerCase() + '.');
      }
      if (payload.image_url && !safeImageUrl(payload.image_url)) throw new Error('URL ảnh phải là đường dẫn HTTP hoặc HTTPS hợp lệ.');
      if (payload.image_url) payload.image_url = safeImageUrl(payload.image_url);
      payload.sort_order = Number(payload.sort_order);
      if (!Number.isInteger(payload.sort_order) || payload.sort_order < 0 || payload.sort_order > 2147483647) throw new Error('Thứ tự phải là số nguyên không âm hợp lệ.');
      if (kind === 'equipment') {
        payload.slug = createSlug(payload.slug || payload.name);
        if (!payload.slug) throw new Error('Slug không hợp lệ.');
        try { payload.specifications = JSON.parse(payload.specifications || '{}'); }
        catch { throw new Error('Thông số kỹ thuật phải là JSON hợp lệ.'); }
        if (!payload.specifications || typeof payload.specifications !== 'object' || Array.isArray(payload.specifications)) throw new Error('Thông số phải là đối tượng JSON, ví dụ {"Công suất":"1200W"}.');
      } else { delete payload.is_featured; }
      setSaving(true);
      await config.api.save(payload, id);
      navigate(config.base, { replace: true });
    } catch (err) { setError(readableError(err)); }
    finally { setSaving(false); }
  }

  return <div className="cp-lc">
    <Link className="cp-lc-back" to={config.base}><ArrowLeft size={17}/> Quay lại danh sách</Link>
    <div className="cp-lc-heading"><div><h1>{id ? 'Chỉnh sửa' : 'Thêm mới'} · {config.title}</h1><p>Điền nội dung và chọn trạng thái hiển thị.</p></div></div>
    {error && <div className="cp-lc-error" role="alert">{error}</div>}
    <form onSubmit={submit} className="cp-lc-form">
      <section className="cp-lc-panel cp-lc-fields">
      {config.fields.map(field => {
        const inputId = 'cp-lc-' + field.key;
        return <div key={field.key} className={'cp-lc-field ' + (['textarea','specs','image'].includes(field.type) ? 'cp-lc-wide' : '')}>
          <label htmlFor={inputId}>{field.label}{field.required ? ' *' : ''}</label>
          {field.type === 'image' ? <>
            {safeImageUrl(values.image_url) && <img className="cp-lc-preview" src={safeImageUrl(values.image_url)} alt={values.image_alt || 'Ảnh xem trước'}/>}
            <input id={inputId} type="url" value={values.image_url} onChange={e => set('image_url', e.target.value)} placeholder="https://..." disabled={saving || uploading} required={field.required}/>
            <label className="cp-lc-upload"><Upload size={18}/>{uploading ? 'Đang tải ảnh...' : 'Tải ảnh lên (JPG, PNG, WebP, tối đa 5 MB)'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={saving || uploading}/></label>
            <small>Có thể dán URL từ Thư viện ảnh. Chỉ tải ảnh được phép công khai.</small>
          </> : field.type === 'textarea' || field.type === 'specs' ?
            <textarea id={inputId} rows={field.type === 'specs' ? 5 : 4} value={values[field.key]} onChange={e => set(field.key, e.target.value)} required={field.required} disabled={saving}/>
          : field.type === 'select' ? <select id={inputId} value={values[field.key]} onChange={e => set(field.key, e.target.value)} disabled={saving}>
            {!field.options.includes(values[field.key]) && <option value={values[field.key]}>{values[field.key]}</option>}
            {field.options.map(option => <option key={option}>{option}</option>)}
          </select> : <input id={inputId} type={field.type === 'number' ? 'number' : 'text'} min={field.type === 'number' ? 0 : undefined} step={field.type === 'number' ? 1 : undefined} value={values[field.key]} onChange={e => set(field.key, e.target.value)} required={field.required} disabled={saving}/>}
          {field.hint && <small>{field.hint}</small>}
          {field.type === 'specs' && <small>Ví dụ: {'{"Công suất":"1200W", "Dung tích":"30L"}'}. Chỉ điền thông số đã xác nhận.</small>}
        </div>;
      })}
      </section>
      <section className="cp-lc-panel cp-lc-publish">
        <h2>Hiển thị</h2>
        <label><input type="checkbox" checked={!!values.is_active} onChange={e => set('is_active', e.target.checked)} disabled={saving}/> Công khai trên website</label>
        <label><input type="checkbox" checked={!!values.is_reference} onChange={e => set('is_reference', e.target.checked)} disabled={saving}/> Nội dung / hình ảnh mang tính tham khảo</label>
        {kind === 'equipment' && <label><input type="checkbox" checked={!!values.is_featured} onChange={e => set('is_featured', e.target.checked)} disabled={saving}/> Hiển thị nổi bật trên trang chủ khi công khai</label>}
        <p>Ảnh tải lên Storage công khai có thể được mở bằng URL kể cả khi nội dung đang ẩn.</p>
        <button type="submit" className="cp-lc-primary" disabled={saving || uploading}>{saving ? 'Đang lưu...' : 'Lưu nội dung'}</button>
        <Link className="cp-lc-secondary" to={config.base}>Hủy</Link>
      </section>
    </form>
  </div>;
}

function EditPage({ config, kind, id }) {
  const [state, setState] = useState({ row: null, loading: Boolean(id), error: '' });
  useEffect(() => {
    if (!id) return;
    let ignore = false;
    config.api.get(id).then(row => {
      if (!ignore) setState({ row, loading: false, error: '' });
    }).catch(err => {
      if (!ignore) setState({ row: null, loading: false, error: readableError(err) });
    });
    return () => { ignore = true; };
  }, [config, id]);
  if (state.loading) return <p role="status">Đang tải nội dung...</p>;
  if (state.error) return <div className="cp-lc"><p role="alert">{state.error}</p><Link to={config.base}>Quay lại danh sách</Link></div>;
  return <Editor config={config} kind={kind} id={id} row={state.row}/>;
}

export default function LandingContentAdmin({ kind, mode = 'list' }) {
  const config = landingConfigs[kind];
  const { id } = useParams();
  return mode === 'form' ? <EditPage key={kind + ':' + (id || 'new')} config={config} kind={kind} id={id}/> : <ListPage key={kind} config={config} kind={kind}/>;
}
