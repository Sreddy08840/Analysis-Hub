import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '../../shared/components/Button'
import { Card } from '../../shared/components/Card'
import { Spinner } from '../../shared/components/Spinner'
import type { HttpError } from '../../shared/api/http'
import { generateAiReport, type AiModule, type AiReport } from './aiApi'

export function AiReportPanel({
  module,
  sourceId,
  token,
  title = 'AI Report',
}: {
  module: AiModule
  sourceId: string | null
  token: string | null
  title?: string
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ai, setAi] = useState<AiReport | null>(null)

  const disabled = !token || !sourceId || loading

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold">{title}</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Executive summary, insights, recommendations, and risk assessment generated via Groq.
          </div>
        </div>
        <Button
          disabled={disabled}
          onClick={async () => {
            if (!token || !sourceId) return
            setLoading(true)
            setError(null)
            try {
              const res = await generateAiReport(token, module, sourceId)
              setAi(res.report)
            } catch (err) {
              const e = err as HttpError
              setError(e.message ?? 'AI generation failed')
            } finally {
              setLoading(false)
            }
          }}
        >
          {loading ? (
            <>
              <Spinner size="sm" />
              Generating…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate AI Report
            </>
          )}
        </Button>
      </div>

      {error ? (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {ai ? (
        <div className="mt-5 grid gap-4">
          <Section title="Executive summary">
            <p className="text-sm text-slate-700 dark:text-slate-200">{ai.report.executiveSummary}</p>
          </Section>
          <Section title="Insights" items={ai.report.insights} />
          <Section title="Recommendations" items={ai.report.recommendations} />
          <Section title="Risk assessment" items={ai.report.riskAssessment} />

          <div className="text-xs text-slate-500 dark:text-slate-400">
            Model: {ai.model || 'groq'} • Stored in MongoDB • {new Date(ai.createdAt).toLocaleString()}
          </div>
        </div>
      ) : null}
    </Card>
  )
}

function Section({
  title,
  items,
  children,
}: {
  title: string
  items?: string[]
  children?: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-white/30 bg-white/35 p-4 shadow-sm backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-950/20">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </div>
      <div className="mt-2">
        {children ? children : items?.length ? (
          <ul className="grid gap-2 text-sm text-slate-700 dark:text-slate-200">
            {items.map((it, idx) => (
              <li key={idx}>• {it}</li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-slate-500 dark:text-slate-400">—</div>
        )}
      </div>
    </div>
  )
}

