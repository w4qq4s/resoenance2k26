import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import jwt from 'jsonwebtoken'
import { db } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== 'ADMIN') {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const resolvedParams = await params
    const userId = resolvedParams.id

    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user || (user.role !== 'JUDGE' && user.role !== 'VOLUNTEER')) {
      return new NextResponse('User not found or invalid role', { status: 404 })
    }



    const token = jwt.sign(
      { userId },
      process.env.NEXTAUTH_SECRET as string,
      { expiresIn: '12h' }
    )

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soe-fest.in'
    const loginPath = user.role === 'VOLUNTEER' ? '/registrar/qr-login' : '/judge/qr-login'
    const loginUrl = `${baseUrl}${loginPath}?token=${token}`

    return NextResponse.json({ url: loginUrl })
  } catch (error) {
    console.error('[QR_GENERATE_ERROR]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
