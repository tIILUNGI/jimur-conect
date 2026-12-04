import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

export function ActivitiesPage() {
  const { user } = useAuth();
  const canReview = !!user?.permissions.includes('activities.review');
  const [searchParams] = useSearchParams();
  const committeeFilter = searchParams.get('committeeId') || '';
  const [items, setItems] = useState<any[]>([]);
  const [committees, setCommittees] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ committeeId: committeeFilter, programId: '', title: '', type: 'PLANNED', plannedDate: '', objective: '', target: '' });
  const [statusForm, setStatusForm] = useState<any>({ id: '', status: 'REALIZED', effectiveDate: '', resultSummary: '', objectiveCompletion: '', nonRealizationReason: '' });
  const [pForm, setPForm] = useState({ title: '', type: 'ANNUAL', year: new Date().getFullYear(), semester: 1, description: '', status: 'PUBLISHED' });

  async function load() {
    try {
      const [a, c, p] = await Promise.all([
        api.get('/activities', { params: committeeFilter ? { committeeId: committeeFilter } : undefined }),
        api.get('/committees'),
        api.get('/activities/programs'),
      ]);
      setItems(a.data); setCommittees(c.data); setPrograms(p.data);
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao carregar actividades.'); }
  }
  useEffect(() => { void load(); }, [committeeFilter]);
  useEffect(() => { setForm((f) => ({ ...f, committeeId: committeeFilter || f.committeeId })); }, [committeeFilter]);

  async function create(e: FormEvent) {
    e.preventDefault(); setError(null); setNotice(null);
    try {
      await api.post('/activities', { ...form, plannedDate: form.plannedDate || undefined, programId: form.programId || undefined });
      setNotice(canReview ? 'Actividade criada e aprovada.' : 'Actividade criada e enviada para aprovação do Secretário Executivo.');
      setForm({ committeeId: committeeFilter, programId: '', title: '', type: 'PLANNED', plannedDate: '', objective: '', target: '' });
      setShowForm(false); await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao criar actividade.'); }
  }

  async function createProgram(e: FormEvent) {
    e.preventDefault(); setError(null); setNotice(null);
    try {
      await api.post('/activities/programs', { ...pForm, year: Number(pForm.year), semester: pForm.type === 'SEMESTRAL' ? Number(pForm.semester) : undefined });
      setNotice('Programa de actividades criado.');
      setPForm({ title: '', type: 'ANNUAL', year: new Date().getFullYear(), semester: 1, description: '', status: 'PUBLISHED' });
      await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao criar programa.'); }
  }

  async function review(id: string, reviewStatus: 'VALIDATED' | 'RETURNED') {
    setError(null); setNotice(null);
    try { await api.post(`/activities/${id}/review-status`, { reviewStatus }); setNotice(reviewStatus === 'VALIDATED' ? 'Actividade aprovada.' : 'Actividade devolvida para revisão.'); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao actualizar revisão.'); }
  }

  async function changeStatus(e: FormEvent) {
    e.preventDefault(); setError(null); setNotice(null);
    try {
      const payload: any = { status: statusForm.status };
      if (statusForm.status === 'REALIZED') { payload.effectiveDate = statusForm.effectiveDate; payload.resultSummary = statusForm.resultSummary; payload.objectiveCompletion = Number(statusForm.objectiveCompletion); }
      if (statusForm.status === 'NOT_REALIZED') payload.nonRealizationReason = statusForm.nonRealizationReason;
      await api.post(`/activities/${statusForm.id}/execution-status`, payload);
      setNotice('Estado da actividade actualizado.'); setStatusForm({ id: '', status: 'REALIZED', effectiveDate: '', resultSummary: '', objectiveCompletion: '', nonRealizationReason: '' }); await load();
    } catch (e: any) { const m = e?.response?.data?.message; setError(Array.isArray(m)?m.join(' '):m||'Erro ao actualizar estado.'); }
  }

  const tone = (s: string) => s === 'REALIZED' ? 'green' : s === 'NOT_REALIZED' ? 'red' : 'amber';
  const label = (s: string) => s === 'REALIZED' ? 'REALIZADA' : s === 'NOT_REALIZED' ? 'NÃO REALIZADA' : 'PENDENTE';
  const reviewTone = (s: string) => s === 'VALIDATED' ? 'green' : s === 'RETURNED' ? 'red' : s === 'SUBMITTED' ? 'amber' : 'default';
  const reviewLabel = (s: string) => s === 'VALIDATED' ? 'APROVADA' : s === 'RETURNED' ? 'DEVOLVIDA' : s === 'SUBMITTED' ? 'AGUARDA APROVAÇÃO' : 'RASCUNHO';
  const chartData = [
    { name: 'Pendentes', value: items.filter(a => a.executionStatus === 'PENDING').length, fill: '#d97706' },
    { name: 'Realizadas', value: items.filter(a => a.executionStatus === 'REALIZED').length, fill: '#1a6b57' },
    { name: 'Não realizadas', value: items.filter(a => a.executionStatus === 'NOT_REALIZED').length, fill: '#dc2626' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Actividades e Programas" subtitle="Programas anuais/semestrais do Secretariado Executivo e actividades das comissões. Actividades de comissões aguardam aprovação antes da execução." actions={<Button onClick={()=>setShowForm(v=>!v)}>{showForm?'Fechar':'Nova actividade'}</Button>} />
      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5"><div className="text-sm text-slate-500">Programas</div><div className="mt-2 text-3xl font-bold tracking-tight">{programs.length}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Aguardam aprovação</div><div className="mt-2 text-3xl font-bold tracking-tight text-amber-700">{items.filter(a=>a.reviewStatus==='SUBMITTED').length}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Aprovadas</div><div className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">{items.filter(a=>a.reviewStatus==='VALIDATED').length}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Realizadas</div><div className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">{items.filter(a=>a.executionStatus==='REALIZED').length}</div></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Resumo de execução</h2>
          <p className="text-sm text-slate-500 mb-5">Distribuição das actividades por estado</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} /><XAxis dataKey="name" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><Tooltip cursor={{fill:"#f8fafc"}} contentStyle={{borderRadius:12,border:"1px solid #e5ebe7",boxShadow:"0 8px 24px rgba(15,26,22,0.06)"}} /><Bar dataKey="value" name="Actividades" radius={[8,8,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Programas de actividades</h2>
          <p className="text-sm text-slate-500 mb-5">Visíveis a todos para controlo das actividades</p>
          <div className="space-y-2 max-h-56 overflow-auto">
            {programs.map(p => <div key={p.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/40 p-4"><div><div className="font-medium text-slate-900">{p.title}</div><div className="text-xs text-slate-500">{p.type==='ANNUAL'?'Anual':'Semestral'} · {p.year}{p.semester?` · ${p.semester}º Semestre`:''} · {p._count?.activities ?? 0} actividades</div></div><Badge tone={p.status==='PUBLISHED'?'green':'default'}>{p.status}</Badge></div>)}
            {programs.length===0 && <div className="text-sm text-slate-500">Sem programas registados.</div>}
          </div>
        </Card>
      </div>

      {canReview && <Card className="p-5"><h2 className="text-base font-semibold text-slate-900 mb-4">Criar programa de actividades (Secretário Executivo)</h2>
        <form onSubmit={createProgram} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input placeholder="Título do programa *" value={pForm.title} onChange={e=>setPForm({...pForm,title:e.target.value})} required />
          <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={pForm.type} onChange={e=>setPForm({...pForm,type:e.target.value as any})}><option value="ANNUAL">Anual</option><option value="SEMESTRAL">Semestral</option></select>
          <Input type="number" min={2000} max={2100} value={pForm.year} onChange={e=>setPForm({...pForm,year:Number(e.target.value)})} required />
          {pForm.type==='SEMESTRAL' && <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={pForm.semester} onChange={e=>setPForm({...pForm,semester:Number(e.target.value)})}><option value={1}>1º Semestre</option><option value={2}>2º Semestre</option></select>}
          <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={pForm.status} onChange={e=>setPForm({...pForm,status:e.target.value})}><option value="DRAFT">Rascunho</option><option value="PUBLISHED">Publicado</option><option value="CLOSED">Fechado</option></select>
          <Input placeholder="Descrição" value={pForm.description} onChange={e=>setPForm({...pForm,description:e.target.value})} />
          <div className="sm:col-span-2 lg:col-span-3"><Button type="submit">Guardar programa</Button></div>
        </form>
      </Card>}

      {showForm && <Card className="p-5"><h2 className="text-base font-semibold text-slate-900 mb-4">Nova actividade</h2><form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={form.committeeId} onChange={e=>setForm({...form,committeeId:e.target.value})} required><option value="">Comissão *</option>{committees.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={form.programId} onChange={e=>setForm({...form,programId:e.target.value})}><option value="">Programa (opcional)</option>{programs.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select>
        <Input placeholder="Título *" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />
        <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="PLANNED">Programada</option><option value="ADDITIONAL">Adicional</option></select>
        <Input type="date" value={form.plannedDate} onChange={e=>setForm({...form,plannedDate:e.target.value})} />
        <Input placeholder="Objectivo" value={form.objective} onChange={e=>setForm({...form,objective:e.target.value})} />
        <Input placeholder="Meta" value={form.target} onChange={e=>setForm({...form,target:e.target.value})} />
        <div className="sm:col-span-2 lg:col-span-3 text-xs text-slate-500">{canReview ? 'Como revisor, a actividade será criada como APROVADA.' : 'A actividade será criada como AGUARDA APROVAÇÃO do Secretário Executivo.'}</div>
        <div className="sm:col-span-2 lg:col-span-3"><Button type="submit">Criar actividade</Button></div>
      </form></Card>}

      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Actualizar execução (apenas actividades aprovadas)</h2>
        <form onSubmit={changeStatus} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={statusForm.id} onChange={e=>setStatusForm({...statusForm,id:e.target.value})} required><option value="">Seleccionar actividade *</option>{items.filter(a=>a.reviewStatus==='VALIDATED').map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select>
          <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={statusForm.status} onChange={e=>setStatusForm({...statusForm,status:e.target.value})}><option value="REALIZED">REALIZADA</option><option value="NOT_REALIZED">NÃO REALIZADA</option><option value="PENDING">PENDENTE</option></select>
          {statusForm.status==='REALIZED' && <><Input type="date" value={statusForm.effectiveDate} onChange={e=>setStatusForm({...statusForm,effectiveDate:e.target.value})} required /><Input placeholder="Resumo/resultado *" value={statusForm.resultSummary} onChange={e=>setStatusForm({...statusForm,resultSummary:e.target.value})} required /><Input type="number" min={0} max={100} placeholder="Cumprimento % *" value={statusForm.objectiveCompletion} onChange={e=>setStatusForm({...statusForm,objectiveCompletion:e.target.value})} required /></>}
          {statusForm.status==='NOT_REALIZED' && <Input placeholder="Justificação obrigatória *" value={statusForm.nonRealizationReason} onChange={e=>setStatusForm({...statusForm,nonRealizationReason:e.target.value})} required />}
          <div className="sm:col-span-2 lg:col-span-3"><Button type="submit">Actualizar estado</Button></div>
        </form>
      </Card>

      <Card className="p-5 overflow-x-auto">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Actividades</h2>
        <table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Actividade</th><th className="px-4 py-3 text-left">Comissão</th><th className="px-4 py-3 text-left">Programa</th><th className="px-4 py-3 text-left">Aprovação</th><th className="px-4 py-3 text-left">Execução</th><th className="px-4 py-3 text-left">Acções</th></tr></thead>
        <tbody>{items.map(a => <tr key={a.id} className="border-t align-top"><td className="px-4 py-3 font-medium text-slate-900">{a.title}<div className="text-xs text-slate-500">{a.type==='PLANNED'?'Programada':'Adicional'}{a.plannedDate?` · ${new Date(a.plannedDate).toLocaleDateString('pt-AO')}`:''}</div></td><td className="px-4 py-3">{a.committee?.name||'—'}</td><td className="px-4 py-3">{a.program?.title||'—'}</td><td className="px-4 py-3"><Badge tone={reviewTone(a.reviewStatus) as any}>{reviewLabel(a.reviewStatus)}</Badge></td><td className="px-4 py-3"><Badge tone={tone(a.executionStatus) as any}>{label(a.executionStatus)}</Badge></td><td className="px-4 py-3">{canReview && a.reviewStatus==='SUBMITTED' ? <div className="flex gap-2"><button onClick={()=>void review(a.id,'VALIDATED')} className="rounded border border-emerald-300 px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-50">Aprovar</button><button onClick={()=>void review(a.id,'RETURNED')} className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 hover:bg-red-50">Devolver</button></div> : <span className="text-xs text-slate-400">—</span>}</td></tr>)}{items.length===0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">Sem actividades.</td></tr>}</tbody></table>
      </Card>
    </div>
  );
}

