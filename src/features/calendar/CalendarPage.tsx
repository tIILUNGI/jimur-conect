import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, ClipboardList, MapPin, Clock3, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Panel } from '../../components/ui/Panel';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';

type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  kind: 'Actividade' | 'Reunião';
  status?: string;
  committee?: string;
  location?: string;
  time?: string;
};

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function eventStatusTone(status?: string) {
  if (status === 'REALIZED' || status === 'HELD') return 'green' as const;
  if (status === 'NOT_REALIZED' || status === 'CANCELLED') return 'red' as const;
  return 'amber' as const;
}

export function CalendarPage() {
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(() => new Date());
  const [filter, setFilter] = useState<'all' | 'activity' | 'meeting'>('all');
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);

  useEffect(() => {
    let live = true;
    Promise.allSettled([api.get('/activities'), api.get('/meetings')]).then(([a, m]) => {
      if (!live) return;
      if (a.status === 'fulfilled') setActivities(Array.isArray(a.value.data) ? a.value.data : []);
      if (m.status === 'fulfilled') setMeetings(Array.isArray(m.value.data) ? m.value.data : []);
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const events = useMemo<CalendarEvent[]>(() => {
    const activityEvents = activities
      .filter((item) => item.plannedDate)
      .map((item) => ({
        id: item.id,
        title: item.title,
        date: item.plannedDate,
        kind: 'Actividade' as const,
        status: item.executionStatus,
        committee: item.committee?.name,
        location: item.location,
        time: new Date(item.plannedDate).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
      }));
    const meetingEvents = meetings.map((item) => ({
      id: item.id,
      title: item.title,
      date: item.date,
      kind: 'Reunião' as const,
      status: item.status,
      location: item.location,
      time: new Date(item.date).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
    }));
    const all = [...activityEvents, ...meetingEvents];
    if (filter === 'activity') return all.filter((item) => item.kind === 'Actividade');
    if (filter === 'meeting') return all.filter((item) => item.kind === 'Reunião');
    return all;
  }, [activities, meetings, filter]);

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((event) => {
      const key = dayKey(new Date(event.date));
      map.set(key, [...(map.get(key) || []), event]);
    });
    return map;
  }, [events]);

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [cursor]);

  const selectedEvents = (byDay.get(dayKey(selected)) || []).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const monthLabel = cursor.toLocaleDateString('pt-AO', { month: 'long', year: 'numeric' });
  const selectedLabel = selected.toLocaleDateString('pt-AO', { weekday: 'long', day: '2-digit', month: 'long' });

  const upcoming = events
    .filter((event) => new Date(event.date) >= new Date() && event.date !== selected.toISOString())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 4);

  const moveMonth = (delta: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
            <CalendarDays size={12} /> Calendário institucional
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Agenda da JIMUR</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">Actividades de todas as secretarias, reuniões dos órgãos e datas institucionais.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'Tudo' },
            { key: 'activity', label: 'Actividades' },
            { key: 'meeting', label: 'Reuniões' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key as typeof filter)}
              className={`rounded-xl px-3.5 py-2 text-[12px] font-semibold transition ${filter === item.key ? 'bg-[var(--primary)] text-white shadow-sm' : 'border border-[var(--border)] bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <Panel bodyClassName="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold first-letter:uppercase text-slate-900">{monthLabel}</h2>
              <p className="text-[11.5px] text-slate-500">{events.length} eventos no calendário</p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => moveMonth(-1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50" aria-label="Mês anterior"><ChevronLeft size={16} /></button>
              <button onClick={() => { const today = new Date(); setCursor(today); setSelected(today); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:bg-slate-50">Hoje</button>
              <button onClick={() => moveMonth(1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50" aria-label="Mês seguinte"><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => <div key={day} className="pb-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">{day}</div>)}
            {cells.map((date) => {
              const key = dayKey(date);
              const dayEvents = byDay.get(key) || [];
              const inMonth = date.getMonth() === cursor.getMonth();
              const isToday = dayKey(date) === dayKey(new Date());
              const isSelected = dayKey(date) === dayKey(selected);
              return (
                <button
                  key={key}
                  onClick={() => setSelected(date)}
                  className={`min-h-[72px] rounded-xl border p-1.5 text-left transition sm:min-h-[92px] sm:p-2 ${
                    isSelected ? 'border-[var(--primary)] bg-emerald-50/60 ring-1 ring-[var(--primary)]/20' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/60'
                  } ${inMonth ? 'bg-white' : 'bg-slate-50/40'}`}
                >
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${isToday ? 'bg-[var(--primary)] text-white' : inMonth ? 'text-slate-700' : 'text-slate-300'}`}>
                    {date.getDate()}
                  </span>
                  <div className="mt-1 space-y-0.5">
                    {dayEvents.slice(0, 2).map((event) => (
                      <span key={`${event.kind}-${event.id}`} className={`hidden truncate rounded px-1 py-0.5 text-[9px] font-medium sm:block ${event.kind === 'Reunião' ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {event.title}
                      </span>
                    ))}
                    <span className="flex gap-0.5 sm:hidden">
                      {dayEvents.slice(0, 3).map((event) => <span key={`${event.kind}-${event.id}`} className={`h-1.5 w-1.5 rounded-full ${event.kind === 'Reunião' ? 'bg-sky-500' : 'bg-emerald-500'}`} />)}
                    </span>
                    {dayEvents.length > 2 && <span className="hidden text-[8.5px] font-semibold text-slate-400 sm:block">+{dayEvents.length - 2} mais</span>}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-4 text-[10.5px] text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Actividades</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-500" /> Reuniões</span>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Dia seleccionado" subtitle={selectedLabel}>
            {selectedEvents.length === 0 ? (
              <EmptyState icon={CalendarDays} title="Sem eventos" description="Não existem actividades ou reuniões neste dia." compact />
            ) : (
              <div className="space-y-2.5">
                {selectedEvents.map((event) => (
                  <div key={`${event.kind}-${event.id}`} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12.5px] font-semibold text-slate-800">{event.title}</span>
                      <Badge tone={eventStatusTone(event.status)}>{event.kind}</Badge>
                    </div>
                    <div className="mt-2 space-y-1 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1.5"><Clock3 size={11} /> {event.time}</span>
                      {event.committee && <span className="flex items-center gap-1.5"><ClipboardList size={11} /> {event.committee}</span>}
                      {event.location && <span className="flex items-center gap-1.5"><MapPin size={11} /> {event.location}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Próximos eventos" subtitle="Depois de hoje">
            {upcoming.length === 0 ? (
              <EmptyState icon={CalendarDays} title="Agenda livre" description="Sem eventos futuros registados." compact />
            ) : (
              <div className="space-y-2">
                {upcoming.map((event) => (
                  <button key={`${event.kind}-${event.id}`} onClick={() => { setSelected(new Date(event.date)); setCursor(new Date(event.date)); }} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-slate-50">
                    <span className="flex w-10 shrink-0 flex-col items-center rounded-lg border border-slate-100 bg-white py-1">
                      <span className="text-[8.5px] font-bold uppercase text-slate-400">{new Date(event.date).toLocaleDateString('pt-AO', { month: 'short' }).replace('.', '')}</span>
                      <span className="text-[14px] font-bold leading-none text-slate-800">{new Date(event.date).getDate()}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-semibold text-slate-800">{event.title}</span>
                      <span className="block text-[10.5px] text-slate-500">{event.kind} · {event.time}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <Link to="/app/actividades" className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 px-3 py-2 text-[11.5px] font-semibold text-slate-500 hover:border-emerald-300 hover:text-emerald-700">
              <Plus size={13} /> Programar actividade
            </Link>
          </Panel>
        </div>
      </div>

      {!loading && events.length === 0 && (
        <Panel>
          <EmptyState icon={CalendarDays} title="Calendário ainda vazio" description="As actividades e reuniões registadas nos módulos próprios aparecem automaticamente aqui." />
        </Panel>
      )}
    </div>
  );
}
