
import {
  Activity,
  Target,
  ShieldAlert,
  BarChart3,
  Info,
  AlertTriangle,
} from 'lucide-react'

const metrics = [
  {
    name: 'Precision',
    value: '92.4%',
    description: 'Illustrative value',
    icon: Target,
    color: 'text-indigo-400',
  },
  {
    name: 'Recall',
    value: '89.7%',
    description: 'Illustrative value',
    icon: Activity,
    color: 'text-cyan-400',
  },
  {
    name: 'F1 Score',
    value: '91.0%',
    description: 'Illustrative value',
    icon: BarChart3,
    color: 'text-violet-400',
  },
  {
    name: 'False Positive Rate',
    value: '4.2%',
    description: 'Illustrative value',
    icon: ShieldAlert,
    color: 'text-amber-400',
  },
]

const confusionMatrix = [
  { label: 'True Positive', value: 'Illustrative', color: 'text-emerald-400' },
  { label: 'False Positive', value: 'Illustrative', color: 'text-red-400' },
  { label: 'True Negative', value: 'Illustrative', color: 'text-emerald-400' },
  { label: 'False Negative', value: 'Illustrative', color: 'text-amber-400' },
]

export default function Metrics() {
  return (
    <div className="space-y-8">

      <header>
        <div className="mb-3 flex items-center gap-2 text-indigo-400">
          <Activity size={19} />
          <span className="text-xs font-bold tracking-widest">
            CYBERSHIELD-X / MODEL INTELLIGENCE
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white">
          Model Performance
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Evaluate the performance and reliability of fraud detection models.
        </p>
      </header>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <div className="flex items-center gap-2 text-amber-300">
          <AlertTriangle size={18} />
          <span className="font-semibold text-sm">
            Illustrative evaluation data
          </span>
        </div>
        <p className="mt-2 text-xs leading-5 text-slate-400">
          The displayed figures are placeholders for UI development.
          They are not measured results from a trained model.
          Replace them with actual test-set evaluation results before
          presenting model performance to judges.
        </p>
      </div>

      {/* Metric Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon

          return (
            <div
              key={metric.name}
              className="rounded-2xl border border-white/10 bg-[#111827] p-5"
            >
              <Icon size={23} className={metric.color} />

              <h2 className="mt-5 text-3xl font-bold text-white">
                {metric.value}
              </h2>

              <p className="mt-2 font-semibold text-slate-300">
                {metric.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {metric.description}
              </p>
            </div>
          )
        })}
      </section>

      {/* PR-AUC */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="flex items-center gap-3">
          <BarChart3 className="text-cyan-400" size={23} />
          <div>
            <h2 className="font-bold text-white">
              Precision-Recall AUC
            </h2>
            <p className="text-xs text-slate-400">
              Area under the precision-recall curve
            </p>
          </div>
        </div>

        <p className="mt-5 text-3xl font-bold text-white">
          Not evaluated
        </p>

        <p className="mt-2 text-sm text-slate-400">
          Actual PR-AUC will be displayed after backend model evaluation.
          This metric is particularly useful when fraud cases are
          less frequent than genuine transactions.
        </p>
      </section>

      {/* Confusion Matrix */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <h2 className="font-bold text-white">
          Confusion Matrix
        </h2>

        <p className="mt-2 text-xs text-slate-400">
          Classification outcomes on the evaluation dataset.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {confusionMatrix.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <p className="text-sm text-slate-400">
                {item.label}
              </p>
              <p className={`mt-2 text-lg font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Evaluation Considerations */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="flex items-center gap-2">
          <Info className="text-indigo-400" size={20} />
          <h2 className="font-bold text-white">
            Evaluation Considerations
          </h2>
        </div>

        <div className="mt-5 space-y-4 text-sm text-slate-400">
          <div>
            <h3 className="font-semibold text-white">
              Class Imbalance
            </h3>
            <p className="mt-1">
              Fraud datasets can contain significantly fewer fraudulent
              samples than genuine samples. Accuracy alone may therefore
              be misleading.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white">
              False Positives
            </h3>
            <p className="mt-1">
              Genuine transactions incorrectly flagged as fraudulent
              can inconvenience users and reduce trust.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white">
              Dataset Limitations
            </h3>
            <p className="mt-1">
              Model performance depends on dataset quality, coverage,
              freshness and the evaluation methodology.
            </p>
          </div>
        </div>
      </section>

    </div>
  )
}
