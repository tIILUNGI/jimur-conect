import { FormEvent, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

export function AssetsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ name:'', code:'', category:'', location:'', responsible:'' });
  const [error, setError] = useState<string|null>(null);
  async function load(){ try{ const {data}=await api.get('/assets'); setItems(data);}catch(e:any){setError(e?.response?.data?.message||'Erro ao carregar património.');}}
  useEffect(()=>{void load();},[]);
  async function create(e:FormEvent){ e.preventDefault(); setError(null); try{ await api.post('/assets',form); setForm({name:'',code:'',category:'',location:'',responsible:''}); await load(); }catch(e:any){setError(e?.response?.data?.message||'Erro.');}}

  const byStatus = (s:string) => items.filter(i => i.status === s).length;
  const chartData = [
    { name: 'Bom', value: byStatus('GOOD'), fill: '#1a6b57' },
    { name: 'Danificado', value: byStatus('DAMAGED'), fill: '#d97706' },
    { name: 'Manutenção', value: byStatus('MAINTENANCE'), fill: '#2563eb' },
    { name: 'Abatido', value: byStatus('WRITTEN_OFF'), fill: '#dc2626' },
  ];

  return <div className="space-y-6">
    <PageHeader title="Património" subtitle="Inventário e controlo de bens da organização." />
    {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="p-5"><div className="text-sm text-slate-500">Total de bens</div><div className="mt-2 text-3xl font-bold tracking-tight">{items.length}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Em bom estado</div><div className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">{byStatus('GOOD')}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Danificados/Manutenção</div><div className="mt-2 text-3xl font-bold tracking-tight text-amber-700">{byStatus('DAMAGED') + byStatus('MAINTENANCE')}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Abatidos</div><div className="mt-2 text-3xl font-bold tracking-tight text-red-700">{byStatus('WRITTEN_OFF')}</div></Card>
    </div>

    <Card className="p-5">
      <h2 className="text-base font-semibold text-slate-900 mb-1">Estado do património</h2>
      <p className="text-sm text-slate-500 mb-5">Distribuição dos bens por estado</p>
      <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} /><XAxis dataKey="name" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><Tooltip cursor={{fill:"#f8fafc"}} contentStyle={{borderRadius:12,border:"1px solid #e5ebe7",boxShadow:"0 8px 24px rgba(15,26,22,0.06)"}} /><Bar dataKey="value" name="Bens" radius={[8,8,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
    </Card>

    <Card className="p-5"><h2 className="text-base font-semibold text-slate-900 mb-4">Registar bem</h2><form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Input placeholder="Nome do bem *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /><Input placeholder="Código" value={form.code} onChange={e=>setForm({...form,code:e.target.value})} /><Input placeholder="Categoria" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} /><Input placeholder="Localização" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} /><Button type="submit">Registar</Button></form></Card>

    <Card className="p-5 overflow-x-auto"><h2 className="text-base font-semibold text-slate-900 mb-4">Inventário</h2><table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Código</th><th className="px-4 py-3 text-left">Bem</th><th className="px-4 py-3 text-left">Categoria</th><th className="px-4 py-3 text-left">Localização</th><th className="px-4 py-3 text-left">Estado</th></tr></thead><tbody>
      {items.map(a=><tr key={a.id} className="border-t"><td className="px-4 py-3">{a.code||'—'}</td><td className="px-4 py-3 font-medium">{a.name}</td><td className="px-4 py-3">{a.category||'—'}</td><td className="px-4 py-3">{a.location||'—'}</td><td className="px-4 py-3"><Badge tone={a.status==='GOOD'?'green':a.status==='WRITTEN_OFF'?'red':'amber'}>{a.status}</Badge></td></tr>)}
      {items.length===0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">Sem bens registados.</td></tr>}
    </tbody></table></Card>
  </div>;
}
