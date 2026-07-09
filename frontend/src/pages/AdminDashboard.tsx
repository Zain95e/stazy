import { useEffect, useState } from 'react';
import api from '../api/client';
import Card from '../components/ui/Card';
import Badge, { statusTone } from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import EmptyState from '../components/ui/EmptyState';
import { BuildingIcon, ShieldCheckIcon, UsersIcon } from '../components/ui/icons';

interface Summary {
  totalUsers: number;
  pendingManagerVerifications: number;
  pendingListingVerifications: number;
}
interface PendingUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}
interface PendingHostel {
  id: string;
  name: string;
  city: string;
  manager: { fullName: string; email: string };
}
interface AllHostel {
  id: string;
  name: string;
  city: string;
  status: string;
  manager: { fullName: string; email: string };
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [pendingHostels, setPendingHostels] = useState<PendingHostel[]>([]);
  const [allHostels, setAllHostels] = useState<AllHostel[]>([]);
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});

  const loadAll = () => {
    api.get('/admin/dashboard').then((res) => setSummary(res.data));
    api.get('/admin/managers/pending').then((res) => setPendingUsers(res.data));
    api.get('/hostels/admin/pending').then((res) => setPendingHostels(res.data));
    api.get('/hostels/admin/all').then((res) => setAllHostels(res.data));
  };

  useEffect(loadAll, []);

  const verifyUser = async (id: string) => {
    await api.patch(`/admin/users/${id}/verify`);
    loadAll();
  };

  const approveHostel = async (id: string) => {
    await api.patch(`/hostels/admin/${id}/approve`);
    loadAll();
  };

  const rejectHostel = async (id: string) => {
    await api.patch(`/hostels/admin/${id}/reject`, { reason: rejectReason[id] || 'Incomplete details' });
    loadAll();
  };

  const deleteHostel = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" permanently? This also removes its rooms, bookings, and reviews.`)) {
      return;
    }
    await api.delete(`/hostels/admin/${id}`);
    loadAll();
  };

  const stats = summary
    ? [
        { label: 'Total users', value: summary.totalUsers, icon: UsersIcon },
        { label: 'Managers awaiting review', value: summary.pendingManagerVerifications, icon: ShieldCheckIcon },
        { label: 'Listings awaiting review', value: summary.pendingListingVerifications, icon: BuildingIcon },
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin control panel</h1>

      {summary && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <Card key={s.label} className="flex items-center gap-4 p-4">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                <s.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Manager accounts pending verification</h2>
        {pendingUsers.length === 0 ? (
          <EmptyState title="Nothing pending" />
        ) : (
          <div className="space-y-2">
            {pendingUsers.map((u) => (
              <Card key={u.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-gray-900">{u.fullName}</p>
                  <p className="text-sm text-gray-500">{u.email}</p>
                </div>
                <Button size="sm" onClick={() => verifyUser(u.id)}>
                  Verify
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Hostel listings pending verification</h2>
        {pendingHostels.length === 0 ? (
          <EmptyState title="Nothing pending" />
        ) : (
          <div className="space-y-3">
            {pendingHostels.map((h) => (
              <Card key={h.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-gray-900">{h.name}</p>
                    <p className="text-sm text-gray-500">
                      {h.city} · listed by {h.manager.fullName} ({h.manager.email})
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => approveHostel(h.id)}>
                      Approve
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => rejectHostel(h.id)}>
                      Reject
                    </Button>
                  </div>
                </div>
                <Input
                  placeholder="Rejection reason (used if you reject)"
                  value={rejectReason[h.id] || ''}
                  onChange={(e) => setRejectReason((r) => ({ ...r, [h.id]: e.target.value }))}
                  className="mt-3"
                />
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold text-gray-900">All listings</h2>
        {allHostels.length === 0 ? (
          <EmptyState title="No listings yet" />
        ) : (
          <div className="space-y-2">
            {allHostels.map((h) => (
              <Card key={h.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-gray-900">{h.name}</p>
                  <p className="text-sm text-gray-500">
                    {h.city} · listed by {h.manager.fullName} ({h.manager.email})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={statusTone[h.status]}>{h.status.replace('_', ' ')}</Badge>
                  <Button size="sm" variant="danger" onClick={() => deleteHostel(h.id, h.name)}>
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
