'use client'

import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import styles from './page.module.css'
import { DEFAULTS } from '@/types/tip-state'
import { formatCurrency } from '@/utils/format'
import { isValidDraft, normalizeValue, type TipFormValues } from '@/utils/validation'
import { useTipCalculator } from '@/hooks/useTipCalculator'
import { FieldInput } from '@/components/field-input/field-input'
import { ComputedField } from '@/components/computed-field/computed-field'
import { SplitSection } from '@/components/split-section/split-section'

export default function Page() {
  const { control, getValues, reset, setValue } = useForm<TipFormValues>({
    defaultValues: DEFAULTS,
  })
  const [bill, tip, people] = useWatch({ control, name: ['bill', 'tip', 'people'] })
  const [splitOpen, setSplitOpen] = useState(false)

  const { tipAmount, total, tipPerPerson, totalPerPerson } = useTipCalculator(bill, tip, people)

  const fieldProps = (name: keyof TipFormValues, value: string) => ({
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isValidDraft(name, e.target.value)) setValue(name, e.target.value)
    },
    onBlur: () => setValue(name, normalizeValue(name, getValues(name))),
  })

  const handleReset = () => {
    reset()
    setSplitOpen(false)
  }

  return (
    <div className={styles.page}>
      <h1 className={styles['page-title']}>Tip Calculator</h1>
      <div className={styles.card}>
        <div className={styles['split-row']}>
          <FieldInput label="Bill" {...fieldProps('bill', bill)} type="text" inputMode="decimal" />
          <FieldInput label="Tip" {...fieldProps('tip', tip)} type="number" min="0" max="100" />
        </div>

        <div className={styles['split-row']}>
          <ComputedField label="Tip amount" value={formatCurrency(tipAmount)} />
          <ComputedField label="Total" value={formatCurrency(total)} />
        </div>

        <div className={styles.divider} />

        <SplitSection
          label="Are you splitting the bill?"
          open={splitOpen}
          onToggle={() => setSplitOpen((o) => !o)}
        >
          <FieldInput
            label="Number of people"
            {...fieldProps('people', people)}
            type="number"
            min="2"
            max="50"
          />
          <div className={styles['split-row']}>
            <ComputedField label="Tip per person" value={formatCurrency(tipPerPerson)} />
            <ComputedField label="Total per person" value={formatCurrency(totalPerPerson)} />
          </div>
        </SplitSection>

        <button className={styles['reset-btn']} onClick={handleReset}>
          Reset
        </button>
      </div>
    </div>
  )
}
