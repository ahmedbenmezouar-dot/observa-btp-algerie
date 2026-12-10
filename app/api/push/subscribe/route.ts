import { NextRequest, NextResponse } from 'next/server';
import { sql, isNeonConfigured } from '../../../../lib/neon';

// Fallback mémoire si Neon n'est pas joignable en dev local
const memorySubscriptions = new Map<string, any>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscription, userId, userEmail, userRole, chantierId } = body;

    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return NextResponse.json(
        { error: 'Abonnement Web Push invalide (endpoint ou clés manquantes).' },
        { status: 400 }
      );
    }

    const userAgent = request.headers.get('user-agent') || 'unknown';

    if (isNeonConfigured()) {
      await sql`
        INSERT INTO push_subscriptions (
          user_id, user_email, user_role, chantier_id, endpoint, p256dh, auth, user_agent, updated_at
        ) VALUES (
          ${userId || null},
          ${userEmail || null},
          ${userRole || null},
          ${chantierId || null},
          ${subscription.endpoint},
          ${subscription.keys.p256dh},
          ${subscription.keys.auth},
          ${userAgent},
          NOW()
        )
        ON CONFLICT (endpoint) DO UPDATE SET
          user_id = EXCLUDED.user_id,
          user_email = EXCLUDED.user_email,
          user_role = EXCLUDED.user_role,
          chantier_id = EXCLUDED.chantier_id,
          p256dh = EXCLUDED.p256dh,
          auth = EXCLUDED.auth,
          user_agent = EXCLUDED.user_agent,
          updated_at = NOW();
      `;
    } else {
      memorySubscriptions.set(subscription.endpoint, {
        userId,
        userEmail,
        userRole,
        chantierId,
        subscription,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Notifications Push PWA activées et enregistrées dans Neon.',
    });
  } catch (err: any) {
    console.error('Push subscribe error:', err);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l’enregistrement Push.', details: err?.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { endpoint } = body;

    if (!endpoint) {
      return NextResponse.json({ error: 'Endpoint manquant.' }, { status: 400 });
    }

    if (isNeonConfigured()) {
      await sql`DELETE FROM push_subscriptions WHERE endpoint = ${endpoint};`;
    } else {
      memorySubscriptions.delete(endpoint);
    }

    return NextResponse.json({ success: true, message: 'Abonnement Push supprimé.' });
  } catch (err: any) {
    console.error('Push unsubscribe error:', err);
    return NextResponse.json(
      { error: 'Erreur lors de la désactivation Push.' },
      { status: 500 }
    );
  }
}
