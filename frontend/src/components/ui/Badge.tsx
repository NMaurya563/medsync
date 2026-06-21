import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
export function Badge({ children, tone = 'sage' }: { children: ReactNode; tone?: 'sage' | 'coral' | 'ink' | 'amber' }) { return <span className={cn('badge', `badge-${tone}`)}>{children}</span> }
