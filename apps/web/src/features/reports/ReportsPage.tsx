import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

export function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [error, setError] = useState<string|null>(null);
  async function load(){ try{ const {data}=await api.get('/reports'); setReports(data);}catch(e:any){setError(e?.response?.data?.message||'Erro ao carregar relatórios.');}}
  useEffect(()=>{void load();},[]);
  return <div>
    <PageHeader title="Relatórios" subtitle="Relatórios institucionais e de comissões. Exportações serão expandidas nas próximas fatias." />
    {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}
    <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {['Relatório de Comissão','Relatório do Secretariado Executivo','Relatório da Tesouraria','Mapa Estatístico M.E.O.','Relatório Semestral'].map(t => (
        <Card key={t} className="p-5"><h3 className="font-semibold text-slate-900">{t}</h3><p className="mt-1 text-sm text-slate-600">Estrutura prevista. A consolidação automática será ligada aos dados reais.</p><Button variant="secondary" className="mt-4" onClick={()=>void load()}>Actualizar</Button></Card>
      ))}
    </div>
    <Card className="p-4 overflow-x-auto"><h2 className="mb-3 font-semibold">Relatórios registados</h2><table className="min-w-full text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2 text-left">Título</th><th className="px-3 py-2 text-left">Tipo</th><th className="px-3 py-2 text-left">Estado</th><th className="px-3 py-2 text-left">Data</th></tr></thead><tbody>
      {reports.map(r=><tr key={r.id} className="border-t"><td className="px-3 py-2 font-medium">{r.title}</td><td className="px-3 py-2">{r.type}</td><td className="px-3 py-2">{r.status}</td><td className="px-3 py-2">{new Date(r.createdAt).toLocaleDateString('pt-AO')}</td></tr>)}
      {reports.length===0 && <tr><td colSpan={4} className="px-3 py-3 text-slate-500">Sem relatórios registados.</td></tr>}
    </tbody></table></Card>
  </div>;
}
