import { useController, type Control } from 'react-hook-form'
import { normalizedTipFormSchema, tipFormSchema, type TipFormValues } from '@/utils/validation'

/** Binds a tip form field to FieldInput: blocks invalid input and normalizes the value on blur. */
export function useTipField(control: Control<TipFormValues>, name: keyof TipFormValues) {
  const { field } = useController({ control, name })

  return {
    value: field.value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      if (tipFormSchema.shape[name].safeParse(e.target.value).success)
        field.onChange(e.target.value)
    },
    onBlur: () => {
      field.onChange(normalizedTipFormSchema.shape[name].parse(field.value))
      field.onBlur()
    },
  }
}
