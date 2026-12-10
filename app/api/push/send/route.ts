import { NextRequest, NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { sql, isNeonConfigured } from '../../../../lib/neon';

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || '';
const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:contact@observa-btp.dz';

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
}

export async function POST(request: NextRequest) {
  try {
    if (!vapidPublicKey || !vapidPrivateKey) {
      return NextResponse.json(
        { error: 'Clés VAPID non configurées sur le serveur.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const {
      title = 'OBSERVA BTP Algérie',
      message = 'Nouvelle alerte sur votre chantier.',
      url = '/observations',
      severity = 'STANDARD',
      tag = `observa-${Date.now()}`,
      targetEndpoint,
      chantierId,
    } = body;

    let targets: Array<{ endpoint: string; p256dh: string; auth: string }> = [];

    if (targetEndpoint?.endpoint && targetEndpoint?.keys?.p256dh && targetEndpoint?.keys?.auth) {
      targets = [
        {
          endpoint: targetEndpoint.endpoint,
          p256dh: targetEndpoint.keys.p256dh,
          auth: targetEndpoint.keys.auth,
        },
      ];
    } else if (isNeonConfigured()) {
      const rows = chantierId
        ? await sql`
            SELECT endpoint, p256dh, auth FROM push_subscriptions
            WHERE chantier_id = ${chantierId} OR chantier_id IS NULL;
          `
        : await sql`SELECT endpoint, p256dh, auth FROM push_subscriptions;`;

      targets = (rows || []).map((r: any) => ({
        endpoint: r.endpoint,
        p256dh: r.p256dh,
        auth: r.auth,
      }));
    }

    if (targets.length === 0) {
      return NextResponse.json({
        success: true,
        sent: 0,
        message: 'Aucun appareil abonné aux notifications pour le moment.',
      });
    }

    const payload = JSON.stringify({
      title,
      body: message,
      url,
      severity,
      tag,
    });

    let sent = 0;
    let failed = 0;

    await Promise.all(
      targets.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payload
          );
          sent += 1;
        } catch (err: any) {
          failed += 1;
          // Nettoyer automatiquement les abonnements expirés (HTTP 404 / 410)
          if ((err?.statusCode === 410 || err?.statusCode === 404) && isNeonConfigured()) {
            await sql`DELETE FROM push_subscriptions WHERE endpoint = ${sub.endpoint};`.catch(() => {});
          }
        }
      })
    );

    return NextResponse.json({
      success: true,
      sent,
      failed,
    });
  } catch (err: any) {
    console.error('Push send error:', err);
    return NextResponse.json(
      { error: 'Erreur lors de l’envoi des notifications Push.', details: err?.message },
      { status: 500 }
    );
  }
}
