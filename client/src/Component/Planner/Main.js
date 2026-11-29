import React from 'react'

import ProjectChart from './ProjectChart'
import DetailsTable from './DetailsTable'
import { PageShell } from '../shared/ui'

export default function Main() {
  return (
    <PageShell>
      <DetailsTable />
    </PageShell>
  )
}
