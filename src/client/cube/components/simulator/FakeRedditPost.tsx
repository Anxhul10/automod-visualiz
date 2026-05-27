import type { SimulationInput } from '../../types/automod';

interface FakeRedditPostProps {
  input: SimulationInput;
}

export function FakeRedditPost({ input }: FakeRedditPostProps) {
  return (
    <section className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
      <p className="text-[11px] uppercase tracking-wide text-slate-400">Fake Reddit Post Preview</p>
      <div className="mt-3 rounded-lg border border-white/10 bg-slate-950/70 p-4">
        <p className="text-xs text-slate-400">r/{input.subreddit || 'testsub'}</p>
        <p className="mt-1 text-xs text-slate-500">
          Posted by u/{input.username || 'test_user'} - {input.accountAgeDays} day old account
        </p>
        <p className="mt-3 text-sm font-medium text-slate-100">{input.title || 'post title'}</p>
        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{input.body || 'post body'}</p>
      </div>
    </section>
  );
}
