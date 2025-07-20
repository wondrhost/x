
'use client';

import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { GradientCard } from './gradient-card';
import { ShoppingBag, BrainCircuit, Heart, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

const menuItems = [
  {
    id: 'shop',
    title: 'Shop',
    description: 'Explore our merchandise',
    icon: ShoppingBag,
    color: 'text-green-500',
    href: '/#shop'
  },
  {
    id: 'prompts',
    title: 'AI Prompts',
    description: 'Get inspiration for your next creation',
    icon: BrainCircuit,
    color: 'text-blue-500',
    href: '/#prompts'
  },
  {
    id: 'donate',
    title: 'Donate',
    description: 'Support our work',
    icon: Heart,
    color: 'text-pink-500',
    href: 'https://razorpay.me/@wondrkart',
    isExternal: true
  },
];

export default function MorePage() {
  const router = useRouter();

  const handleClick = (item: typeof menuItems[0]) => {
     if (item.isExternal) {
        window.open(item.href, '_blank');
     } else {
        router.push(item.href);
     }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-headline font-bold text-center">More Options</h2>
      <div className="space-y-4">
        {menuItems.map((item) => (
          <GradientCard key={item.id}>
            <Card 
              className="bg-card/80 backdrop-blur-sm hover:bg-muted/50 cursor-pointer"
              onClick={() => handleClick(item)}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-2 bg-muted rounded-lg ${item.color}`}>
                     <item.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-headline">{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </GradientCard>
        ))}
      </div>
    </div>
  );
}
