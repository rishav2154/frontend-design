import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { apiFetch, endpoints } from '@/lib/api';

const discountTypes = {
  percentage: 'Percentage',
  fixed: 'Fixed amount',
  free_shipping: 'Free shipping',
};
type DiscountType = keyof typeof discountTypes;

interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: DiscountType;
  discount_value: number | string;
  min_order_amount: number | string | null;
  max_discount: number | string | null;
  usage_limit: number | null;
  used_count: number | null;
  is_active: boolean | number;
  show_on_checkout: boolean | number;
  valid_from: string | null;
  valid_until: string | null;
}

const emptyForm = {
  code: '',
  description: '',
  discount_type: 'percentage' as DiscountType,
  discount_value: '',
  min_order_amount: '',
  max_discount: '',
  usage_limit: '',
  show_on_checkout: false,
  valid_from: '',
  valid_until: '',
};

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const indiaCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const displayCalendar = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatDate(date: string) {
  const day = new Date(date.slice(0, 10) + 'T00:00:00Z');
  return Number.isNaN(day.getTime()) ? 'Invalid date' : displayCalendar.format(day);
}

function couponStatus(coupon: Coupon, today: string) {
  if (!coupon.is_active) return 'Paused';
  if (coupon.valid_until && coupon.valid_until.slice(0, 10) < today) return 'Expired';
  if (coupon.valid_from && coupon.valid_from.slice(0, 10) > today) return 'Scheduled';
  const limit = Number(coupon.usage_limit ?? 0);
  if (limit > 0 && Number(coupon.used_count ?? 0) >= limit) return 'Limit reached';
  return 'Active';
}

