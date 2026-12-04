import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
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
  async function exportCsv(){
    try {
      const { data } = await api.get('/reports/export/csv', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a'); a.href = url; a.download = 'relatorios-jimur.csv'; a.click(); URL.revokeObjectURL(url);
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao exportar relatórios.'); }
  }

  const byStatus = (s:string) => reports.filter(r => r.status === s).length;
  const chartData = [
    { name: 'Rascunho', value: byStatus('DRAFT'), fill: '#64748b' },
    { name: 'Submetido', value: byStatus('SUBMITTED'), fill: '#2563eb' },
    { name: 'Aprovado', value: byStatus('APPROVED'), fill: '#1a6b57' },
    { name: 'Devolvido', value: byStatus('RETURNED'), fill: '#d97706' },
  ];

  return <div className="space-y-6">
    <PageHeader title="Relatórios" subtitle="Relatórios institucionais e de comissões." actions={<Button variant="secondary" onClick={() => void exportCsv()}><Download size={16} /> Exportar CSV</Button>} />
    {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="p-5"><div className="text-sm text-slate-500">Total</div><div className="mt-2 text-3xl font-bold tracking-tight">{reports.length}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Rascunhos</div><div className="mt-2 text-3xl font-bold tracking-tight text-slate-700">{byStatus('DRAFT')}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Submetidos</div><div className="mt-2 text-3xl font-bold tracking-tight text-blue-700">{byStatus('SUBMITTED')}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Aprovados</div><div className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">{byStatus('APPROVED')}</div></Card>
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-1">Estado dos relatórios</h2>
        <p className="text-sm text-slate-500 mb-5">Distribuição por estado de fluxo</p>
        <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} /><XAxis dataKey="name" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><Tooltip cursor={{fill:"#f8fafc"}} contentStyle={{borderRadius:12,border:"1px solid #e5ebe7",boxShadow:"0 8px 24px rgba(15,26,22,0.06)"}} /><Bar dataKey="value" name="Relatórios" radius={[8,8,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
      </Card>
      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Modelos institucionais</h2>
        <div className="space-y-3">
          {['Relatório de Comissão','Relatório do Secretariado Executivo','Relatório da Tesouraria','Mapa Estatístico M.E.O.','Relatório Semestral'].map(t => (
            <div key={t} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/40 p-4"><div><div className="font-medium text-slate-900">{t}</div><div className="text-xs text-slate-500">Estrutura prevista / consolidação progressiva</div></div><Button variant="secondary" onClick={()=>void load()}>Actualizar</Button></div>
          ))}
        </div>
      </Card>
    </div>

    <Card className="p-5 overflow-x-auto"><h2 className="text-base font-semibold text-slate-900 mb-4">Relatórios registados</h2><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Título</th><th className="px-4 py-3 text-left">Tipo</th><th className="px-4 py-3 text-left">Estado</th><th className="px-4 py-3 text-left">Data</th></tr></thead><tbody>
      {reports.map(r=><tr key={r.id} className="border-t"><td className="px-4 py-3 font-medium">{r.title}</td><td className="px-4 py-3">{r.type}</td><td className="px-4 py-3">{r.status}</td><td className="px-4 py-3">{new Date(r.createdAt).toLocaleDateString('pt-AO')}</td></tr>)}
      {reports.length===0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">Sem relatórios registados.</td></tr>}
    </tbody></table></Card>
  </div>;
}
