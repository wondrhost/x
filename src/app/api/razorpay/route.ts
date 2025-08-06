
import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import crypto from 'crypto';

export async function POST(req: Request) {
    const { amount, currency = 'INR', userId, planId } = await req.json();

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
        console.error('Razorpay key ID or secret is not defined in environment variables.');
        return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
    }

    if (!userId || !planId) {
        return NextResponse.json({ error: 'User ID and Plan ID are required' }, { status: 400 });
    }

    try {
        const razorpay = new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
        });

        const options = {
            amount: amount, // amount in the smallest currency unit (e.g., paise for INR)
            currency,
            receipt: `receipt_user_${userId}_${planId}_${Date.now()}`,
            notes: {
                userId,
                planId,
            }
        };
        const order = await razorpay.orders.create(options);
        return NextResponse.json(order);
    } catch (error) {
        console.error('Razorpay order creation error:', error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
