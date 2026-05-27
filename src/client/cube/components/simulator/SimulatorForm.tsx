import type { SimulationInput } from '../../types/automod';

interface SimulatorFormProps {
  input: SimulationInput;
  onFieldChange: <K extends keyof SimulationInput>(key: K, value: SimulationInput[K]) => void;
}

export function SimulatorForm({ input, onFieldChange }: SimulatorFormProps) {
  return (
    <section className="rounded-xl border border-white/10 bg-slate-900/55 p-4">
      <p className="text-sm font-medium text-slate-100">Simulation Inputs</p>
      <div className="mt-4 grid gap-4">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-wide text-slate-400">User Information</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100" placeholder="Username" value={input.username} onChange={(e) => onFieldChange('username', e.target.value)} />
            <input className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100" placeholder="Flair text" value={input.flairText} onChange={(e) => onFieldChange('flairText', e.target.value)} />
            <input type="number" min={0} className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100" placeholder="Account age (days)" value={input.accountAgeDays} onChange={(e) => onFieldChange('accountAgeDays', Number(e.target.value) || 0)} />
            <input type="number" className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100" placeholder="Karma" value={input.karma} onChange={(e) => onFieldChange('karma', Number(e.target.value) || 0)} />
          </div>
          <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={input.isModerator} onChange={(e) => onFieldChange('isModerator', e.target.checked)} />
            Moderator account
          </label>
        </div>

        <div>
          <p className="mb-2 text-[11px] uppercase tracking-wide text-slate-400">Content Information</p>
          <div className="grid gap-2">
            <select className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100" value={input.contentType} onChange={(e) => onFieldChange('contentType', e.target.value as SimulationInput['contentType'])}>
              <option value="submission">submission</option>
              <option value="comment">comment</option>
            </select>
            <input className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100" placeholder="Post title" value={input.title} onChange={(e) => onFieldChange('title', e.target.value)} />
            <textarea className="min-h-24 rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100" placeholder="Post body" value={input.body} onChange={(e) => onFieldChange('body', e.target.value)} />
          </div>
        </div>
      </div>
    </section>
  );
}
