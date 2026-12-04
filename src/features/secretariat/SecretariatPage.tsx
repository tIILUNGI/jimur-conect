import { FormEvent, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function SecretariatPage() {
  const [tab, setTab] = useState<'meetings'|'minutes'|'correspondence'|'documents'>('meetings');
  const [meetings, setMeetings] = useState<any[]>([]); const [minutes, setMinutes] = useState<any[]>([]);
  const [corr, setCorr] = useState<any[]>([]); const [docs, setDocs] = useState<any[]>([]);
  const [error, setError] = useState<string|null>(null);
  const [mForm, setMForm] = useState({ title:'', date:'', location:'', agenda:'' });
  const [minForm, setMinForm] = useState({ title:'', content:'' });
  const [cForm, setCForm] = useState({ type:'INCOMING', subject:'', date:'', sender:'', recipient:'', reference:'' });
  const [dForm, setDForm] = useState({ title:'', category:'', notes:'' });

  async function load(){ try{ const [m,mi,c,d]=await Promise.all([api.get('/meetings'),api.get('/minutes'),api.get('/correspondence'),api.get('/documents')]); setMeetings(m.data); setMinutes(mi.data); setCorr(c.data); setDocs(d.data);}catch(e:any){setError(e?.response?.data?.message||'Erro ao carregar secretariado.');}}
  useEffect(()=>{void load();},[]);

  async function submit(path:string, body:any, reset:()=>void){ setError(null); try{ await api.post(path,body); reset(); await load(); }catch(e:any){ setError(e?.response?.data?.message||'Erro ao guardar.'); } }

  const chartData = [
    { name: 'Reuniões', value: meetings.length, fill: '#1a6b57' },
    { name: 'Actas', value: minutes.length, fill: '#2563eb' },
    { name: 'Correspondência', value: corr.length, fill: '#d97706' },
    { name: 'Documentos', value: docs.length, fill: '#7c3aed' },
  ];
  const tabs=[['meetings','Reuniões'],['minutes','Actas'],['correspondence','Correspondência'],['documents','Arquivo']] as const;
  return <div className="space-y-6">
    <PageHeader title="Secretariado Executivo" subtitle="Reuniões, actas, correspondência e arquivo documental." />
    {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="p-5"><div className="text-sm text-slate-500">Reuniões</div><div className="mt-2 text-3xl font-bold tracking-tight">{meetings.length}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Actas</div><div className="mt-2 text-3xl font-bold tracking-tight text-blue-700">{minutes.length}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Correspondência</div><div className="mt-2 text-3xl font-bold tracking-tight text-amber-700">{corr.length}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Documentos</div><div className="mt-2 text-3xl font-bold tracking-tight text-violet-700">{docs.length}</div></Card>
    </div>

    <Card className="p-5">
      <h2 className="text-base font-semibold text-slate-900 mb-1">Visão do secretariado</h2>
      <p className="text-sm text-slate-500 mb-5">Volume de registos por área</p>
      <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} /><XAxis dataKey="name" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><Tooltip cursor={{fill:"#f8fafc"}} contentStyle={{borderRadius:12,border:"1px solid #e5ebe7",boxShadow:"0 8px 24px rgba(15,26,22,0.06)"}} /><Bar dataKey="value" name="Registos" radius={[8,8,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
    </Card>

    <div className="flex flex-wrap gap-2">{tabs.map(([k,l])=><button key={k} onClick={()=>setTab(k)} className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${tab===k?'bg-[var(--primary)] text-white shadow-sm shadow-emerald-900/10':'bg-white border border-[var(--border)] text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>{l}</button>)}</div>

    {tab==='meetings' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/meetings',mForm,()=>setMForm({title:'',date:'',location:'',agenda:''}));}} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Input placeholder="Título *" value={mForm.title} onChange={e=>setMForm({...mForm,title:e.target.value})} required /><Input type="datetime-local" value={mForm.date} onChange={e=>setMForm({...mForm,date:e.target.value})} required /><Input placeholder="Local" value={mForm.location} onChange={e=>setMForm({...mForm,location:e.target.value})} /><Button type="submit">Criar reunião</Button></form>
      <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Título</th><th className="px-4 py-3 text-left">Data</th><th className="px-4 py-3 text-left">Local</th><th className="px-4 py-3 text-left">Estado</th></tr></thead><tbody>{meetings.map(m=><tr key={m.id} className="border-t"><td className="px-4 py-3 font-medium">{m.title}</td><td className="px-4 py-3">{new Date(m.date).toLocaleString('pt-AO')}</td><td className="px-4 py-3">{m.location||'—'}</td><td className="px-4 py-3">{m.status}</td></tr>)}{meetings.length===0&&<tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">Sem reuniões.</td></tr>}</tbody></table></div></Card>}

    {tab==='minutes' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/minutes',minForm,()=>setMinForm({title:'',content:''}));}} className="grid gap-3"><Input placeholder="Título da acta *" value={minForm.title} onChange={e=>setMinForm({...minForm,title:e.target.value})} required /><textarea className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" rows={4} placeholder="Conteúdo *" value={minForm.content} onChange={e=>setMinForm({...minForm,content:e.target.value})} required /><Button type="submit">Guardar acta</Button></form>
      <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Título</th><th className="px-4 py-3 text-left">Estado</th><th className="px-4 py-3 text-left">Data</th></tr></thead><tbody>{minutes.map(m=><tr key={m.id} className="border-t"><td className="px-4 py-3 font-medium">{m.title}</td><td className="px-4 py-3">{m.status}</td><td className="px-4 py-3">{new Date(m.createdAt).toLocaleDateString('pt-AO')}</td></tr>)}{minutes.length===0&&<tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-slate-500">Sem actas.</td></tr>}</tbody></table></div></Card>}

    {tab==='correspondence' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/correspondence',cForm,()=>setCForm({type:'INCOMING',subject:'',date:'',sender:'',recipient:'',reference:''}));}} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={cForm.type} onChange={e=>setCForm({...cForm,type:e.target.value})}><option value="INCOMING">Recebida</option><option value="OUTGOING">Expedida</option></select><Input placeholder="Assunto *" value={cForm.subject} onChange={e=>setCForm({...cForm,subject:e.target.value})} required /><Input type="date" value={cForm.date} onChange={e=>setCForm({...cForm,date:e.target.value})} required /><Input placeholder="Remetente" value={cForm.sender} onChange={e=>setCForm({...cForm,sender:e.target.value})} /><Input placeholder="Destinatário" value={cForm.recipient} onChange={e=>setCForm({...cForm,recipient:e.target.value})} /><Button type="submit">Registar</Button></form>
      <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Tipo</th><th className="px-4 py-3 text-left">Assunto</th><th className="px-4 py-3 text-left">Data</th><th className="px-4 py-3 text-left">Estado</th></tr></thead><tbody>{corr.map(c=><tr key={c.id} className="border-t"><td className="px-4 py-3">{c.type==='INCOMING'?'Recebida':'Expedida'}</td><td className="px-4 py-3 font-medium">{c.subject}</td><td className="px-4 py-3">{new Date(c.date).toLocaleDateString('pt-AO')}</td><td className="px-4 py-3">{c.status}</td></tr>)}{corr.length===0&&<tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">Sem correspondência.</td></tr>}</tbody></table></div></Card>}

    {tab==='documents' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/documents',dForm,()=>setDForm({title:'',category:'',notes:''}));}} className="grid gap-3 sm:grid-cols-3"><Input placeholder="Título *" value={dForm.title} onChange={e=>setDForm({...dForm,title:e.target.value})} required /><Input placeholder="Categoria *" value={dForm.category} onChange={e=>setDForm({...dForm,category:e.target.value})} required /><Button type="submit">Registar documento</Button></form>
      <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Título</th><th className="px-4 py-3 text-left">Categoria</th><th className="px-4 py-3 text-left">Data</th></tr></thead><tbody>{docs.map(d=><tr key={d.id} className="border-t"><td className="px-4 py-3 font-medium">{d.title}</td><td className="px-4 py-3">{d.category}</td><td className="px-4 py-3">{new Date(d.createdAt).toLocaleDateString('pt-AO')}</td></tr>)}{docs.length===0&&<tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-slate-500">Sem documentos.</td></tr>}</tbody></table></div></Card>}
  </div>;
}
