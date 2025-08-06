
'use client';

import { useState } from 'react';
import { ArrowLeft, Diamond, Sparkles, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GradientCard } from './gradient-card';
import { useToast } from '@/hooks/use-toast';
import type { CreditPlan } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useCredits } from '@/hooks/use-credits';
import { cn } from '@/lib/utils';
import Script from 'next/script';

const creditPlans: CreditPlan[] = [
  { id: 'plan_1', credits: 500, price: 199 },
  { id: 'plan_2', credits: 1000, price: 499, popular: true },
  { id: 'plan_3', credits: 1680, price: 985 },
  { id: 'plan_4', credits: 2245, price: 1469 },
  { id: 'plan_5', credits: 4690, price: 1999 },
  { id: 'plan_6', credits: 7895, price: 3999 },
  { id: 'plan_7', credits: 9684, price: 5999 },
  { id: 'plan_8', credits: 17599, price: 9999 },
];

interface BuyCreditsPageProps {
  onBack: () => void;
}

export default function BuyCreditsPage({ onBack }: BuyCreditsPageProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { addCredits } = useCredits();
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const handlePurchase = async (plan: CreditPlan) => {
    if (!razorpayLoaded) {
      toast({ variant: 'destructive', title: 'Error', description: 'Payment gateway is not ready. Please try again in a moment.' });
      return;
    }
    
    setLoadingPlanId(plan.id);

    try {
      // 1. Create Order on server
      const orderResponse = await fetch('/api/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: plan.price * 100, // Amount in paise
          receipt: `receipt_user_${user?.uid}_${plan.id}_${Date.now()}`
        }),
      });

      if (!orderResponse.ok) throw new Error('Failed to create order.');

      const order = await orderResponse.json();

      // 2. Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Wondr AI',
        description: `Purchase ${plan.credits} Credits`,
        order_id: order.id,
        handler: async function (response: any) {
            // 3. Verify Payment on server
            const verifyResponse = await fetch('/api/razorpay', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                }),
            });
            
            const verifyResult = await verifyResponse.json();

            if (verifyResult.verified) {
                // 4. Add credits to user
                addCredits(plan.credits);
                toast({
                    title: 'Purchase Successful!',
                    description: `${plan.credits} credits have been added to your account.`,
                });
            } else {
                toast({ variant: 'destructive', title: 'Payment Failed', description: 'Payment verification failed. Please contact support.' });
            }
            setLoadingPlanId(null);
        },
        prefill: {
            name: user?.displayName || '',
            email: user?.email || '',
        },
        modal: {
            ondismiss: function() {
                setLoadingPlanId(null);
            }
        },
        theme: {
            color: '#A855F7'
        }
      };
      // @ts-ignore
      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        toast({
            variant: 'destructive',
            title: 'Payment Failed',
            description: response.error.description || 'An unknown error occurred.',
        });
        setLoadingPlanId(null);
      });

      rzp.open();

    } catch (error) {
      console.error('Purchase error:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Something went wrong. Please try again.' });
      setLoadingPlanId(null);
    }
  };
  
  return (
    <div className="h-full flex flex-col">
       <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setRazorpayLoaded(true)}
      />
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-headline font-bold ml-4">Buy Credits</h1>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader className="text-center items-center">
               <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                    <div className="bg-primary/20 p-3 rounded-full w-fit">
                        <Diamond className="h-8 w-8 text-primary" />
                    </div>
                </div>
              <CardTitle className="font-headline text-3xl mt-4">Credit Plans</CardTitle>
              <CardDescription>
                Power up your creations. The more you buy, the more you save!
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {creditPlans.map((plan) => (
                <Card key={plan.id} className={cn("flex flex-col", plan.popular && "border-primary shadow-lg shadow-primary/20 relative")}>
                   {plan.popular && (
                      <div className="absolute -top-3 right-3 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        POPULAR
                      </div>
                   )}
                  <CardHeader className="items-center text-center">
                    <CardTitle className="text-2xl font-bold font-headline">{plan.credits.toLocaleString()}</CardTitle>
                    <CardDescription>Credits</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col items-center justify-center">
                     <p className="text-3xl font-bold">₹{plan.price}</p>
                  </CardContent>
                  <div className="p-4">
                    <Button 
                        className="w-full" 
                        onClick={() => handlePurchase(plan)}
                        disabled={loadingPlanId === plan.id || !razorpayLoaded}
                        variant={plan.popular ? "default" : "outline"}
                    >
                      {loadingPlanId === plan.id ? 'Processing...' : 'Buy Now'}
                    </Button>
                  </div>
                </Card>
              ))}
            </CardContent>
          </Card>
        </GradientCard>
      </main>
    </div>
  );
}
