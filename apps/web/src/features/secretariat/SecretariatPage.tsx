import { FormEvent, useEffect, useState } from 'react';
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

  const tabs=[['meetings','Reuniões'],['minutes','Actas'],['correspondence','Correspondência'],['documents','Arquivo']] as const;
  return <div>
    <PageHeader title="Secretariado Executivo" subtitle="Reuniões, actas, correspondência e arquivo documental." />
    {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}
    <div className="mb-4 flex flex-wrap gap-2">{tabs.map(([k,l])=><button key={k} onClick={()=>setTab(k)} className={`rounded-md px-3 py-2 text-sm ${tab===k?'bg-[var(--primary)] text-white':'bg-white border border-slate-300'}`}>{l}</button>)}</div>

    {tab==='meetings' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/meetings',mForm,()=>setMForm({title:'',date:'',location:'',agenda:''}));}} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Input placeholder="Título *" value={mForm.title} onChange={e=>setMForm({...mForm,title:e.target.value})} required /><Input type="datetime-local" value={mForm.date} onChange={e=>setMForm({...mForm,date:e.target.value})} required /><Input placeholder="Local" value={mForm.location} onChange={e=>setMForm({...mForm,location:e.target.value})} /><Button type="submit">Criar reunião</Button></form>
      <table className="min-w-full text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2 text-left">Título</th><th className="px-3 py-2 text-left">Data</th><th className="px-3 py-2 text-left">Local</th><th className="px-3 py-2 text-left">Estado</th></tr></thead><tbody>{meetings.map(m=><tr key={m.id} className="border-t"><td className="px-3 py-2 font-medium">{m.title}</td><td className="px-3 py-2">{new Date(m.date).toLocaleString('pt-AO')}</td><td className="px-3 py-2">{m.location||'—'}</td><td className="px-3 py-2">{m.status}</td></tr>)}{meetings.length===0&&<tr><td colSpan={4} className="px-3 py-3 text-slate-500">Sem reuniões.</td></tr>}</tbody></table></Card>}

    {tab==='minutes' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/minutes',minForm,()=>setMinForm({title:'',content:''}));}} className="grid gap-3"><Input placeholder="Título da acta *" value={minForm.title} onChange={e=>setMinForm({...minForm,title:e.target.value})} required /><textarea className="rounded-md border border-slate-300 px-3 py-2 text-sm" rows={4} placeholder="Conteúdo *" value={minForm.content} onChange={e=>setMinForm({...minForm,content:e.target.value})} required /><Button type="submit">Guardar acta</Button></form>
      <table className="min-w-full text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2 text-left">Título</th><th className="px-3 py-2 text-left">Estado</th><th className="px-3 py-2 text-left">Data</th></tr></thead><tbody>{minutes.map(m=><tr key={m.id} className="border-t"><td className="px-3 py-2 font-medium">{m.title}</td><td className="px-3 py-2">{m.status}</td><td className="px-3 py-2">{new Date(m.createdAt).toLocaleDateString('pt-AO')}</td></tr>)}{minutes.length===0&&<tr><td colSpan={3} className="px-3 py-3 text-slate-500">Sem actas.</td></tr>}</tbody></table></Card>}

    {tab==='correspondence' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/correspondence',cForm,()=>setCForm({type:'INCOMING',subject:'',date:'',sender:'',recipient:'',reference:''}));}} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={cForm.type} onChange={e=>setCForm({...cForm,type:e.target.value})}><option value="INCOMING">Recebida</option><option value="OUTGOING">Expedida</option></select><Input placeholder="Assunto *" value={cForm.subject} onChange={e=>setCForm({...cForm,subject:e.target.value})} required /><Input type="date" value={cForm.date} onChange={e=>setCForm({...cForm,date:e.target.value})} required /><Input placeholder="Remetente" value={cForm.sender} onChange={e=>setCForm({...cForm,sender:e.target.value})} /><Input placeholder="Destinatário" value={cForm.recipient} onChange={e=>setCForm({...cForm,recipient:e.target.value})} /><Button type="submit">Registar</Button></form>
      <table className="min-w-full text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2 text-left">Tipo</th><th className="px-3 py-2 text-left">Assunto</th><th className="px-3 py-2 text-left">Data</th><th className="px-3 py-2 text-left">Estado</th></tr></thead><tbody>{corr.map(c=><tr key={c.id} className="border-t"><td className="px-3 py-2">{c.type==='INCOMING'?'Recebida':'Expedida'}</td><td className="px-3 py-2 font-medium">{c.subject}</td><td className="px-3 py-2">{new Date(c.date).toLocaleDateString('pt-AO')}</td><td className="px-3 py-2">{c.status}</td></tr>)}{corr.length===0&&<tr><td colSpan={4} className="px-3 py-3 text-slate-500">Sem correspondência.</td></tr>}</tbody></table></Card>}

    {tab==='documents' && <Card className="p-5 space-y-4"><form onSubmit={e=>{e.preventDefault();void submit('/documents',dForm,()=>setDForm({title:'',category:'',notes:''}));}} className="grid gap-3 sm:grid-cols-3"><Input placeholder="Título *" value={dForm.title} onChange={e=>setDForm({...dForm,title:e.target.value})} required /><Input placeholder="Categoria *" value={dForm.category} onChange={e=>setDForm({...dForm,category:e.target.value})} required /><Button type="submit">Registar documento</Button></form>
      <table className="min-w-full text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2 text-left">Título</th><th className="px-3 py-2 text-left">Categoria</th><th className="px-3 py-2 text-left">Data</th></tr></thead><tbody>{docs.map(d=><tr key={d.id} className="border-t"><td className="px-3 py-2 font-medium">{d.title}</td><td className="px-3 py-2">{d.category}</td><td className="px-3 py-2">{new Date(d.createdAt).toLocaleDateString('pt-AO')}</td></tr>)}{docs.length===0&&<tr><td colSpan={3} className="px-3 py-3 text-slate-500">Sem documentos.</td></tr>}</tbody></table></Card>}
  </div>;
}
