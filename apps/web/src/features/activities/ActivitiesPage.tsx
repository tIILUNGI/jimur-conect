import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

export function ActivitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const committeeFilter = searchParams.get('committeeId') || '';
  const [items, setItems] = useState<any[]>([]);
  const [committees, setCommittees] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ committeeId: committeeFilter, title: '', type: 'PLANNED', plannedDate: '', objective: '', target: '' });
  const [statusForm, setStatusForm] = useState<any>({ id: '', status: 'REALIZED', effectiveDate: '', resultSummary: '', objectiveCompletion: '', nonRealizationReason: '' });

  async function load() {
    try {
      const [a, c] = await Promise.all([
        api.get('/activities', { params: committeeFilter ? { committeeId: committeeFilter } : undefined }),
        api.get('/committees'),
      ]);
      setItems(a.data); setCommittees(c.data);
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao carregar actividades.'); }
  }
  useEffect(() => { void load(); }, [committeeFilter]);
  useEffect(() => { setForm((f) => ({ ...f, committeeId: committeeFilter || f.committeeId })); }, [committeeFilter]);

  async function create(e: FormEvent) {
    e.preventDefault(); setError(null); setNotice(null);
    try {
      await api.post('/activities', { ...form, plannedDate: form.plannedDate || undefined });
      setNotice('Actividade criada com estado PENDENTE.');
      setForm({ committeeId: '', title: '', type: 'PLANNED', plannedDate: '', objective: '', target: '' });
      setShowForm(false); await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao criar actividade.'); }
  }

  async function changeStatus(e: FormEvent) {
    e.preventDefault(); setError(null); setNotice(null);
    try {
      const payload: any = { status: statusForm.status };
      if (statusForm.status === 'REALIZED') {
        payload.effectiveDate = statusForm.effectiveDate;
        payload.resultSummary = statusForm.resultSummary;
        payload.objectiveCompletion = Number(statusForm.objectiveCompletion);
      }
      if (statusForm.status === 'NOT_REALIZED') payload.nonRealizationReason = statusForm.nonRealizationReason;
      await api.post(`/activities/${statusForm.id}/execution-status`, payload);
      setNotice('Estado da actividade actualizado.');
      setStatusForm({ id: '', status: 'REALIZED', effectiveDate: '', resultSummary: '', objectiveCompletion: '', nonRealizationReason: '' });
      await load();
    } catch (e: any) { const m = e?.response?.data?.message; setError(Array.isArray(m)?m.join(' '):m||'Erro ao actualizar estado.'); }
  }

  const tone = (s: string) => s === 'REALIZED' ? 'green' : s === 'NOT_REALIZED' ? 'red' : 'amber';
  const label = (s: string) => s === 'REALIZED' ? 'REALIZADA' : s === 'NOT_REALIZED' ? 'NÃO REALIZADA' : 'PENDENTE';
  const chartData = [
    { name: 'Pendentes', value: items.filter(a => a.executionStatus === 'PENDING').length, fill: '#d97706' },
    { name: 'Realizadas', value: items.filter(a => a.executionStatus === 'REALIZED').length, fill: '#1f5c4d' },
    { name: 'Não realizadas', value: items.filter(a => a.executionStatus === 'NOT_REALIZED').length, fill: '#dc2626' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Actividades" subtitle="Registo e acompanhamento das actividades das comissões. Novas actividades iniciam como PENDENTE." actions={<Button onClick={()=>setShowForm(v=>!v)}>{showForm?'Fechar':'Nova actividade'}</Button>} />
      {notice && <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</div>}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}
      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-1">Resumo de execução</h2>
        <p className="text-sm text-slate-500 mb-4">Distribuição das actividades por estado</p>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /><XAxis dataKey="name" tick={{fontSize:12}} /><YAxis allowDecimals={false} tick={{fontSize:12}} /><Tooltip /><Bar dataKey="value" name="Actividades" radius={[6,6,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
      </Card>

      {showForm && <Card className="mb-6 p-5"><form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={form.committeeId} onChange={e=>setForm({...form,committeeId:e.target.value})} required><option value="">Comissão *</option>{committees.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <Input placeholder="Título *" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />
        <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="PLANNED">Programada</option><option value="ADDITIONAL">Adicional</option></select>
        <Input type="date" value={form.plannedDate} onChange={e=>setForm({...form,plannedDate:e.target.value})} />
        <Input placeholder="Objectivo" value={form.objective} onChange={e=>setForm({...form,objective:e.target.value})} />
        <Input placeholder="Meta" value={form.target} onChange={e=>setForm({...form,target:e.target.value})} />
        <div className="sm:col-span-2 lg:col-span-3"><Button type="submit">Criar actividade</Button></div>
      </form></Card>}

      <Card className="mb-6 p-5">
        <h2 className="mb-3 font-semibold text-slate-900">Actualizar estado de execução</h2>
        <form onSubmit={changeStatus} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={statusForm.id} onChange={e=>setStatusForm({...statusForm,id:e.target.value})} required><option value="">Seleccionar actividade *</option>{items.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select>
          <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={statusForm.status} onChange={e=>setStatusForm({...statusForm,status:e.target.value})}><option value="REALIZED">REALIZADA</option><option value="NOT_REALIZED">NÃO REALIZADA</option><option value="PENDING">PENDENTE</option></select>
          {statusForm.status==='REALIZED' && <>
            <Input type="date" value={statusForm.effectiveDate} onChange={e=>setStatusForm({...statusForm,effectiveDate:e.target.value})} required />
            <Input placeholder="Resumo/resultado *" value={statusForm.resultSummary} onChange={e=>setStatusForm({...statusForm,resultSummary:e.target.value})} required />
            <Input type="number" min={0} max={100} placeholder="Cumprimento % *" value={statusForm.objectiveCompletion} onChange={e=>setStatusForm({...statusForm,objectiveCompletion:e.target.value})} required />
          </>}
          {statusForm.status==='NOT_REALIZED' && <Input placeholder="Justificação obrigatória *" value={statusForm.nonRealizationReason} onChange={e=>setStatusForm({...statusForm,nonRealizationReason:e.target.value})} required />}
          <div className="sm:col-span-2 lg:col-span-3"><Button type="submit">Actualizar estado</Button></div>
        </form>
      </Card>

      <Card className="p-4 overflow-x-auto">
        <table className="min-w-full text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-3 py-2 text-left">Actividade</th><th className="px-3 py-2 text-left">Comissão</th><th className="px-3 py-2 text-left">Tipo</th><th className="px-3 py-2 text-left">Data prevista</th><th className="px-3 py-2 text-left">Execução</th><th className="px-3 py-2 text-left">Revisão</th></tr></thead>
        <tbody>{items.map(a => <tr key={a.id} className="border-t"><td className="px-3 py-2 font-medium">{a.title}</td><td className="px-3 py-2">{a.committee?.name||'—'}</td><td className="px-3 py-2">{a.type==='PLANNED'?'Programada':'Adicional'}</td><td className="px-3 py-2">{a.plannedDate?new Date(a.plannedDate).toLocaleDateString('pt-AO'):'—'}</td><td className="px-3 py-2"><Badge tone={tone(a.executionStatus) as any}>{label(a.executionStatus)}</Badge></td><td className="px-3 py-2">{a.reviewStatus}</td></tr>)}{items.length===0 && <tr><td colSpan={6} className="px-3 py-3 text-slate-500">Sem actividades.</td></tr>}</tbody></table>
      </Card>
    </div>
  );
}
