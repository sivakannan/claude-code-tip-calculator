'use client'

import { useState } from 'react'
import styles from './page.module.css'
import { DEFAULTS } from '@/types/tip-state'
import { formatCurrency } from '@/utils/format'
import { isValidDraft, normalizeValue, type TipFormValues } from '@/utils/validation'
import { useTipCalculator } from '@/hooks/useTipCalculator'
import { FieldInput } from '@/components/field-input/field-input'
import { ComputedField } from '@/components/computed-field/computed-field'
import { SplitSection } from '@/components/split-section/split-section'

export default function Page() {
  const [values, setValues] = useState<TipFormValues>(DEFAULTS)
  const [splitOpen, setSplitOpen] = useState(false)

  const { tipAmount, total, tipPerPerson, totalPerPerson } = useTipCalculator(
    values.bill,
    values.tip,
    values.people,
  )

  const fieldProps = (name: keyof TipFormValues) => ({
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target
      if (isValidDraft(name, value)) setValues((v) => ({ ...v, [name]: value }))
    },
    onBlur: () => setValues((v) => ({ ...v, [name]: normalizeValue(name, v[name]) })),
  })

  const handleReset = () => {
    setValues(DEFAULTS)
    setSplitOpen(false)
  }

  return (
    <div className={styles.page}>
      <h1 className={styles['page-title']}>Tip Calculator</h1>
      <div className={styles.card}>
        <div className={styles['split-row']}>
          <FieldInput label="Bill" {...fieldProps('bill')} type="text" inputMode="decimal" />
          <FieldInput label="Tip" {...fieldProps('tip')} type="number" min="0" max="100" />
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
            {...fieldProps('people')}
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
