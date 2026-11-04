// rightSlot: عنصر جنب الـ label (زي Forgot password?)
// inputSuffix: عنصر جوه الـ input على اليمين (زي Show)
export default function FormField({
  label,
  rightSlot,
  inputSuffix,
  className = "",
  ...inputProps
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-[11px] font-medium text-content">{label}</label>
        {rightSlot}
      </div>

      <div className="relative">
        <input
          {...inputProps}
          className="w-full rounded-xl border border-line bg-card px-3.5 py-3 text-xs text-content outline-none transition placeholder:text-muted/60 focus:border-primary"
        />
        {inputSuffix && (
          <div className="absolute inset-y-0 right-3 flex items-center text-[11px] text-muted">
            {inputSuffix}
          </div>
        )}
      </div>
    </div>
  );
}