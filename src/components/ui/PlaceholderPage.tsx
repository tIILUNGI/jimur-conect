import { Construction } from 'lucide-react';
import { Card } from './Card';
import { PageHeader } from './PageHeader';

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <PageHeader title={title} subtitle={description} />
      <Card className="p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Construction size={24} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Módulo em implementação</h2>
          <p className="mt-2 max-w-lg text-sm text-slate-600">
            Esta área já está prevista na navegação e será ligada à API e à base de dados nas próximas fatias de desenvolvimento.
          </p>
        </div>
      </Card>
    </div>
  );
}
