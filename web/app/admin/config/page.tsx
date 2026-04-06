'use client';

import { useEffect, useState } from 'react';
import { apiClient, ApiError } from '@/lib/api-client';
import type { PlatformConfig } from '@/types/listing';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export default function AdminConfigPage() {
  const [configs, setConfigs] = useState<PlatformConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState<number | null>(null);

  useEffect(() => {
    apiClient.admin.getConfigs()
      .then((res) => setConfigs(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (config: PlatformConfig) => {
    setSaving(config.id);
    try {
      await apiClient.admin.updateConfig(config.id, { value: editing[config.id] ?? config.value });
      setConfigs((prev) =>
        prev.map((c) => (c.id === config.id ? { ...c, value: editing[config.id] ?? c.value } : c))
      );
      setEditing((prev) => {
        const next = { ...prev };
        delete next[config.id];
        return next;
      });
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed to save');
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Platform Configuration</h1>

      <div className="space-y-4">
        {configs.map((c) => {
          const isEditing = c.id in editing;
          return (
            <Card key={c.id}>
              <CardBody>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-semibold">{c.key}</p>
                    {c.description && <p className="mt-0.5 text-xs text-[var(--color-muted)]">{c.description}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <input
                          className="w-56 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-1.5 text-sm outline-none focus:border-[var(--color-primary)]"
                          value={editing[c.id]}
                          onChange={(e) => setEditing((prev) => ({ ...prev, [c.id]: e.target.value }))}
                        />
                        <Button size="sm" isLoading={saving === c.id} onClick={() => handleSave(c)}>Save</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditing((prev) => { const next = { ...prev }; delete next[c.id]; return next; })}>Cancel</Button>
                      </>
                    ) : (
                      <>
                        <code className="rounded bg-[var(--color-surface)] px-2 py-1 text-sm">{c.value}</code>
                        <Button size="sm" variant="outline" onClick={() => setEditing((prev) => ({ ...prev, [c.id]: c.value }))}>Edit</Button>
                      </>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
