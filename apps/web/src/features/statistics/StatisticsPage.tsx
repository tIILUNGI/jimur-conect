import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';

export function StatisticsPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string|null>(null);
  useEffect(()=>{ api.get('/statistics/overview').then(r=>setData(r.data)).catch(e=>setError(e?.response?.data?.message||'Erro ao carregar estatísticas.')); },[]);
  return <div>
    <PageHeader title="Estatística M.E.O." subtitle="Indicadores baseados em dados reais. Fórmulas oficiais M.E.O. pendentes de validação do Manual DDJL 2022." />
    {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      <Card className="p-4"><div className="text-sm text-slate-500">Membros totais</div><div className="text-2xl font-semibold">{data?.members?.total ?? '—'}</div></Card>
      <Card className="p-4"><div className="text-sm text-slate-500">Membros activos</div><div className="text-2xl font-semibold">{data?.members?.active ?? '—'}</div></Card>
      <Card className="p-4"><div className="text-sm text-slate-500">Actividades realizadas</div><div className="text-2xl font-semibold">{data?.activities?.realized ?? '—'}</div></Card>
      <Card className="p-4"><div className="text-sm text-slate-500">Actividades não realizadas</div><div className="text-2xl font-semibold">{data?.activities?.notRealized ?? '—'}</div></Card>
    </div>
    <Card className="p-5 border-amber-200 bg-amber-50">
      <h2 className="font-semibold text-amber-900">Validação institucional pendente</h2>
      <p className="mt-2 text-sm text-amber-800">{data?.meo?.message || 'Campos, fórmulas e classificações do M.E.O. devem seguir o Manual de Estatística DDJL 2022. Não foram inventadas fórmulas.'}</p>
    </Card>
  </div>;
}