function couponOffer(coupon: Coupon) {
  if (coupon.discount_type === 'free_shipping') return discountTypes.free_shipping;
  if (coupon.discount_type === 'percentage') return `${Number(coupon.discount_value)}% off`;
  const value = Number(coupon.discount_value);
  const cap = Number(coupon.max_discount);
  return `${rupees.format(cap > 0 ? Math.min(cap, value) : value)} off`;
}

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      setCoupons(await apiFetch<Coupon[]>(endpoints.admin.coupons));
      setLoadError('');
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load coupons');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCoupons();
  }, [fetchCoupons]);

  const editCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      description: coupon.description ?? '',
      discount_type: coupon.discount_type,
      discount_value: String(Number(coupon.discount_value)),
      min_order_amount: String(Number(coupon.min_order_amount) || ''),
      max_discount: String(Number(coupon.max_discount) || ''),
      usage_limit: String(Number(coupon.usage_limit) || ''),
      show_on_checkout: Boolean(coupon.show_on_checkout),
      valid_from: coupon.valid_from?.slice(0, 10) ?? '',
      valid_until: coupon.valid_until?.slice(0, 10) ?? '',
    });
    setDialogOpen(true);
  };

  const saveCoupon = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...formData,
      code: formData.code.trim().toUpperCase(),
      discount_value: formData.discount_type === 'free_shipping' ? 0 : Number(formData.discount_value),
      min_order_amount: Number(formData.min_order_amount) || null,
      max_discount: formData.discount_type === 'free_shipping' ? null : Number(formData.max_discount) || null,
      usage_limit: Number(formData.usage_limit) || null,
      valid_from: formData.valid_from || null,
      valid_until: formData.valid_until || null,
    };

    try {
      const endpoint = editingCoupon ? endpoints.admin.coupon : endpoints.admin.coupons;
      await apiFetch(endpoint, {
        args: editingCoupon ? [editingCoupon.id] : [],
        method: editingCoupon ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      toast({ title: editingCoupon ? 'Coupon updated' : 'Coupon created' });
      setDialogOpen(false);
      await fetchCoupons();
    } catch (error) {
      toast({
        title: 'Could not save coupon',
        description: error instanceof Error ? error.message : undefined,
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const changeCoupon = async (coupon: Coupon, action: 'toggle' | 'delete') => {
    const deleting = action === 'delete';
    if (deleting && !window.confirm(`Delete coupon ${coupon.code}?`)) return;
    setUpdating(true);
    try {
      await apiFetch(deleting ? endpoints.admin.coupon : endpoints.admin.couponToggle, {
        args: [coupon.id],
        method: deleting ? 'DELETE' : 'PATCH',
      });
      await fetchCoupons();
    } catch (error) {
      toast({
        title: 'Could not update coupon',
        description: error instanceof Error ? error.message : undefined,
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  const today = indiaCalendar.format();
  const totalRedemptions = coupons.reduce((total, coupon) => total + Number(coupon.used_count ?? 0), 0);
  const percentage = formData.discount_type === 'percentage';
  const busy = loading || saving || updating;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Coupons</h1>
            <p className="text-muted-foreground">Set discounts and track redemptions.</p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto" disabled={saving || updating} onClick={() => {
                setEditingCoupon(null);
                setFormData(emptyForm);
              }}>
                <Plus className="mr-2 h-4 w-4" />
                Add coupon
              </Button>
            </DialogTrigger>

            <DialogContent className="pr-4 sm:max-w-xl sm:pr-6">
              <DialogHeader className="pr-10 text-left">
                <DialogTitle>{editingCoupon ? 'Edit coupon' : 'Create coupon'}</DialogTitle>
                <DialogDescription>Set the offer and when customers can redeem it.</DialogDescription>
              </DialogHeader>

              <form onSubmit={saveCoupon} className="space-y-5">
                <fieldset disabled={saving} className="grid gap-4 min-[380px]:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="coupon-code">Code</Label>
                    <Input id="coupon-code" autoComplete="off" placeholder="SAVE100"
                      value={formData.code} onChange={(event) => setFormData({ ...formData, code: event.target.value.toUpperCase() })}
                      required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="coupon-type">Discount type</Label>
                    <Select value={formData.discount_type} disabled={saving} onValueChange={(value: DiscountType) =>
                      setFormData({ ...formData, discount_type: value, discount_value: '' })
                    }>
                      <SelectTrigger id="coupon-type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(discountTypes).map(([value, label]) => (
                          <SelectItem key={value} value={value}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.discount_type !== 'free_shipping' && (
                    <>
                      <div className="space-y-1.5">
                        <Label htmlFor="coupon-value">{percentage ? 'Discount (%)' : 'Amount off (₹)'}</Label>
                        <Input id="coupon-value" type="number" min="0.01" max={percentage ? 100 : undefined} step="0.01" required
                          value={formData.discount_value}
                          onChange={(event) => setFormData({ ...formData, discount_value: event.target.value })} />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="coupon-max">Maximum discount (₹)</Label>
                        <Input id="coupon-max" type="number" min="0" step="0.01" placeholder="No cap"
                          value={formData.max_discount}
                          onChange={(event) => setFormData({ ...formData, max_discount: event.target.value })} />
                      </div>
                    </>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="coupon-min">Minimum subtotal (₹)</Label>
                    <Input id="coupon-min" type="number" min="0" step="0.01" placeholder="No minimum"
                      value={formData.min_order_amount} aria-describedby="coupon-min-hint"
                      onChange={(event) => setFormData({ ...formData, min_order_amount: event.target.value })} />
                    <p id="coupon-min-hint" className="text-xs text-muted-foreground">Before discounts, tax and shipping.</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="coupon-limit">Total redemption limit</Label>
                    <Input id="coupon-limit" type="number" min="0" max="2147483647" step="1" placeholder="Unlimited"
                      value={formData.usage_limit} aria-describedby="coupon-limit-hint"
                      onChange={(event) => setFormData({ ...formData, usage_limit: event.target.value })} />
                    <p id="coupon-limit-hint" className="text-xs text-muted-foreground">Leave blank for unlimited uses.</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="coupon-start">Start date</Label>
                    <Input id="coupon-start" type="date" max={formData.valid_until || undefined}
                      value={formData.valid_from} aria-describedby="coupon-dates-hint"
                      onChange={(event) => setFormData({ ...formData, valid_from: event.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="coupon-end">End date</Label>
                    <Input id="coupon-end" type="date" min={formData.valid_from || undefined}
                      value={formData.valid_until} aria-describedby="coupon-dates-hint"
                      onChange={(event) => setFormData({ ...formData, valid_until: event.target.value })} />
                  </div>
                  <p id="coupon-dates-hint" className="-mt-2 text-xs text-muted-foreground min-[380px]:col-span-2">
                    Dates are optional and include the full day in India Standard Time.
                  </p>

                  <div className="space-y-1.5 min-[380px]:col-span-2">
                    <Label htmlFor="coupon-description">Description</Label>
                    <Textarea id="coupon-description" rows={2} value={formData.description}
                      placeholder="Optional. Shown to customers when suggested or applied."
                      onChange={(event) => setFormData({ ...formData, description: event.target.value })} />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/20 p-3 min-[380px]:col-span-2">
                    <div className="space-y-1">
                      <Label htmlFor="coupon-checkout-suggestion">Show in checkout suggestions</Label>
                      <p id="coupon-suggestion-hint" className="text-xs text-muted-foreground">
                        Customers can apply this code from checkout when their order qualifies.
                      </p>
                    </div>
                    <Switch id="coupon-checkout-suggestion"
                      checked={formData.show_on_checkout}
                      disabled={saving}
                      aria-describedby="coupon-suggestion-hint"
                      onCheckedChange={(checked) => setFormData({ ...formData, show_on_checkout: checked })} />
                  </div>
                </fieldset>
                <Button type="submit" className="w-full" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                  {editingCoupon ? 'Save changes' : 'Create coupon'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
            <div className="space-y-1">
              <CardTitle>All coupons</CardTitle>
              {coupons.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {totalRedemptions.toLocaleString('en-IN')} total {totalRedemptions === 1 ? 'redemption' : 'redemptions'}
                </p>
              )}
            </div>
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void fetchCoupons()}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </Button>
          </CardHeader>

          <CardContent aria-busy={loading}>
            {loadError && <p role="alert" className="mb-3 text-sm text-destructive">{loadError}</p>}
            {loading && coupons.length === 0 && <p role="status" className="text-sm text-muted-foreground">Loading coupons…</p>}
            {!loading && !loadError && coupons.length === 0 && (
              <p className="py-4 text-sm text-muted-foreground">No coupons yet.</p>
            )}

            <ul className="divide-y">
              {coupons.map((coupon) => {
                const status = couponStatus(coupon, today);
                const used = Number(coupon.used_count ?? 0);
                const limit = Number(coupon.usage_limit ?? 0);
                return (
                  <li key={coupon.id} className="grid gap-4 py-4 first:pt-0 last:pb-0 xl:grid-cols-[minmax(0,1fr)_minmax(0,3fr)_auto] xl:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 break-all font-mono font-semibold">{coupon.code}</h3>
                        <Badge variant={status === 'Active' ? 'default' : 'secondary'}>{status}</Badge>
                        {Boolean(coupon.show_on_checkout) && <Badge variant="outline">Checkout suggestion</Badge>}
                      </div>
                      {coupon.description && <p className="mt-1 break-words text-sm text-muted-foreground">{coupon.description}</p>}
                    </div>

                    <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <dt className="text-xs text-muted-foreground">Offer</dt>
                        <dd className="mt-1 font-medium">{couponOffer(coupon)}</dd>
                        {coupon.discount_type === 'percentage' && Number(coupon.max_discount) > 0 && (
                          <dd className="text-xs text-muted-foreground">Up to {rupees.format(Number(coupon.max_discount))}</dd>
                        )}
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Redemptions</dt>
                        <dd className="mt-1 font-medium tabular-nums">
                          {used.toLocaleString('en-IN')}{limit > 0 && ` / ${limit.toLocaleString('en-IN')}`}
                        </dd>
                        <dd className="text-xs text-muted-foreground">
                          {limit > 0 ? `${Math.max(0, limit - used).toLocaleString('en-IN')} remaining` : 'Unlimited'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Minimum subtotal</dt>
                        <dd className="mt-1 font-medium">
                          {Number(coupon.min_order_amount) > 0 ? rupees.format(Number(coupon.min_order_amount)) : 'None'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Schedule</dt>
                        {coupon.valid_from && <dd className="mt-1 font-medium">From {formatDate(coupon.valid_from)}</dd>}
                        <dd className="mt-1 font-medium">
                          {coupon.valid_until ? `Until ${formatDate(coupon.valid_until)}` : 'No end date'}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex items-center gap-2">
                      <Label className="mr-auto flex items-center gap-2 text-xs text-muted-foreground xl:mr-2">
                        <Switch checked={Boolean(coupon.is_active)} disabled={busy}
                          aria-label={`Enable coupon ${coupon.code}`} onCheckedChange={() => void changeCoupon(coupon, 'toggle')} />
                        Enabled
                      </Label>
                      <Button size="icon" variant="outline" className="h-11 w-11" disabled={busy}
                        aria-label={`Edit coupon ${coupon.code}`} onClick={() => editCoupon(coupon)}>
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-11 w-11 text-destructive" disabled={busy}
                        aria-label={`Delete coupon ${coupon.code}`} onClick={() => void changeCoupon(coupon, 'delete')}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminCoupons;
