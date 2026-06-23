import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Theme } from '../types'

interface ThemeContextValue { theme: Theme; effectiveTheme: 'light' | 'dark'; setTheme: (theme: Theme) => void; cycleTheme: () => void }
const ThemeContext = createContext<ThemeContextValue | null>(null)
const storageKey = 'medsync:theme'
const getStoredTheme = (): Theme => { const value = localStorage.getItem(storageKey); return value === 'dark' || value === 'system' ? value : 'light' }
const getSystemTheme = (): 'light' | 'dark' => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
export function ThemeProvider({ children }: { children: ReactNode }) { const [theme, setThemeState] = useState<Theme>(getStoredTheme); const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme); const effectiveTheme = theme === 'system' ? systemTheme : theme; useEffect(() => { const media = window.matchMedia('(prefers-color-scheme: dark)'); const handleChange = () => setSystemTheme(media.matches ? 'dark' : 'light'); handleChange(); media.addEventListener('change', handleChange); return () => media.removeEventListener('change', handleChange) }, []); useEffect(() => { localStorage.setItem(storageKey, theme); document.documentElement.dataset.theme = effectiveTheme }, [theme, effectiveTheme]); const value = useMemo(() => ({ theme, effectiveTheme, setTheme: setThemeState, cycleTheme: () => setThemeState(current => current === 'light' ? 'dark' : current === 'dark' ? 'system' : 'light') }), [theme, effectiveTheme]); return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider> }
export function useTheme() { const context = useContext(ThemeContext); if (!context) throw new Error('useTheme must be used inside ThemeProvider'); return context }
