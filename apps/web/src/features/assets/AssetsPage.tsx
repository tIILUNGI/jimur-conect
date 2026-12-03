import { FormEvent, useEffect, useState } from 'react';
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
  return <div>
    <PageHeader title="Património" subtitle="Inventário e controlo de bens da organização." />
    {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}
    <Card className="mb-6 p-5"><form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Input placeholder="Nome do bem *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /><Input placeholder="Código" value={form.code} onChange={e=>setForm({...form,code:e.target.value})} /><Input placeholder="Categoria" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} /><Input placeholder="Localização" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} /><Button type="submit">Registar</Button></form></Card>
    <Card className="p-4 overflow-x-auto"><table className="min-w-full text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2 text-left">Código</th><th className="px-3 py-2 text-left">Bem</th><th className="px-3 py-2 text-left">Categoria</th><th className="px-3 py-2 text-left">Localização</th><th className="px-3 py-2 text-left">Estado</th></tr></thead><tbody>
      {items.map(a=><tr key={a.id} className="border-t"><td className="px-3 py-2">{a.code||'—'}</td><td className="px-3 py-2 font-medium">{a.name}</td><td className="px-3 py-2">{a.category||'—'}</td><td className="px-3 py-2">{a.location||'—'}</td><td className="px-3 py-2"><Badge tone={a.status==='GOOD'?'green':a.status==='WRITTEN_OFF'?'red':'amber'}>{a.status}</Badge></td></tr>)}
      {items.length===0 && <tr><td colSpan={5} className="px-3 py-3 text-slate-500">Sem bens registados.</td></tr>}
    </tbody></table></Card>
  </div>;
}
