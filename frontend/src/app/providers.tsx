import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { AuthProvider } from './auth'
import { ThemeProvider } from './theme'

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())
  return <QueryClientProvider client={queryClient}><AuthProvider><ThemeProvider>{children}</ThemeProvider></AuthProvider></QueryClientProvider>
}
