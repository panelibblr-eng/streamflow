'use client'

import { cn } from '@/lib/utils'
import { Slot } from '@radix-ui/react-slot'
import * as React from 'react'

interface SelectItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
}

interface SelectTriggerProps extends React.ComponentPropsWithoutRef<'button'> {
  value?: string
}

interface SelectContentProps extends React.ComponentPropsWithoutRef<'div'> {
  className?: string
}

interface SelectProps extends React.ComponentPropsWithoutRef<'div'> {
  value: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
  defaultValue?: string
}

interface SelectValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  placeholder?: string
}

const SelectValue = React.forwardRef<HTMLSpanElement, SelectValueProps>(
  ({ className, placeholder, children, ...props }, ref) => (
    <span
      ref={ref}
      className={cn('block truncate', className)}
      {...props}
    >
      {children ?? placeholder}
    </span>
  )
)
SelectValue.displayName = 'SelectValue'

const SelectItem = React.forwardRef<HTMLButtonElement, SelectItemProps>(
  ({ className, value, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'flex items-center rounded-md px-2.5 py-1.5 text-sm outline-none transition-colors hover:bg-gray-800/50',
        'data-[state=selected]:bg-primary data-[state=selected]:text-primary-foreground',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
)
SelectItem.displayName = 'SelectItem'

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, value, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn('flex items-center justify-between rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm outline-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary', className)}
      {...props}
    >
      {children}
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  )
)
SelectTrigger.displayName = 'SelectTrigger'

const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'absolute right-0 z-50 w-48 rounded-md border border-gray-700 bg-gray-900 py-1 shadow-lg max-h-80 overflow-auto',
        'data-[state=open]:block data-[state=closed]:hidden',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
)
SelectContent.displayName = 'SelectContent'

const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  ({ value, onValueChange, defaultValue, children, className, ...props }, ref) => {
    const [isOpen, setIsOpen] = React.useState(false)
    const triggerRef = React.useRef<HTMLButtonElement>(null)

    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
          setIsOpen(false)
        }
      }

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside)
      }
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [isOpen])

    return (
      <div
        ref={ref}
        className={cn('w-full', className)}
        {...props}
      >
        <SelectTrigger
          ref={triggerRef}
          value={value}
          onClick={() => setIsOpen(!isOpen)}
        >
          {value ? (
            <SelectValue>{value}</SelectValue>
          ) : (
            <SelectValue placeholder="Select an option" />
          )}
        </SelectTrigger>
        {isOpen && <SelectContent>{children}</SelectContent>}
      </div>
    )
  }
)
Select.displayName = 'Select'

export { Select, SelectTrigger, SelectContent, SelectItem, SelectValue }
export type { SelectProps }