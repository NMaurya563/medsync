import { useState, type ReactNode } from 'react'
import { AppSidebar } from './AppSidebar'
import { Topbar } from './Topbar'
import { LegalLinks } from '../shared/LegalLinks'
export function DashboardLayout({ children }: { children: ReactNode }) { const [open,setOpen]=useState(false); return <div className="app-layout"><div className={open?'sidebar-wrap open':'sidebar-wrap'}><AppSidebar/></div>{open&&<button className="mobile-scrim" onClick={()=>setOpen(false)} aria-label="Close menu"/>}<main className="main-area"><Topbar onMenu={()=>setOpen(true)}/><div className="page-content"><p className="demo-notice">Local demo with sample records. Use fictional information only. Orders, invitations, notifications, and sharing are simulated.</p>{children}<LegalLinks/></div></main></div> }
