'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { apiClient, ApiError } from '@/lib/api-client';
import type { Category } from '@/types/listing';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ListingFormPage() {
  const router = useRouter();
  const params = useParams();
  const isEdit = params?.id !== undefined;
  const listingId = isEdit ? Number(params.id) : null;

  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    price: '',
    currency: 'LKR',
    address: '',
    city: '',
    district: '',
    latitude: '',
    longitude: '',
    max_guests: '1',
    is_instant_book: false,
    amenities: '',
    rules: '',
    tags: '',
    images: '',
  });

  useEffect(() => {
    apiClient.getCategories().then((res) => setCategories(res.data)).catch(() => {});
    if (isEdit && listingId) {
      apiClient.getListing(listingId).then((res) => {
        const l = res.data;
        setForm({
          title: l.title,
          description: l.description,
          category_id: String(l.category_id ?? ''),
          price: l.price,
          currency: l.currency,
          address: l.address,
          city: l.city,
          district: l.district,
          latitude: l.latitude,
          longitude: l.longitude,
          max_guests: String(l.max_guests),
          is_instant_book: l.is_instant_book,
          amenities: l.amenities?.join(', ') ?? '',
          rules: l.rules?.join(', ') ?? '',
          tags: l.tags?.join(', ') ?? '',
          images: l.images?.join('\n') ?? '',
        });
      });
    }
  }, [isEdit, listingId]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const payload = {
      title: form.title,
      description: form.description,
      category_id: form.category_id ? Number(form.category_id) : null,
      price: form.price,
      currency: form.currency,
      address: form.address,
      city: form.city,
      district: form.district,
      latitude: form.latitude,
      longitude: form.longitude,
      max_guests: Number(form.max_guests),
      is_instant_book: form.is_instant_book,
      amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      rules: form.rules.split(',').map((s) => s.trim()).filter(Boolean),
      tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
      images: form.images.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (isEdit && listingId) {
        await apiClient.updateListing(listingId, payload);
      } else {
        await apiClient.createListing(payload);
      }
      router.push('/provider/listings');
    } catch (err) {
      if (err instanceof ApiError && err.errors) setErrors(err.errors);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{isEdit ? 'Edit Listing' : 'Create Listing'}</h1>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader><h2 className="text-lg font-semibold">Basic Information</h2></CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Title" value={form.title} onChange={set('title')} error={errors.title?.[0]} />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Category</label>
                <select
                  value={form.category_id}
                  onChange={set('category_id')}
                  className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name?.en ?? c.slug}</option>
                  ))}
                </select>
              </div>
              <Input label="Price" type="number" step="0.01" value={form.price} onChange={set('price')} error={errors.price?.[0]} />
              <Input label="Currency" value={form.currency} onChange={set('currency')} />
              <Input label="Max Guests" type="number" min="1" value={form.max_guests} onChange={set('max_guests')} />
              <div className="flex items-center gap-2 self-end">
                <input
                  type="checkbox"
                  id="instant"
                  checked={form.is_instant_book}
                  onChange={(e) => setForm((prev) => ({ ...prev, is_instant_book: e.target.checked }))}
                  className="h-4 w-4"
                />
                <label htmlFor="instant" className="text-sm font-medium">Instant Book</label>
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Description</label>
              <textarea
                value={form.description}
                onChange={set('description')}
                rows={4}
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20"
              />
              {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description[0]}</p>}
            </div>
          </CardBody>
        </Card>

        <Card className="mt-6">
          <CardHeader><h2 className="text-lg font-semibold">Location</h2></CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Address" value={form.address} onChange={set('address')} error={errors.address?.[0]} />
              <Input label="City" value={form.city} onChange={set('city')} error={errors.city?.[0]} />
              <Input label="District" value={form.district} onChange={set('district')} error={errors.district?.[0]} />
              <Input label="Latitude" value={form.latitude} onChange={set('latitude')} />
              <Input label="Longitude" value={form.longitude} onChange={set('longitude')} />
            </div>
          </CardBody>
        </Card>

        <Card className="mt-6">
          <CardHeader><h2 className="text-lg font-semibold">Details</h2></CardHeader>
          <CardBody>
            <div className="space-y-4">
              <Input label="Amenities (comma-separated)" value={form.amenities} onChange={set('amenities')} placeholder="WiFi, Pool, AC, Parking" />
              <Input label="Rules (comma-separated)" value={form.rules} onChange={set('rules')} placeholder="No smoking, No pets" />
              <Input label="Tags (comma-separated)" value={form.tags} onChange={set('tags')} placeholder="Beach, Luxury, Family" />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Image URLs (one per line)</label>
                <textarea
                  value={form.images}
                  onChange={set('images')}
                  rows={3}
                  className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20"
                  placeholder="https://example.com/image1.jpg"
                />
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="mt-6 flex gap-4">
          <Button type="submit" isLoading={saving}>{isEdit ? 'Update Listing' : 'Create Listing'}</Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
