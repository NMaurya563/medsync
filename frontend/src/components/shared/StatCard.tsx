import type { ReactNode } from 'react'
import { Card } from '../ui/Card'
export function StatCard({ label, value, detail, icon }: { label: string; value: string; detail: string; icon?: ReactNode }) { return <Card className="stat-card"><div className="stat-icon">{icon}</div><span>{label}</span><strong>{value}</strong><small>{detail}</small></Card> }
