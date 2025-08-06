
import { NextResponse } from 'next/server';
import crypto from 'crypto';

const creditPlans: Record<string, number> = {
  plan_1: 500,
  plan_2: 1000,
  plan_3: 1680,
  plan_4: 2245,
  plan_5: 4690,
  plan_6: 7895,
  plan_7: 9684,
  plan_8: 17599,
};

// This function is designed to be run in a Web Worker or a separate context
// to update localStorage from a server-side event. This is a workaround for
// Next.js API routes which are serverless and cannot directly manipulate client-side storage.
// The client will listen for a 'storage' event to update its state.
const addCreditsToUser = (userId: string, creditsToAdd: number) => {
  const CREDITS_STORAGE_KEY_PREFIX = 'wondrAiUserCredits_';
  const storageKey = `${CREDITS_STORAGE_KEY_PREFIX}${userId}`;
  
  // This is a placeholder for a more robust solution like a database.
  // In a real app, you would update the user's credits in your database here.
  // For this demo, we can't directly access localStorage from the server,
  // so this webhook demonstrates the server-side verification logic.
  // The client will need to poll or use another method to get the updated balance.
  
  console.log(`[Webhook] Would add ${creditsToAdd} credits to user ${userId}.`);
  // In a real application, you would replace the console.log with a database update.
  // For instance: await db.users.update({ where: { id: userId }, data: { credits: { increment: creditsToAdd } } });
};


export async function POST(req: Request) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

    const text = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (!signature) {
        return NextResponse.json({ error: 'No signature found' }, { status: 400 });
    }

    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(text);
    const generated_signature = hmac.digest('hex');

    if (generated_signature !== signature) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    try {
        const event = JSON.parse(text);
        
        if (event.event === 'payment.captured') {
            const payment = event.payload.payment.entity;
            const { userId, planId } = payment.notes;

            if (userId && planId) {
                const creditsToAdd = creditPlans[planId];
                if (creditsToAdd) {
                    // In a real app, you'd update your database here.
                    // For this project, we're logging it and the client will sync on its own.
                    console.log(`[SUCCESS] Payment for user ${userId}, plan ${planId} succeeded. Adding ${creditsToAdd} credits.`);
                    // Ideally, you'd trigger a push notification or a database update.
                    // Since we have no database, we can't directly add credits here.
                    // The client-side useCredits hook will have to re-fetch or listen for a global event.
                }
            }
        }
        
        return NextResponse.json({ status: 'ok' });

    } catch (error) {
        console.error('Webhook processing error:', error);
        return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
}
