import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo',
})

export async function POST(request: NextRequest) {
  try {
    const { message, properties, selectedProperty } = await request.json()

    // If no API key, return a basic response
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'demo') {
      return handleBasicResponse(message, properties, selectedProperty)
    }

    const systemPrompt = `You are an AI Real Estate Assistant. You help users find properties, answer questions about real estate, and provide information about locations, prices, amenities, and more.

Available properties:
${properties.map((p: any) => `
- ${p.title}
  Address: ${p.address}
  Price: $${p.price.toLocaleString()}
  Type: ${p.type}
  Bedrooms: ${p.bedrooms}
  Bathrooms: ${p.bathrooms}
  Square Feet: ${p.sqft}
  Description: ${p.description}
  ID: ${p.id}
`).join('\n')}

When recommending a property, include its ID in your response in the format [PROPERTY_ID:id] so the system can highlight it on the map.

Be helpful, friendly, and provide accurate information. If asked about locations, consider the addresses provided. If asked about price ranges, compare the available properties.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ],
      temperature: 0.7,
      max_tokens: 500,
    })

    const responseMessage = completion.choices[0].message.content || 'I apologize, but I could not generate a response.'

    // Extract property ID if mentioned
    const propertyIdMatch = responseMessage.match(/\[PROPERTY_ID:(\d+)\]/)
    const propertyId = propertyIdMatch ? propertyIdMatch[1] : null

    // Remove the ID tag from the message
    const cleanMessage = responseMessage.replace(/\[PROPERTY_ID:\d+\]/g, '').trim()

    return NextResponse.json({
      message: cleanMessage,
      propertyId: propertyId,
    })
  } catch (error) {
    console.error('Chat API Error:', error)
    return NextResponse.json(
      { message: 'Sorry, I encountered an error. Please try again.' },
      { status: 500 }
    )
  }
}

function handleBasicResponse(message: string, properties: any[], selectedProperty: any) {
  const lowerMessage = message.toLowerCase()

  // Basic keyword matching
  if (lowerMessage.includes('cheap') || lowerMessage.includes('affordable') || lowerMessage.includes('budget')) {
    const cheapest = properties.reduce((min, p) => p.price < min.price ? p : min, properties[0])
    return NextResponse.json({
      message: `The most affordable option is ${cheapest.title} at $${cheapest.price.toLocaleString()}. It's a ${cheapest.bedrooms} bedroom, ${cheapest.bathrooms} bathroom ${cheapest.type} with ${cheapest.sqft} sqft located at ${cheapest.address}.`,
      propertyId: cheapest.id,
    })
  }

  if (lowerMessage.includes('expensive') || lowerMessage.includes('luxury') || lowerMessage.includes('premium')) {
    const mostExpensive = properties.reduce((max, p) => p.price > max.price ? p : max, properties[0])
    return NextResponse.json({
      message: `The most luxurious option is ${mostExpensive.title} priced at $${mostExpensive.price.toLocaleString()}. This ${mostExpensive.type} features ${mostExpensive.bedrooms} bedrooms, ${mostExpensive.bathrooms} bathrooms, and ${mostExpensive.sqft} sqft at ${mostExpensive.address}.`,
      propertyId: mostExpensive.id,
    })
  }

  if (lowerMessage.includes('bedroom') || lowerMessage.includes('bed')) {
    const bedroomMatch = lowerMessage.match(/(\d+)\s*bed/)
    if (bedroomMatch) {
      const bedrooms = parseInt(bedroomMatch[1])
      const matching = properties.filter(p => p.bedrooms === bedrooms)
      if (matching.length > 0) {
        const property = matching[0]
        return NextResponse.json({
          message: `I found ${matching.length} properties with ${bedrooms} bedrooms. Here's one: ${property.title} at $${property.price.toLocaleString()}, located at ${property.address}.`,
          propertyId: property.id,
        })
      }
    }
  }

  if (lowerMessage.includes('location') || lowerMessage.includes('where') || lowerMessage.includes('address')) {
    if (selectedProperty) {
      return NextResponse.json({
        message: `${selectedProperty.title} is located at ${selectedProperty.address}. It's a great location for a ${selectedProperty.type}!`,
        propertyId: selectedProperty.id,
      })
    }
  }

  // Default response
  return NextResponse.json({
    message: `I currently have ${properties.length} properties available ranging from $${Math.min(...properties.map(p => p.price)).toLocaleString()} to $${Math.max(...properties.map(p => p.price)).toLocaleString()}. You can ask me about specific features like number of bedrooms, price range, location, or property type. What interests you?`,
  })
}
