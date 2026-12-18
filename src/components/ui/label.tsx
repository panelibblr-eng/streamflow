'use client'

import { cn } from '@/lib/utils'
import { Slot } from '@radix-ui/react-slot'
import * as React from 'react'

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  asChild?: boolean
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, asChild = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'label'
    return (
      <Comp
        className={cn('inline-flex items-center gap-2 text-sm', className)}
        ref={ref}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
Label.displayName = 'Label'

export { Label }
export type { LabelProps }