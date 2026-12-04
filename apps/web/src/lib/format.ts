export const kz = (value: number | string | null | undefined) =>
  new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(Number(value) || 0);

export const number = (value: number | string | null | undefined) =>
  new Intl.NumberFormat('pt-AO').format(Number(value) || 0);

export const formatDate = (value?: string | Date | null) =>
  value ? new Date(value).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const formatShortDate = (value?: string | Date | null) =>
  value ? new Date(value).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short' }) : '—';

export const formatTime = (value?: string | Date | null) =>
  value ? new Date(value).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }) : '—';

export const formatDateTime = (value?: string | Date | null) =>
  value
    ? new Date(value).toLocaleString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

export const relativeTime = (value?: string | Date | null) => {
  if (!value) return '—';
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60000);
  if (Math.abs(minutes) < 1) return 'agora mesmo';
  if (Math.abs(minutes) < 60) return `há ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return `há ${hours} h`;
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return `há ${days} d`;
  return formatShortDate(value);
};

export const percent = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);

export function initials(name?: string | null) {
  return (name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'JC';
}
