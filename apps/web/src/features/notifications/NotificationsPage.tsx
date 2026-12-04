import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

export function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  async function load(){ try{ const {data}=await api.get('/notifications'); setItems(data);}catch{} }
  useEffect(()=>{void load();},[]);
  async function readAll(){ await api.post('/notifications/read-all'); await load(); }

  const unread = items.filter(n => n.status === 'UNREAD').length;
  const read = items.length - unread;
  const chartData = [{ name: 'Não lidas', value: unread, fill: '#d97706' }, { name: 'Lidas', value: read, fill: '#1a6b57' }];

  return <div className="space-y-6">
    <PageHeader title="Notificações" subtitle="Alertas e comunicações do sistema." actions={<Button variant="secondary" onClick={()=>void readAll()}>Marcar todas como lidas</Button>} />

    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="p-5"><div className="text-sm text-slate-500">Total</div><div className="mt-2 text-3xl font-bold tracking-tight">{items.length}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Não lidas</div><div className="mt-2 text-3xl font-bold tracking-tight text-amber-700">{unread}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Lidas</div><div className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">{read}</div></Card>
    </div>

    <Card className="p-5">
      <h2 className="text-base font-semibold text-slate-900 mb-1">Estado das notificações</h2>
      <p className="text-sm text-slate-500 mb-5">Leitura e pendências</p>
      <div className="h-48"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} /><XAxis dataKey="name" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} /><Tooltip cursor={{fill:"#f8fafc"}} contentStyle={{borderRadius:12,border:"1px solid #e5ebe7",boxShadow:"0 8px 24px rgba(15,26,22,0.06)"}} /><Bar dataKey="value" name="Notificações" radius={[8,8,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
    </Card>

    <Card className="divide-y divide-slate-100">
      {items.map(n=><div key={n.id} className="p-4"><div className="flex items-center justify-between gap-3"><div className="font-medium text-slate-900">{n.title}</div><div className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString('pt-AO')}</div></div><p className="mt-1 text-sm text-slate-600">{n.message}</p><div className="mt-1 text-xs"><span className={n.status==='UNREAD'?'text-amber-700 font-medium':'text-slate-500'}>{n.status==='UNREAD'?'Não lida':'Lida'}</span></div></div>)}
      {items.length===0 && <div className="p-6 text-sm text-slate-500">Sem notificações.</div>}
    </Card>
  </div>;
}
