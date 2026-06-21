import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'
export function Card({ children, className, ...props }: HTMLAttributes<HTMLElement> & { children: ReactNode }) { return <section className={cn('card', className)} {...props}>{children}</section> }
