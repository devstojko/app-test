import { useState } from 'react'
import { Select } from './components/ui'

const FRUIT_OPTIONS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'durian', label: 'Durian', disabled: true },
  { value: 'elderberry', label: 'Elderberry' },
]

const COUNTRY_OPTIONS = [
  { value: 'us', label: 'United States' },
  { value: 'gb', label: 'United Kingdom' },
  { value: 'de', label: 'Germany' },
  { value: 'fr', label: 'France' },
  { value: 'jp', label: 'Japan' },
]

export default function App() {
  const [fruit, setFruit] = useState('')
  const [country, setCountry] = useState('us')

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center pt-20 px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">UI Library</h1>
          <p className="text-sm text-gray-500 mt-1">Custom Select component</p>
        </div>

        <Select
          label="Favourite fruit"
          options={FRUIT_OPTIONS}
          value={fruit}
          onChange={setFruit}
          placeholder="Pick a fruit…"
        />

        <Select
          label="Country"
          options={COUNTRY_OPTIONS}
          value={country}
          onChange={setCountry}
        />

        <Select
          label="Disabled select"
          options={FRUIT_OPTIONS}
          disabled
          placeholder="Can't touch this"
        />

        <Select
          label="With error"
          options={FRUIT_OPTIONS}
          error="This field is required"
          placeholder="Pick something"
        />

        {fruit && (
          <p className="text-sm text-gray-600">
            Selected fruit: <span className="font-medium text-indigo-600">{fruit}</span>
          </p>
        )}
      </div>
    </div>
  )
}
