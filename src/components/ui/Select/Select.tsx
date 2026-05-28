import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { SelectProps } from './Select.types'

export function Select({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
  label,
  error,
  className = '',
  id: externalId,
}: SelectProps) {
  const generatedId = useId()
  const id = externalId ?? generatedId

  const isControlled = controlledValue !== undefined
  const [internalValue, setInternalValue] = useState<string>(defaultValue ?? '')
  const value = isControlled ? controlledValue : internalValue

  const [isOpen, setIsOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState<number>(-1)

  const containerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const selectedOption = options.find((o) => o.value === value)

  function open() {
    if (disabled) return
    setIsOpen(true)
    const currentIndex = options.findIndex((o) => o.value === value)
    setFocusedIndex(currentIndex >= 0 ? currentIndex : 0)
  }

  function close() {
    setIsOpen(false)
    setFocusedIndex(-1)
    triggerRef.current?.focus()
  }

  function selectOption(optionValue: string) {
    if (!isControlled) setInternalValue(optionValue)
    onChange?.(optionValue)
    close()
  }

  // Scroll focused item into view
  useEffect(() => {
    if (isOpen && focusedIndex >= 0 && listRef.current) {
      const item = listRef.current.children[focusedIndex] as HTMLElement
      item?.scrollIntoView({ block: 'nearest' })
    }
  }, [focusedIndex, isOpen])

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return
    function handlePointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  function handleTriggerKeyDown(e: KeyboardEvent) {
    switch (e.key) {
      case 'Enter':
      case ' ':
      case 'ArrowDown':
        e.preventDefault()
        open()
        break
      case 'ArrowUp':
        e.preventDefault()
        open()
        break
    }
  }

  function handleListKeyDown(e: KeyboardEvent) {
    const enabledIndices = options.reduce<number[]>((acc, o, i) => {
      if (!o.disabled) acc.push(i)
      return acc
    }, [])

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault()
        const next = enabledIndices.find((i) => i > focusedIndex)
        if (next !== undefined) setFocusedIndex(next)
        break
      }
      case 'ArrowUp': {
        e.preventDefault()
        const prev = [...enabledIndices].reverse().find((i) => i < focusedIndex)
        if (prev !== undefined) setFocusedIndex(prev)
        break
      }
      case 'Home':
        e.preventDefault()
        setFocusedIndex(enabledIndices[0] ?? 0)
        break
      case 'End':
        e.preventDefault()
        setFocusedIndex(enabledIndices[enabledIndices.length - 1] ?? 0)
        break
      case 'Enter':
      case ' ': {
        e.preventDefault()
        const opt = options[focusedIndex]
        if (opt && !opt.disabled) selectOption(opt.value)
        break
      }
      case 'Escape':
        e.preventDefault()
        close()
        break
      case 'Tab':
        close()
        break
    }
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-gray-700 select-none"
        >
          {label}
        </label>
      )}

      <div ref={containerRef} className="relative">
        {/* Trigger */}
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={`${id}-listbox`}
          aria-activedescendant={isOpen && focusedIndex >= 0 ? `${id}-option-${focusedIndex}` : undefined}
          aria-invalid={!!error}
          disabled={disabled}
          onClick={() => (isOpen ? close() : open())}
          onKeyDown={handleTriggerKeyDown}
          className={[
            'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-sm text-left',
            'bg-white transition-colors duration-150 outline-none',
            'focus-visible:ring-2 focus-visible:ring-offset-1',
            disabled
              ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
              : error
              ? 'border-red-400 focus-visible:ring-red-400 text-gray-900'
              : isOpen
              ? 'border-indigo-500 ring-2 ring-indigo-500 ring-offset-1 text-gray-900'
              : 'border-gray-300 hover:border-gray-400 focus-visible:ring-indigo-500 text-gray-900',
          ].join(' ')}
        >
          <span className={selectedOption ? 'text-gray-900' : 'text-gray-400'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronIcon
            className={`shrink-0 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Dropdown */}
        {isOpen && (
          <ul
            ref={listRef}
            id={`${id}-listbox`}
            role="listbox"
            aria-label={label}
            tabIndex={-1}
            onKeyDown={handleListKeyDown}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
            className={[
              'absolute z-50 w-full mt-1 py-1 rounded-lg border border-gray-200',
              'bg-white shadow-lg max-h-60 overflow-y-auto outline-none',
            ].join(' ')}
          >
            {options.length === 0 && (
              <li className="px-3 py-2 text-sm text-gray-400 text-center">
                No options
              </li>
            )}
            {options.map((option, index) => {
              const isFocused = index === focusedIndex
              const isSelected = option.value === value

              return (
                <li
                  key={option.value}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled}
                  onPointerMove={() => !option.disabled && setFocusedIndex(index)}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    if (!option.disabled) selectOption(option.value)
                  }}
                  className={[
                    'flex items-center justify-between px-3 py-2 text-sm cursor-pointer select-none',
                    option.disabled
                      ? 'text-gray-300 cursor-not-allowed'
                      : isFocused
                      ? 'bg-indigo-50 text-indigo-700'
                      : isSelected
                      ? 'text-indigo-600'
                      : 'text-gray-900 hover:bg-gray-50',
                  ].join(' ')}
                >
                  {option.label}
                  {isSelected && (
                    <CheckIcon className="text-indigo-500 shrink-0" />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function ChevronIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function CheckIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}
