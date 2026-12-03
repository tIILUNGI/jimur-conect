import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, Legend } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';

const COLORS = ['#1f5c4d', '#d97706', '#dc2626', '#2563eb'];

export function StatisticsPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get('/statistics/overview').then(r => setData(r.data)).catch(e => setError(e?.response?.data?.message || 'Erro ao carregar estatísticas.')); }, []);

  const activityData = data ? [
    { name: 'Pendentes', value: data.activities?.pending || 0 },
    { name: 'Realizadas', value: data.activities?.realized || 0 },
    { name: 'Não realizadas', value: data.activities?.notRealized || 0 },
  ] : [];
  const memberData = data ? [
    { name: 'Activos', value: data.members?.active || 0 },
    { name: 'Inactivos/Outros', value: Math.max(0, (data.members?.total || 0) - (data.members?.active || 0)) },
  ] : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Estatística M.E.O." subtitle="Indicadores baseados em dados reais. Fórmulas oficiais M.E.O. pendentes de validação do Manual DDJL 2022." />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5"><div className="text-sm text-slate-500">Membros totais</div><div className="mt-2 text-3xl font-semibold text-slate-900">{data?.members?.total ?? '—'}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Membros activos</div><div className="mt-2 text-3xl font-semibold text-emerald-700">{data?.members?.active ?? '—'}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Actividades realizadas</div><div className="mt-2 text-3xl font-semibold text-emerald-700">{data?.activities?.realized ?? '—'}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Actividades não realizadas</div><div className="mt-2 text-3xl font-semibold text-red-700">{data?.activities?.notRealized ?? '—'}</div></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Actividades por estado</h2>
          <p className="text-sm text-slate-500 mb-4">Distribuição operacional actual</p>
          <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={activityData}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /><XAxis dataKey="name" tick={{fontSize:12}} /><YAxis allowDecimals={false} tick={{fontSize:12}} /><Tooltip /><Bar dataKey="value" name="Actividades" radius={[6,6,0,0]}>{activityData.map((_,i)=><Cell key={i} fill={COLORS[i]} />)}</Bar></BarChart></ResponsiveContainer></div>
        </Card>
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Composição de membros</h2>
          <p className="text-sm text-slate-500 mb-4">Activos vs outros estados</p>
          <div className="h-72"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={memberData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>{memberData.map((_,i)=><Cell key={i} fill={['#1f5c4d','#94a3b8'][i]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
        </Card>
      </div>

      <Card className="p-5 border-amber-200 bg-amber-50/70">
        <h2 className="font-semibold text-amber-900">Validação institucional pendente — M.E.O.</h2>
        <p className="mt-2 text-sm text-amber-800">{data?.meo?.message || 'Campos, fórmulas e classificações do M.E.O. devem seguir o Manual de Estatística DDJL 2022. Não foram inventadas fórmulas.'}</p>
      </Card>
    </div>
  );
}
