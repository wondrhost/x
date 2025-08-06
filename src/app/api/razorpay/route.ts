
import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
    const { amount, currency = 'INR', userId, planId } = await req.json();

    if (!userId || !planId) {
        return NextResponse.json({ error: 'User ID and Plan ID are required' }, { status: 400 });
    }

    try {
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
