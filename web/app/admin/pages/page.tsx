'use client';

import { useEffect, useState } from 'react';
import { apiClient, ApiError } from '@/lib/api-client';
import type { SitePage } from '@/types/listing';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Modal } from '@/components/ui/modal';

export default function AdminPagesPage() {
  const [pages, setPages] = useState<SitePage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SitePage | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ slug: '', title_en: '', title_si: '', title_ta: '', body_en: '', body_si: '', body_ta: '' });

  const load = () => {
    setLoading(true);
    apiClient.admin.getSitePages()
      .then((res) => setPages(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ slug: '', title_en: '', title_si: '', title_ta: '', body_en: '', body_si: '', body_ta: '' });
    setCreating(true);
  };

  const openEdit = (p: SitePage) => {
    setForm({
      slug: p.slug,
      title_en: p.title?.en ?? '',
      title_si: p.title?.si ?? '',
      title_ta: p.title?.ta ?? '',
      body_en: p.body?.en ?? '',
      body_si: p.body?.si ?? '',
      body_ta: p.body?.ta ?? '',
    });
    setEditing(p);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      slug: form.slug,
      title: { en: form.title_en, si: form.title_si, ta: form.title_ta },
      body: { en: form.body_en, si: form.body_si, ta: form.body_ta },
    };
    try {
      if (editing) {
        await apiClient.admin.updateSitePage(editing.id, payload);
      } else {
        await apiClient.admin.createSitePage(payload);
      }
      setCreating(false);
      setEditing(null);
      load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this page?')) return;
    await apiClient.admin.deleteSitePage(id);
    load();
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const isOpen = creating || !!editing;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Site Pages</h1>
        <Button onClick={openCreate}>+ New Page</Button>
      </div>

      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {pages.map((p) => (
            <Card key={p.id}>
              <CardBody>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{p.title?.en ?? p.slug}</p>
                    <p className="text-sm text-[var(--color-muted)]">/{p.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(p)}>Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(p.id)}>Delete</Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {isOpen && (
        <Modal title={editing ? 'Edit Page' : 'Create Page'} onClose={() => { setCreating(false); setEditing(null); }}>
          <div className="space-y-4">
            <Input label="Slug" value={form.slug} onChange={set('slug')} placeholder="about-us" disabled={!!editing} />
            <Input label="Title (EN)" value={form.title_en} onChange={set('title_en')} />
            <Input label="Title (SI)" value={form.title_si} onChange={set('title_si')} />
            <Input label="Title (TA)" value={form.title_ta} onChange={set('title_ta')} />
            <div>
              <label className="mb-1.5 block text-sm font-medium">Body (EN)</label>
              <textarea value={form.body_en} onChange={set('body_en')} rows={4} className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Body (SI)</label>
              <textarea value={form.body_si} onChange={set('body_si')} rows={4} className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Body (TA)</label>
              <textarea value={form.body_ta} onChange={set('body_ta')} rows={4} className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm" />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleSave} isLoading={saving}>{editing ? 'Update' : 'Create'}</Button>
              <Button variant="outline" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
