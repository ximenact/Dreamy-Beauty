
export default function SectionTitle({
  subtitle,
  title,
  description,
  centered = true
}) {
  return (
    <div className={`${centered ? 'text-center' : 'text-left'} mb-10`}>
      {subtitle && (
        <p className="text-[#91BBD0] uppercase tracking-[0.25em] text-xs font-semibold mb-3">
          {subtitle}
        </p>
      )}

      <h2 className="text-3xl md:text-4xl font-semibold text-[#6B5343]">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-[#927F70] max-w-2xl mx-auto leading-relaxed">
          {description}
        </p>
      )}
    </div>
  )
}
