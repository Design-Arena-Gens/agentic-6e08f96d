'use client'

import { useState } from 'react'
import { Property } from '../page'
import { Search, Bed, Bath, Square, MapPin } from 'lucide-react'

interface PropertyListProps {
  properties: Property[]
  selectedProperty: Property | null
  onPropertyClick: (property: Property) => void
  onSearch: (query: string) => void
}

export default function PropertyList({
  properties,
  selectedProperty,
  onPropertyClick,
  onSearch,
}: PropertyListProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredProperties = properties.filter((property) => {
    const query = searchQuery.toLowerCase()
    return (
      property.title.toLowerCase().includes(query) ||
      property.address.toLowerCase().includes(query) ||
      property.type.toLowerCase().includes(query)
    )
  })

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setSearchQuery(query)
    onSearch(query)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search Bar */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search properties..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Property List */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-gray-900">
              {filteredProperties.length} Properties Found
            </h2>
          </div>

          {filteredProperties.map((property) => (
            <div
              key={property.id}
              onClick={() => onPropertyClick(property)}
              className={`bg-white rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg ${
                selectedProperty?.id === property.id
                  ? 'border-blue-500 shadow-md'
                  : 'border-gray-200'
              }`}
            >
              {/* Property Image Placeholder */}
              <div className="h-40 bg-gradient-to-br from-blue-400 to-blue-600 rounded-t-lg flex items-center justify-center">
                <div className="text-white text-6xl font-bold opacity-20">
                  {property.type[0]}
                </div>
              </div>

              {/* Property Details */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {property.title}
                  </h3>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {property.type}
                  </span>
                </div>

                <p className="text-2xl font-bold text-green-600 mb-2">
                  ${property.price.toLocaleString()}
                </p>

                <div className="flex items-center space-x-4 mb-3 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Bed className="w-4 h-4" />
                    <span>{property.bedrooms} bed</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Bath className="w-4 h-4" />
                    <span>{property.bathrooms} bath</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Square className="w-4 h-4" />
                    <span>{property.sqft} sqft</span>
                  </div>
                </div>

                <div className="flex items-start space-x-2 text-sm text-gray-500">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{property.address}</span>
                </div>

                <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                  {property.description}
                </p>
              </div>
            </div>
          ))}

          {filteredProperties.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No properties found</p>
              <p className="text-sm text-gray-400">Try adjusting your search</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
