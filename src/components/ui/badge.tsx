'use client'

import { cn } from '@/lib/utils'
import * as React from 'react'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'destructive' | 'secondary' | 'outline' | 'info' | 'warning'
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-md border gap-1.5 px-2.5 py-0.5 text-xs font-medium',
          variant === 'default' && 'bg-gray-800 text-gray-300',
          variant === 'success' && 'bg-green-500/20 text-green-400 border border-green-500/20',
          variant === 'destructive' && 'bg-red-500/20 text-red-400 border border-red-500/20',
          variant === 'secondary' && 'bg-gray-700 text-gray-300',
          variant === 'outline' && 'border border-gray-700 text-gray-300 hover:bg-gray-700',
          variant === 'info' && 'bg-blue-500/20 text-blue-400 border border-blue-500/20',
          variant === 'warning' && 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/20',
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)
Badge.displayName = 'Badge'

export { Badge }
export type { BadgeProps }