
'use client';

import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, MessageSquare, Send, Check, ChevronsUpDown, LoaderCircle } from 'lucide-react';
import { Button } from './ui/button';
import { GradientCard } from './gradient-card';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import OtpInput from 'react-otp-input';


interface ContactUsPageProps {
  onBack: () => void;
}

const countries = [
    { name: "India", code: "+91", iso: "IN" },
    { name: "United States", code: "+1", iso: "US" },
    { name: "United Kingdom", code: "+44", iso: "GB" },
    { name: "Afghanistan", code: "+93", iso: "AF" },
    { name: "Albania", code: "+355", iso: "AL" },
    { name: "Algeria", code: "+213", iso: "DZ" },
    { name: "American Samoa", code: "+1-684", iso: "AS" },
    { name: "Andorra", code: "+376", iso: "AD" },
    { name: "Angola", code: "+244", iso: "AO" },
    { name: "Anguilla", code: "+1-264", iso: "AI" },
    { name: "Antarctica", code: "+672", iso: "AQ" },
    { name: "Antigua and Barbuda", code: "+1-268", iso: "AG" },
    { name: "Argentina", code: "+54", iso: "AR" },
    { name: "Armenia", code: "+374", iso: "AM" },
    { name: "Aruba", code: "+297", iso: "AW" },
    { name: "Australia", code: "+61", iso: "AU" },
    { name: "Austria", code: "+43", iso: "AT" },
    { name: "Azerbaijan", code: "+994", iso: "AZ" },
    { name: "Bahamas", code: "+1-242", iso: "BS" },
    { name: "Bahrain", code: "+973", iso: "BH" },
    { name: "Bangladesh", code: "+880", iso: "BD" },
    { name: "Barbados", code: "+1-246", iso: "BB" },
    { name: "Belarus", code: "+375", iso: "BY" },
    { name: "Belgium", code: "+32", iso: "BE" },
    { name: "Belize", code: "+501", iso: "BZ" },
    { name: "Benin", code: "+229", iso: "BJ" },
    { name: "Bermuda", code: "+1-441", iso: "BM" },
    { name: "Bhutan", code: "+975", iso: "BT" },
    { name: "Bolivia", code: "+591", iso: "BO" },
    { name: "Bosnia and Herzegovina", code: "+387", iso: "BA" },
    { name: "Botswana", code: "+267", iso: "BW" },
    { name: "Brazil", code: "+55", iso: "BR" },
    { name: "British Indian Ocean Territory", code: "+246", iso: "IO" },
    { name: "British Virgin Islands", code: "+1-284", iso: "VG" },
    { name: "Brunei", code: "+673", iso: "BN" },
    { name: "Bulgaria", code: "+359", iso: "BG" },
    { name: "Burkina Faso", code: "+226", iso: "BF" },
    { name: "Burundi", code: "+257", iso: "BI" },
    { name: "Cambodia", code: "+855", iso: "KH" },
    { name: "Cameroon", code: "+237", iso: "CM" },
    { name: "Canada", code: "+1", iso: "CA" },
    { name: "Cape Verde", code: "+238", iso: "CV" },
    { name: "Cayman Islands", code: "+1-345", iso: "KY" },
    { name: "Central African Republic", code: "+236", iso: "CF" },
    { name: "Chad", code: "+235", iso: "TD" },
    { name: "Chile", code: "+56", iso: "CL" },
    { name: "China", code: "+86", iso: "CN" },
    { name: "Christmas Island", code: "+61", iso: "CX" },
    { name: "Cocos Islands", code: "+61", iso: "CC" },
    { name: "Colombia", code: "+57", iso: "CO" },
    { name: "Comoros", code: "+269", iso: "KM" },
    { name: "Cook Islands", code: "+682", iso: "CK" },
    { name: "Costa Rica", code: "+506", iso: "CR" },
    { name: "Croatia", code: "+385", iso: "HR" },
    { name: "Cuba", code: "+53", iso: "CU" },
    { name: "Curacao", code: "+599", iso: "CW" },
    { name: "Cyprus", code: "+357", iso: "CY" },
    { name: "Czech Republic", code: "+420", iso: "CZ" },
    { name: "Democratic Republic of the Congo", code: "+243", iso: "CD" },
    { name: "Denmark", code: "+45", iso: "DK" },
    { name: "Djibouti", code: "+253", iso: "DJ" },
    { name: "Dominica", code: "+1-767", iso: "DM" },
    { name: "Dominican Republic", code: "+1-809, +1-829, +1-849", iso: "DO" },
    { name: "East Timor", code: "+670", iso: "TL" },
    { name: "Ecuador", code: "+593", iso: "EC" },
    { name: "Egypt", code: "+20", iso: "EG" },
    { name: "El Salvador", code: "+503", iso: "SV" },
    { name: "Equatorial Guinea", code: "+240", iso: "GQ" },
    { name: "Eritrea", code: "+291", iso: "ER" },
    { name: "Estonia", code: "+372", iso: "EE" },
    { name: "Ethiopia", code: "+251", iso: "ET" },
    { name: "Falkland Islands", code: "+500", iso: "FK" },
    { name: "Faroe Islands", code: "+298", iso: "FO" },
    { name: "Fiji", code: "+679", iso: "FJ" },
    { name: "Finland", code: "+358", iso: "FI" },
    { name: "France", code: "+33", iso: "FR" },
    { name: "French Polynesia", code: "+689", iso: "PF" },
    { name: "Gabon", code: "+241", iso: "GA" },
    { name: "Gambia", code: "+220", iso: "GM" },
    { name: "Georgia", code: "+995", iso: "GE" },
    { name: "Germany", code: "+49", iso: "DE" },
    { name: "Ghana", code: "+233", iso: "GH" },
    { name: "Gibraltar", code: "+350", iso: "GI" },
    { name: "Greece", code: "+30", iso: "GR" },
    { name: "Greenland", code: "+299", iso: "GL" },
    { name: "Grenada", code: "+1-473", iso: "GD" },
    { name: "Guam", code: "+1-671", iso: "GU" },
    { name: "Guatemala", code: "+502", iso: "GT" },
    { name: "Guernsey", code: "+44-1481", iso: "GG" },
    { name: "Guinea", code: "+224", iso: "GN" },
    { name: "Guinea-Bissau", code: "+245", iso: "GW" },
    { name: "Guyana", code: "+592", iso: "GY" },
    { name: "Haiti", code: "+509", iso: "HT" },
    { name: "Honduras", code: "+504", iso: "HN" },
    { name: "Hong Kong", code: "+852", iso: "HK" },
    { name: "Hungary", code: "+36", iso: "HU" },
    { name: "Iceland", code: "+354", iso: "IS" },
    { name: "Indonesia", code: "+62", iso: "ID" },
    { name: "Iran", code: "+98", iso: "IR" },
    { name: "Iraq", code: "+964", iso: "IQ" },
    { name: "Ireland", code: "+353", iso: "IE" },
    { name: "Isle of Man", code: "+44-1624", iso: "IM" },
    { name: "Israel", code: "+972", iso: "IL" },
    { name: "Italy", code: "+39", iso: "IT" },
    { name: "Ivory Coast", code: "+225", iso: "CI" },
    { name: "Jamaica", code: "+1-876", iso: "JM" },
    { name: "Japan", code: "+81", iso: "JP" },
    { name: "Jersey", code: "+44-1534", iso: "JE" },
    { name: "Jordan", code: "+962", iso: "JO" },
    { name: "Kazakhstan", code: "+7", iso: "KZ" },
    { name: "Kenya", code: "+254", iso: "KE" },
    { name: "Kiribati", code: "+686", iso: "KI" },
    { name: "Kosovo", code: "+383", iso: "XK" },
    { name: "Kuwait", code: "+965", iso: "KW" },
    { name: "Kyrgyzstan", code: "+996", iso: "KG" },
    { name: "Laos", code: "+856", iso: "LA" },
    { name: "Latvia", code: "+371", iso: "LV" },
    { name: "Lebanon", code: "+961", iso: "LB" },
    { name: "Lesotho", code: "+266", iso: "LS" },
    { name: "Liberia", code: "+231", iso: "LR" },
    { name: "Libya", code: "+218", iso: "LY" },
    { name: "Liechtenstein", code: "+423", iso: "LI" },
    { name: "Lithuania", code: "+370", iso: "LT" },
    { name: "Luxembourg", code: "+352", iso: "LU" },
    { name: "Macau", code: "+853", iso: "MO" },
    { name: "Macedonia", code: "+389", iso: "MK" },
    { name: "Madagascar", code: "+261", iso: "MG" },
    { name: "Malawi", code: "+265", iso: "MW" },
    { name: "Malaysia", code: "+60", iso: "MY" },
    { name: "Maldives", code: "+960", iso: "MV" },
    { name: "Mali", code: "+223", iso: "ML" },
    { name: "Malta", code: "+356", iso: "MT" },
    { name: "Marshall Islands", code: "+692", iso: "MH" },
    { name: "Mauritania", code: "+222", iso: "MR" },
    { name: "Mauritius", code: "+230", iso: "MU" },
    { name: "Mayotte", code: "+262", iso: "YT" },
    { name: "Mexico", code: "+52", iso: "MX" },
    { name: "Micronesia", code: "+691", iso: "FM" },
    { name: "Moldova", code: "+373", iso: "MD" },
    { name: "Monaco", code: "+377", iso: "MC" },
    { name: "Mongolia", code: "+976", iso: "MN" },
    { name: "Montenegro", code: "+382", iso: "ME" },
    { name: "Montserrat", code: "+1-664", iso: "MS" },
    { name: "Morocco", code: "+212", iso: "MA" },
    { name: "Mozambique", code: "+258", iso: "MZ" },
    { name: "Myanmar", code: "+95", iso: "MM" },
    { name: "Namibia", code: "+264", iso: "NA" },
    { name: "Nauru", code: "+674", iso: "NR" },
    { name: "Nepal", code: "+977", iso: "NP" },
    { name: "Netherlands", code: "+31", iso: "NL" },
    { name: "New Caledonia", code: "+687", iso: "NC" },
    { name: "New Zealand", code: "+64", iso: "NZ" },
    { name: "Nicaragua", code: "+505", iso: "NI" },
    { name: "Niger", code: "+227", iso: "NE" },
    { name: "Nigeria", code: "+234", iso: "NG" },
    { name: "Niue", code: "+683", iso: "NU" },
    { name: "North Korea", code: "+850", iso: "KP" },
    { name: "Northern Mariana Islands", code: "+1-670", iso: "MP" },
    { name: "Norway", code: "+47", iso: "NO" },
    { name: "Oman", code: "+968", iso: "OM" },
    { name: "Pakistan", code: "+92", iso: "PK" },
    { name: "Palau", code: "+680", iso: "PW" },
    { name: "Palestine", code: "+970", iso: "PS" },
    { name: "Panama", code: "+507", iso: "PA" },
    { name: "Papua New Guinea", code: "+675", iso: "PG" },
    { name: "Paraguay", code: "+595", iso: "PY" },
    { name: "Peru", code: "+51", iso: "PE" },
    { name: "Philippines", code: "+63", iso: "PH" },
    { name: "Pitcairn", code: "+64", iso: "PN" },
    { name: "Poland", code: "+48", iso: "PL" },
    { name: "Portugal", code: "+351", iso: "PT" },
    { name: "Puerto Rico", code: "+1-787, +1-939", iso: "PR" },
    { name: "Qatar", code: "+974", iso: "QA" },
    { name: "Republic of the Congo", code: "+242", iso: "CG" },
    { name: "Romania", code: "+40", iso: "RO" },
    { name: "Russia", code: "+7", iso: "RU" },
    { name: "Rwanda", code: "+250", iso: "RW" },
    { name: "Saint Barthelemy", code: "+590", iso: "BL" },
    { name: "Saint Helena", code: "+290", iso: "SH" },
    { name: "Saint Kitts and Nevis", code: "+1-869", iso: "KN" },
    { name: "Saint Lucia", code: "+1-758", iso: "LC" },
    { name: "Saint Martin", code: "+590", iso: "MF" },
    { name: "Saint Pierre and Miquelon", code: "+508", iso: "PM" },
    { name: "Saint Vincent and the Grenadines", code: "+1-784", iso: "VC" },
    { name: "Samoa", code: "+685", iso: "WS" },
    { name: "San Marino", code: "+378", iso: "SM" },
    { name: "Sao Tome and Principe", code: "+239", iso: "ST" },
    { name: "Saudi Arabia", code: "+966", iso: "SA" },
    { name: "Senegal", code: "+221", iso: "SN" },
    { name: "Serbia", code: "+381", iso: "RS" },
    { name: "Seychelles", code: "+248", iso: "SC" },
    { name: "Sierra Leone", code: "+232", iso: "SL" },
    { name: "Singapore", code: "+65", iso: "SG" },
    { name: "Sint Maarten", code: "+1-721", iso: "SX" },
    { name: "Slovakia", code: "+421", iso: "SK" },
    { name: "Slovenia", code: "+386", iso: "SI" },
    { name: "Solomon Islands", code: "+677", iso: "SB" },
    { name: "Somalia", code: "+252", iso: "SO" },
    { name: "South Africa", code: "+27", iso: "ZA" },
    { name: "South Korea", code: "+82", iso: "KR" },
    { name: "South Sudan", code: "+211", iso: "SS" },
    { name: "Spain", code: "+34", iso: "ES" },
    { name: "Sri Lanka", code: "+94", iso: "LK" },
    { name: "Sudan", code: "+249", iso: "SD" },
    { name: "Suriname", code: "+597", iso: "SR" },
    { name: "Svalbard and Jan Mayen", code: "+47", iso: "SJ" },
    { name: "Sweden", code: "+46", iso: "SE" },
    { name: "Switzerland", code: "+41", iso: "CH" },
    { name: "Syria", code: "+963", iso: "SY" },
    { name: "Taiwan", code: "+886", iso: "TW" },
    { name: "Tajikistan", code: "+992", iso: "TJ" },
    { name: "Tanzania", code: "+255", iso: "TZ" },
    { name: "Thailand", code: "+66", iso: "TH" },
    { name: "Togo", code: "+228", iso: "TG" },
    { name: "Tokelau", code: "+690", iso: "TK" },
    { name: "Tonga", code: "+676", iso: "TO" },
    { name: "Trinidad and Tobago", code: "+1-868", iso: "TT" },
    { name: "Tunisia", code: "+216", iso: "TN" },
    { name: "Turkey", code: "+90", iso: "TR" },
    { name: "Turkmenistan", code: "+993", iso: "TM" },
    { name: "Turks and Caicos Islands", code: "+1-649", iso: "TC" },
    { name: "Tuvalu", code: "+688", iso: "TV" },
    { name: "Uganda", code: "+256", iso: "UG" },
    { name: "Ukraine", code: "+380", iso: "UA" },
    { name: "United Arab Emirates", code: "+971", iso: "AE" },
    { name: "Uruguay", code: "+598", iso: "UY" },
    { name: "Uzbekistan", code: "+998", iso: "UZ" },
    { name: "Vanuatu", code: "+678", iso: "VU" },
    { name: "Vatican", code: "+379", iso: "VA" },
    { name: "Venezuela", code: "+58", iso: "VE" },
    { name: "Vietnam", code: "+84", iso: "VN" },
    { name: "Wallis and Futuna", code: "+681", iso: "WF" },
    { name: "Western Sahara", code: "+212", iso: "EH" },
    { name: "Yemen", code: "+967", iso: "YE" },
    { name: "Zambia", code: "+260", iso: "ZM" },
    { name: "Zimbabwe", code: "+263", iso: "ZW" },
];

const contactSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email.",
  }),
  countryCode: z.string().min(1, {
    message: "Please select a country code.",
  }),
  phone: z.string().min(10, {
    message: "Phone number must be at least 10 digits.",
  }),
  message: z.string().min(10, {
    message: "Message must be at least 10 characters.",
  }),
});

type ContactSchemaType = z.infer<typeof contactSchema>;

export default function ContactUsPage({ onBack }: ContactUsPageProps) {
  const [country, setCountry] = useState(countries[0]);
  const [open, setOpen] = useState(false);
  const [verificationStage, setVerificationStage] = useState<'form' | 'otp' | 'success'>('form');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<ContactSchemaType>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      countryCode: countries[0].code,
      phone: "",
      message: "",
    },
  });

  useEffect(() => {
    // @ts-ignore
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible',
      'callback': (response: any) => {
        // reCAPTCHA solved, allow signInWithPhoneNumber.
        console.log('reCAPTCHA solved', response);
      }
    });
  }, []);

  const {watch} = form;
  const phone = watch("phone");
  const countryCode = watch("countryCode");

  useEffect(() => {
    form.setValue("countryCode", country.code);
  }, [country, form]);


  const onSubmit: SubmitHandler<ContactSchemaType> = async (values) => {
    try {
      setLoading(true);
      const phoneNumber = values.countryCode + values.phone;
      // @ts-ignore
      const appVerifier = window.recaptchaVerifier;
      
      await signInWithPhoneNumber(auth, phoneNumber, appVerifier)
        .then((confirmationResult) => {
          // SMS sent. Prompt user to enter the code from the message.
          // @ts-ignore
          window.confirmationResult = confirmationResult;
          setConfirmationResult(confirmationResult);
          setVerificationStage('otp');
          toast({
            title: "OTP Sent!",
            description: "Please enter the OTP sent to your phone number.",
          });
        }).catch((error) => {
          console.error("Error sending OTP:", error);
          let description = "Failed to send OTP. Please try again.";
          if (error.code === 'auth/captcha-check-failed') {
            description = "reCAPTCHA check failed. Make sure 'localhost' is an authorized domain in your Firebase project settings.";
          } else if (error.code === 'auth/internal-error-encountered') {
            description = "Internal Firebase error. Please ensure the Phone Number sign-in provider is enabled in the Firebase console and your project is correctly configured."
          }
          toast({
            title: "Error",
            description: description,
            variant: "destructive",
            duration: 9000
          });
          // Reset reCAPTCHA
          // @ts-ignore
          if(window.recaptchaVerifier) {
            // @ts-ignore
            window.recaptchaVerifier.render().then((widgetId: any) => {
              // @ts-ignore
              if (window.grecaptcha) {
                  // @ts-ignore
                  window.grecaptcha.reset(widgetId);
              }
            });
          }
        });
    } catch (error: any) {
      console.error("Firebase error:", error);
      toast({
        title: "Error",
        description: "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppRedirect = () => {
    const values = form.getValues();
    const prefilledMessage = `*New Inquiry from Wondr AI App*\n\n*Name:* ${values.name}\n*Email:* ${values.email}\n*Contact:* ${values.countryCode} ${values.phone}\n\n*Message:*\n${values.message}`;
    const whatsappUrl = `https://wa.me/917209133179?text=${encodeURIComponent(prefilledMessage)}`;
    window.open(whatsappUrl, '_blank');
  };

  const verifyOtp = async () => {
    try {
      setLoading(true);
      await confirmationResult?.confirm(otp).then((result) => {
        // User signed in successfully.
        const user = result.user;
        console.log('user', user);
        setVerificationStage('success');
        toast({
          title: "Success!",
          description: "Phone number verified successfully!",
        });
        handleWhatsAppRedirect();
      }).catch((error) => {
        // User couldn't sign in (bad verification code?)
        console.error("Error verifying OTP:", error);
        toast({
          title: "Error",
          description: "Invalid OTP. Please try again.",
          variant: "destructive",
        });
      });
    } catch (error: any) {
      console.error("Firebase error:", error);
      toast({
        title: "Error",
        description: "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="flex flex-col min-h-screen bg-background items-center justify-center p-4">
      <div id="recaptcha-container"></div>
      <div className="absolute top-4 left-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>
      <GradientCard className="w-full max-w-lg rounded-xl border-2 bg-card text-card-foreground shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <span>Contact Us</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {verificationStage === 'form' && (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Your email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex space-x-2">
                  <FormField
                    control={form.control}
                    name="countryCode"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Country</FormLabel>
                        <Popover open={open} onOpenChange={setOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn("w-[120px] justify-between", !field.value && "text-muted-foreground")}
                              >
                                {field.value
                                  ? countries.find(c => c.code === field.value)?.code
                                  : "Code"}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[250px] p-0">
                            <Command>
                              <CommandInput placeholder="Search country..." />
                              <CommandList>
                                <CommandEmpty>No country found.</CommandEmpty>
                                <CommandGroup>
                                  {countries.map((c) => (
                                    <CommandItem
                                      value={c.name}
                                      key={c.iso}
                                      onSelect={() => {
                                        form.setValue("countryCode", c.code);
                                        setCountry(c);
                                        setOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn("mr-2 h-4 w-4", c.code === field.value ? "opacity-100" : "opacity-0")}
                                      />
                                      {c.name} ({c.code})
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Your phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Your message" className="resize-none" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button disabled={loading} type="submit" className="w-full">
                  {loading ? (
                    <>
                      <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      Please wait...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <Send className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </Form>
          )}

          {verificationStage === 'otp' && (
            <div className="flex flex-col items-center space-y-4">
              <p>Please enter the OTP sent to your phone number.</p>
              <OtpInput
                value={otp}
                onChange={setOtp}
                numInputs={6}
                containerStyle="flex space-x-2"
                renderSeparator={<span>-</span>}
                renderInput={(props) => <Input {...props} />}
              />
              <Button disabled={loading} onClick={verifyOtp} className="w-full">
                {loading ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Submit"
                )}
              </Button>
            </div>
          )}

          {verificationStage === 'success' && (
            <div className="flex flex-col items-center space-y-4 text-center">
              <Check className="h-12 w-12 text-green-500" />
              <h3 className="text-xl font-bold">Verification Successful!</h3>
              <p className="text-muted-foreground">You will be redirected to WhatsApp to send your message.</p>
            </div>
          )}
        </CardContent>
      </GradientCard>
    </div>
  );
}
