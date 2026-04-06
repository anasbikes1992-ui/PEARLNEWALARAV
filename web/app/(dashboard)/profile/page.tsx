'use client';

import { useState } from 'react';
import { useAuthStore } from '@/lib/auth-store';
import { apiClient, ApiError } from '@/lib/api-client';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export default function ProfilePage() {
  const { user, fetchMe } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setErrors({});
    try {
      await apiClient.updateProfile({
        name: name || undefined,
        phone: phone || undefined,
        avatar_url: avatarUrl || undefined,
      });
      await fetchMe();
      setMessage('Profile updated successfully');
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        setErrors(err.errors);
      } else {
        setMessage('Failed to update profile');
      }
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Profile</h1>

      {/* User info card */}
      <Card>
        <CardBody>
          <div className="flex items-center gap-4">
            <Avatar name={user.name} src={user.avatar_url ?? undefined} size="lg" />
            <div>
              <p className="text-lg font-semibold">{user.name}</p>
              <p className="text-sm text-[var(--color-muted)]">{user.email}</p>
              <div className="mt-1 flex gap-2">
                <Badge color={user.verified ? 'green' : 'yellow'}>
                  {user.verified ? 'Verified' : 'Unverified'}
                </Badge>
                <Badge color="blue">{user.role}</Badge>
                <Badge color="purple">{user.membership_type}</Badge>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Edit form */}
      <Card>
        <CardHeader><h2 className="text-lg font-semibold">Edit Profile</h2></CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name?.[0]}
            />
            <Input
              label="Phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={errors.phone?.[0]}
            />
            <Input
              label="Avatar URL"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              error={errors.avatar_url?.[0]}
              placeholder="https://example.com/avatar.jpg"
            />
            <div className="flex items-center gap-4">
              <Button type="submit" isLoading={saving}>Save Changes</Button>
              {message && (
                <span className="text-sm text-[var(--color-primary)]">{message}</span>
              )}
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
