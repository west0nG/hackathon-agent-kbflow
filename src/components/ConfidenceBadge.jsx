export default function ConfidenceBadge({ level }) {
  const styles = {
    high: 'bg-emerald-50 text-emerald-600',
    medium: 'bg-amber-50 text-amber-600',
    low: 'bg-red-50 text-red-500',
  }
  const labels = {
    high: 'High Confidence',
    medium: 'Medium Confidence',
    low: 'Low Confidence',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[level] || styles.medium}`}>
      {labels[level] || level}
    </span>
  )
}
