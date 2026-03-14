'use client'

import { useEffect } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function LoginPage() {
  const { status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace('/cliente/dashboard')
    } else if (status === 'unauthenticated') {
      signIn('kinde', { callbackUrl: '/cliente/dashboard' })
    }
  }, [status, router])

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-white">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
    </div>
  )
}
