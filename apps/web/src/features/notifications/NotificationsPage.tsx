import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

export function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  async function load(){ try{ const {data}=await api.get('/notifications'); setItems(data);}catch{} }
  useEffect(()=>{void load();},[]);
  async function readAll(){ await api.post('/notifications/read-all'); await load(); }
  return <div>
    <PageHeader title="Notificações" subtitle="Alertas e comunicações do sistema." actions={<Button variant="secondary" onClick={()=>void readAll()}>Marcar todas como lidas</Button>} />
    <Card className="divide-y divide-slate-100">
      {items.map(n=><div key={n.id} className="p-4"><div className="flex items-center justify-between gap-3"><div className="font-medium text-slate-900">{n.title}</div><div className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString('pt-AO')}</div></div><p className="mt-1 text-sm text-slate-600">{n.message}</p><div className="mt-1 text-xs text-slate-500">{n.status==='UNREAD'?'Não lida':'Lida'}</div></div>)}
      {items.length===0 && <div className="p-6 text-sm text-slate-500">Sem notificações.</div>}
    </Card>
  </div>;
}
