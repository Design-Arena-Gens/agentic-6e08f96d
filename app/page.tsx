'use client'

import { useState, useEffect, useRef } from 'react'
import MapComponent from './components/MapComponent'
import ChatInterface from './components/ChatInterface'
import PropertyList from './components/PropertyList'
import { MapPin, MessageSquare, Building2 } from 'lucide-react'

export interface Property {
  id: string
  title: string
  address: string
  price: number
  bedrooms: number
  bathrooms: number
  sqft: number
  type: string
  lat: number
  lng: number
  description: string
  image?: string
}

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [showChat, setShowChat] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        () => {
          // Default to New York if location access denied
          setUserLocation({ lat: 40.7128, lng: -74.0060 })
        }
      )
    } else {
      setUserLocation({ lat: 40.7128, lng: -74.0060 })
    }

    // Sample properties
    const sampleProperties: Property[] = [
      {
        id: '1',
        title: 'Modern Downtown Condo',
        address: '123 Main St, New York, NY 10001',
        price: 850000,
        bedrooms: 2,
        bathrooms: 2,
        sqft: 1200,
        type: 'Condo',
        lat: 40.7128,
        lng: -74.0060,
        description: 'Beautiful modern condo in the heart of downtown with stunning city views.',
      },
      {
        id: '2',
        title: 'Luxury Family Home',
        address: '456 Oak Avenue, Brooklyn, NY 11201',
        price: 1250000,
        bedrooms: 4,
        bathrooms: 3,
        sqft: 2500,
        type: 'House',
        lat: 40.6782,
        lng: -73.9442,
        description: 'Spacious family home with backyard and modern amenities.',
      },
      {
        id: '3',
        title: 'Cozy Studio Apartment',
        address: '789 Park Place, Manhattan, NY 10023',
        price: 450000,
        bedrooms: 1,
        bathrooms: 1,
        sqft: 650,
        type: 'Apartment',
        lat: 40.7749,
        lng: -73.9742,
        description: 'Perfect starter home in a prime location near Central Park.',
      },
      {
        id: '4',
        title: 'Waterfront Penthouse',
        address: '321 River Drive, Jersey City, NJ 07302',
        price: 2100000,
        bedrooms: 3,
        bathrooms: 3,
        sqft: 2200,
        type: 'Penthouse',
        lat: 40.7178,
        lng: -74.0431,
        description: 'Stunning waterfront penthouse with panoramic views of Manhattan.',
      },
      {
        id: '5',
        title: 'Suburban Dream Home',
        address: '555 Maple Street, Queens, NY 11354',
        price: 950000,
        bedrooms: 3,
        bathrooms: 2.5,
        sqft: 1900,
        type: 'House',
        lat: 40.7690,
        lng: -73.8298,
        description: 'Beautiful suburban home with large yard and garage.',
      },
    ]

    setProperties(sampleProperties)
  }, [])

  const handlePropertyClick = (property: Property) => {
    setSelectedProperty(property)
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Building2 className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Real Estate AI Agent</h1>
            </div>
            <button
              onClick={() => setShowChat(!showChat)}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <MessageSquare className="w-5 h-5" />
              <span>AI Assistant</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map Section */}
        <div className="flex-1 relative">
          <MapComponent
            properties={properties}
            selectedProperty={selectedProperty}
            onPropertyClick={handlePropertyClick}
            userLocation={userLocation}
          />
        </div>

        {/* Property List Sidebar */}
        <div className="w-96 bg-white shadow-lg overflow-hidden flex flex-col">
          <PropertyList
            properties={properties}
            selectedProperty={selectedProperty}
            onPropertyClick={handlePropertyClick}
            onSearch={handleSearch}
          />
        </div>
      </div>

      {/* Chat Interface Overlay */}
      {showChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-semibold">AI Real Estate Assistant</h2>
              </div>
              <button
                onClick={() => setShowChat(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ChatInterface
              properties={properties}
              selectedProperty={selectedProperty}
              onPropertySelect={handlePropertyClick}
            />
          </div>
        </div>
      )}
    </div>
  )
}
