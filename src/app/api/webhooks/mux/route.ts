import { NextRequest, NextResponse } from 'next/server'
import { verifyMuxWebhook, handleMuxWebhook } from '@/lib/video'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('mux-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 401 })
    }

    const webhookSecret = process.env.MUX_WEBHOOK_SECRET
    if (!webhookSecret) {
      console.error('MUX_WEBHOOK_SECRET not configured')
      return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 })
    }

    const isValid = verifyMuxWebhook(body, signature, webhookSecret)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const event = JSON.parse(body)
    console.log('Mux webhook received:', event.type)

    await handleMuxWebhook(event)

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Mux webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}