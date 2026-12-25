'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import styles from './page.module.css'
import { DEFAULTS } from '@/types/tip-state'
import { formatCurrency } from '@/utils/format'
import type { TipFormValues } from '@/utils/validation'
import { useTipCalculator } from '@/hooks/useTipCalculator'
import { useTipField } from '@/hooks/useTipField'
import { FieldInput } from '@/components/field-input/field-input'
import { ComputedField } from '@/components/computed-field/computed-field'
import { SplitSection } from '@/components/split-section/split-section'

export default function Page() {
  const { control, reset } = useForm<TipFormValues>({ defaultValues: DEFAULTS })
  const bill = useTipField(control, 'bill')
  const tip = useTipField(control, 'tip')
  const people = useTipField(control, 'people')
  const [splitOpen, setSplitOpen] = useState(false)

  const { tipAmount, total, tipPerPerson, totalPerPerson } = useTipCalculator(bill.value, tip.value, people.value)

  const handleReset = () => {
    reset()
    setSplitOpen(false)
  }

  return (
    <div className={styles.page}>
      <h1 className={styles['page-title']}>Tip Calculator</h1>
      <div className={styles.card}>
        <div className={styles['split-row']}>
          <FieldInput
            label="Bill"
            {...bill}
            type="text"
            inputMode="decimal"
          />
          <FieldInput
            label="Tip"
            {...tip}
            type="number"
            min="0"
            max="100"
          />
        </div>

        <div className={styles['split-row']}>
          <ComputedField label="Tip amount" value={formatCurrency(tipAmount)} />
          <ComputedField label="Total" value={formatCurrency(total)} />
        </div>

        <div className={styles.divider} />

        <SplitSection label="Are you splitting the bill?" open={splitOpen} onToggle={() => setSplitOpen(o => !o)}>
          <FieldInput
            label="Number of people"
            {...people}
            type="number"
            min="2"
            max="50"
          />
          <div className={styles['split-row']}>
            <ComputedField label="Tip per person" value={formatCurrency(tipPerPerson)} />
            <ComputedField label="Total per person" value={formatCurrency(totalPerPerson)} />
          </div>
        </SplitSection>

        <button className={styles['reset-btn']} onClick={handleReset}>Reset</button>
      </div>
    </div>
  )
}
