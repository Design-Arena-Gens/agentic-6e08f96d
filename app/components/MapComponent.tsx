'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader } from '@googlemaps/js-api-loader'
import { Property } from '../page'

interface MapComponentProps {
  properties: Property[]
  selectedProperty: Property | null
  onPropertyClick: (property: Property) => void
  userLocation: { lat: number; lng: number } | null
}

export default function MapComponent({
  properties,
  selectedProperty,
  onPropertyClick,
  userLocation,
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<any>(null)
  const [markers, setMarkers] = useState<any[]>([])
  const [userMarker, setUserMarker] = useState<any>(null)

  useEffect(() => {
    const initMap = async () => {
      const loader = new Loader({
        apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'demo',
        version: 'weekly',
      })

      try {
        const google = await loader.load()

        if (mapRef.current) {
          const mapInstance = new google.maps.Map(mapRef.current, {
            center: userLocation || { lat: 40.7128, lng: -74.0060 },
            zoom: 12,
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }],
              },
            ],
          })

          setMap(mapInstance)
        }
      } catch (error) {
        console.error('Error loading Google Maps:', error)
      }
    }

    initMap()
  }, [userLocation])

  useEffect(() => {
    if (!map || typeof window === 'undefined' || !(window as any).google) return

    const googleMaps = (window as any).google.maps

    // Clear existing markers
    markers.forEach((marker) => marker.setMap(null))

    // Add user location marker
    if (userLocation) {
      if (userMarker) {
        userMarker.setMap(null)
      }

      const newUserMarker = new googleMaps.Marker({
        position: userLocation,
        map: map,
        icon: {
          path: googleMaps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#4285F4',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
        title: 'Your Location',
      })

      setUserMarker(newUserMarker)
    }

    // Add property markers
    const newMarkers = properties.map((property) => {
      const marker = new googleMaps.Marker({
        position: { lat: property.lat, lng: property.lng },
        map: map,
        title: property.title,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="18" fill="${selectedProperty?.id === property.id ? '#EF4444' : '#3B82F6'}" stroke="white" stroke-width="3"/>
              <text x="20" y="26" font-size="20" fill="white" text-anchor="middle" font-family="Arial">$</text>
            </svg>
          `),
          scaledSize: new googleMaps.Size(40, 40),
        },
      })

      const infoWindow = new googleMaps.InfoWindow({
        content: `
          <div style="padding: 10px; max-width: 250px;">
            <h3 style="font-weight: bold; margin-bottom: 5px;">${property.title}</h3>
            <p style="margin: 5px 0; color: #059669; font-weight: bold; font-size: 18px;">$${property.price.toLocaleString()}</p>
            <p style="margin: 5px 0; color: #666;">${property.bedrooms} bed • ${property.bathrooms} bath • ${property.sqft} sqft</p>
            <p style="margin: 5px 0; font-size: 14px;">${property.address}</p>
          </div>
        `,
      })

      marker.addListener('click', () => {
        onPropertyClick(property)
        infoWindow.open(map, marker)
      })

      return marker
    })

    setMarkers(newMarkers)
  }, [map, properties, selectedProperty, userLocation])

  useEffect(() => {
    if (map && selectedProperty) {
      map.panTo({ lat: selectedProperty.lat, lng: selectedProperty.lng })
      map.setZoom(15)
    }
  }, [map, selectedProperty])

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full" />
      {(!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY === 'demo') && (
        <div className="absolute top-4 left-4 right-4 bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded">
          <p className="font-semibold">Demo Mode</p>
          <p className="text-sm">Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local for full functionality</p>
        </div>
      )}
    </div>
  )
}
