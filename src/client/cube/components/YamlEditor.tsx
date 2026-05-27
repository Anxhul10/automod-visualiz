import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import type { OnMount } from '@monaco-editor/react';
import { AlertTriangle, Play } from 'lucide-react';
import { Card } from './ui/card';

const MonacoEditor = lazy(() => import('@monaco-editor/react'));

interface YamlEditorProps {
  value: string;
  parseError: string | undefined;
  onChange: (value: string) => void;
  onParse: () => void;
}

export function YamlEditor({ value, parseError, onChange, onParse }: YamlEditorProps) {
  const [monacoMounted, setMonacoMounted] = useState(false);
  const [monacoTimedOut, setMonacoTimedOut] = useState(false);

  useEffect(() => {
    console.debug('[cube] Devvit WebView editor init');
  }, []);

  useEffect(() => {
    console.debug('[cube] YAML state updated', { length: value.length });
  }, [value]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!monacoMounted) {
        console.warn('[cube] Monaco mount timeout; falling back to textarea');
        setMonacoTimedOut(true);
      }
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [monacoMounted]);

  const handleMonacoMount = useMemo<OnMount>(
    () => () => {
      console.debug('[cube] Monaco editor mounted');
      setMonacoMounted(true);
      setMonacoTimedOut(false);
    },
    [],
  );

  const fallbackEditor = (
    <textarea
      className="h-full w-full resize-none bg-slate-950 p-3 font-mono text-xs text-slate-200 outline-none"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      spellCheck={false}
    />
  );

  const showMonaco = !monacoTimedOut;

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 p-3">
        <p className="text-sm font-medium text-slate-200">AutoModerator YAML</p>
        <button
          className="inline-flex items-center rounded-md border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs font-medium text-blue-100 transition-colors hover:bg-blue-500/30"
          onClick={onParse}
        >
          <Play className="mr-1.5 h-3.5 w-3.5" />
          Parse Workflow
        </button>
      </div>
      <div className="h-full min-h-[350px]">
        {showMonaco ? (
          <Suspense fallback={fallbackEditor}>
            <MonacoEditor
              height="100%"
              defaultLanguage="yaml"
              value={value}
              onChange={(updated) => onChange(updated ?? '')}
              onMount={handleMonacoMount}
              loading={fallbackEditor}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                automaticLayout: true,
              }}
            />
          </Suspense>
        ) : (
          fallbackEditor
        )}
      </div>
      {monacoTimedOut ? (
        <div className="border-t border-amber-500/30 bg-amber-950/40 p-3 text-xs text-amber-200">
          Monaco editor did not initialize in time inside WebView. Using safe fallback editor.
        </div>
      ) : null}
      {parseError ? (
        <div className="border-t border-red-500/30 bg-red-950/40 p-3 text-xs text-red-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p>{parseError}</p>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
