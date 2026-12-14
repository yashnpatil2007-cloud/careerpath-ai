import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { CAREER_CATEGORIES, CAREERS_DATA } from '../data/careersData'
import CareerCard from '../components/CareerCard'
import CategoryIcon from '../components/CategoryIcon'

export default function ExploreCareersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'All'

  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All'
    setSelectedCategory(paramCat)
  }, [searchParams])

  const handleCategoryChange = (categoryName) => {
    setSelectedCategory(categoryName)
    if (categoryName === 'All') {
      searchParams.delete('category')
      setSearchParams(searchParams, { replace: true })
    } else {
      setSearchParams({ category: categoryName }, { replace: true })
    }
  }

  const filteredCareers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return CAREERS_DATA.filter((career) => {
      const matchesCategory =
        selectedCategory === 'All' || career.category === selectedCategory
      if (!matchesCategory) return false
      if (!query) return true

      return (
        career.title.toLowerCase().includes(query) ||
        career.shortDescription.toLowerCase().includes(query) ||
        career.category.toLowerCase().includes(query) ||
        career.requiredSkills.some((s) => s.toLowerCase().includes(query))
      )
    })
  }, [selectedCategory, searchQuery])

  return (
    <div className="py-10 lg:py-14">
      <div className="container-page">
        {/* Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Career Directory
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Explore Careers Across 9 Domains
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Browse realistic career profiles, required skills, and educational pathways across
            technology, healthcare, business, design, research, public services, finance, media,
            and education.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-subtle">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by career title, skill (e.g. Python, Design, Biology), or keyword..."
                aria-label="Search careers"
                className="input-field pl-10 pr-10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <span>
                Showing <strong className="text-navy-900">{filteredCareers.length}</strong> of{' '}
                {CAREERS_DATA.length} careers
              </span>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCategoryChange('All')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              All Categories
            </button>

            {CAREER_CATEGORIES.map((category) => {
              const active = selectedCategory === category.name
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategoryChange(category.name)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <CategoryIcon name={category.icon} className="h-3.5 w-3.5" />
                  <span>{category.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Career Grid or Empty State */}
        {filteredCareers.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCareers.map((career) => (
              <CareerCard key={career.id} career={career} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-navy-900">
              No matching careers found
            </p>
            <p className="mt-1.5 text-sm text-slate-600">
              Try adjusting your search keywords or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                handleCategoryChange('All')
              }}
              className="btn-secondary mt-5"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
