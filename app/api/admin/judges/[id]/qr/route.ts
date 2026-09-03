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
    const judgeId = resolvedParams.id

    const judge = await db.user.findUnique({
      where: { id: judgeId, role: 'JUDGE' }
    })

    if (!judge) {
      return new NextResponse('Judge not found', { status: 404 })
    }

    const token = jwt.sign(
      { judgeId },
      process.env.NEXTAUTH_SECRET as string,
      { expiresIn: '7d' }
    )

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://soefest.com'
    const loginUrl = `${baseUrl}/judge/qr-login?token=${token}`

    return NextResponse.json({ url: loginUrl, token })
  } catch (error) {
    console.error('[QR_GENERATE_ERROR]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
