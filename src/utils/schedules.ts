export const Status = {
  Open: 'open',
  Closed: 'closed',
  Done: 'done',
  Cancelled: 'cancelled',
  Closing: 'closing',
};

export function scheduleMonth(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toISOString().slice(0, 7);
}

export function formatDateRange(start: string, end: string): string {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
  const startStr = startDate.toLocaleDateString('id-ID', options);
  const endStr = endDate.toLocaleDateString('id-ID', options);
  return startStr + '–' + endStr;
}

export function effectiveStatus(s: { startDate: string; endDate: string; status: string }, now: Date): string {
  if (s.status === Status.Cancelled) return Status.Cancelled;
  if (s.status === Status.Done) return Status.Done;

  const endDate = new Date(s.endDate);
  const startDate = new Date(s.startDate);

  if (endDate < now) return Status.Done;

  const diffDays = Math.ceil((endDate.getTime() - now.getTime()) / 86400000);
  if (diffDays <= 14 && diffDays > 0) return Status.Closing;

  return Status.Open;
}

export function upcomingSchedules(items: any[], now: Date, limit?: number): any[] {
  const result = items.filter(item => {
    const status = effectiveStatus({ startDate: item.startDate, endDate: item.endDate, status: item.status }, now);
    return status === Status.Open || status === Status.Closing;
  });
  return limit ? result.slice(0, limit) : result;
}

export function buildNav({ hasSchedules }: { hasSchedules: boolean }): { label: string; href: string }[] {
  const base: { label: string; href: string }[] = [
    { label: 'Beranda', href: '/' },
    { label: 'Pelatihan', href: '/pelatihan/' },
    { label: 'Jadwal', href: '/jadwal/' },
    { label: 'Kategori', href: '/kategori/sertifikasi/' },
    { label: 'Kontak', href: '/kontak/' },
  ];
  if (hasSchedules) return base;
  return base.filter(n => n.label !== 'Jadwal');
}
