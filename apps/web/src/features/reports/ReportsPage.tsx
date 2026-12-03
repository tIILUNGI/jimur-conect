import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

export function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [error, setError] = useState<string|null>(null);
  async function load(){ try{ const {data}=await api.get('/reports'); setReports(data);}catch(e:any){setError(e?.response?.data?.message||'Erro ao carregar relatórios.');}}
  useEffect(()=>{void load();},[]);

  const byStatus = (s:string) => reports.filter(r => r.status === s).length;
  const chartData = [
    { name: 'Rascunho', value: byStatus('DRAFT'), fill: '#64748b' },
    { name: 'Submetido', value: byStatus('SUBMITTED'), fill: '#2563eb' },
    { name: 'Aprovado', value: byStatus('APPROVED'), fill: '#1f5c4d' },
    { name: 'Devolvido', value: byStatus('RETURNED'), fill: '#d97706' },
  ];

  return <div className="space-y-6">
    <PageHeader title="Relatórios" subtitle="Relatórios institucionais e de comissões. Exportações serão expandidas nas próximas fatias." />
    {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="p-5"><div className="text-sm text-slate-500">Total</div><div className="mt-2 text-3xl font-semibold">{reports.length}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Rascunhos</div><div className="mt-2 text-3xl font-semibold text-slate-700">{byStatus('DRAFT')}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Submetidos</div><div className="mt-2 text-3xl font-semibold text-blue-700">{byStatus('SUBMITTED')}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Aprovados</div><div className="mt-2 text-3xl font-semibold text-emerald-700">{byStatus('APPROVED')}</div></Card>
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-1">Estado dos relatórios</h2>
        <p className="text-sm text-slate-500 mb-4">Distribuição por estado de fluxo</p>
        <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /><XAxis dataKey="name" tick={{fontSize:12}} /><YAxis allowDecimals={false} tick={{fontSize:12}} /><Tooltip /><Bar dataKey="value" name="Relatórios" radius={[6,6,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
      </Card>
      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Modelos institucionais</h2>
        <div className="space-y-3">
          {['Relatório de Comissão','Relatório do Secretariado Executivo','Relatório da Tesouraria','Mapa Estatístico M.E.O.','Relatório Semestral'].map(t => (
            <div key={t} className="flex items-center justify-between rounded-lg border border-slate-200 p-3"><div><div className="font-medium text-slate-900">{t}</div><div className="text-xs text-slate-500">Estrutura prevista / consolidação progressiva</div></div><Button variant="secondary" onClick={()=>void load()}>Actualizar</Button></div>
          ))}
        </div>
      </Card>
    </div>

    <Card className="p-5 overflow-x-auto"><h2 className="text-base font-semibold text-slate-900 mb-4">Relatórios registados</h2><table className="min-w-full text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2 text-left">Título</th><th className="px-3 py-2 text-left">Tipo</th><th className="px-3 py-2 text-left">Estado</th><th className="px-3 py-2 text-left">Data</th></tr></thead><tbody>
      {reports.map(r=><tr key={r.id} className="border-t"><td className="px-3 py-2 font-medium">{r.title}</td><td className="px-3 py-2">{r.type}</td><td className="px-3 py-2">{r.status}</td><td className="px-3 py-2">{new Date(r.createdAt).toLocaleDateString('pt-AO')}</td></tr>)}
      {reports.length===0 && <tr><td colSpan={4} className="px-3 py-3 text-slate-500">Sem relatórios registados.</td></tr>}
    </tbody></table></Card>
  </div>;
}
