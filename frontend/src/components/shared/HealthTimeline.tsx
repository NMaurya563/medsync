import { Apple, CalendarDays, Check, ClipboardPenLine, Pill } from 'lucide-react'
import { timeline } from '../../services/mockData'
import { Card } from '../ui/Card'
const icons = { medicine:Pill, meal:Apple, appointment:CalendarDays, note:ClipboardPenLine }
export function HealthTimeline() { return <Card className="timeline-card"><div className="section-heading"><div><span className="eyebrow">YOUR DAY</span><h2>Health timeline</h2></div><button className="text-button">View all</button></div><div className="timeline">{timeline.map(item=>{const Icon=icons[item.type]; return <div className="timeline-item" key={item.id}><time>{item.time}</time><div className={item.complete?'timeline-icon complete':'timeline-icon'}><Icon size={16}/></div><div><strong>{item.title}</strong><p>{item.detail}</p></div>{item.complete&&<Check className="check" size={16}/>}</div>})}</div></Card> }
