
'use client';

import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, MessageSquare, Send } from 'lucide-react';
import { Button } from './ui/button';
import { GradientCard } from './gradient-card';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

interface ContactUsPageProps {
  onBack: () => void;
}

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long.'),
  contactNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number.'),
  message: z.string().min(10, 'Message must be at least 10 characters long.'),
});

type FormData = z.infer<typeof formSchema>;

export default function ContactUsPage({ onBack }: ContactUsPageProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      contactNumber: '',
      message: '',
    },
  });

  const onSubmit: SubmitHandler<FormData> = (data) => {
    const phoneNumber = '917209133179';
    const preFilledMessage = `Hello Wondr AI Team,\n\n*Name:* ${data.name}\n*Contact Number:* ${data.contactNumber}\n\n*Message:*\n${data.message}`;
    const encodedMessage = encodeURIComponent(preFilledMessage);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-headline font-bold ml-4">Contact Us</h1>
      </header>
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <MessageSquare className="text-primary" />
                Send a Message
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter your full name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="contactNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Number</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., +14155552671" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Message</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Tell us what you think..." {...field} rows={5} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    <Send className="mr-2 h-4 w-4" />
                    Send on WhatsApp
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </GradientCard>
      </div>
    </div>
  );
}
