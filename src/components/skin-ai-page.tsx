
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, LocateFixed, PartyPopper } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { getSkinAnalysis, type ActionState } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ResultsDisplay } from './results-display';
import { ResultsSkeleton } from './results-skeleton';
import { SkinAiLogo } from './skin-icons';

const formSchema = z.object({
  image: z
    .any()
    .refine(
      (files) => files?.length === 1,
      'An image of your skin is required.'
    )
    .refine(
      (files) => files?.[0]?.size <= 5000000,
      'Max image size is 5MB.'
    )
    .refine(
      (files) =>
        ['image/jpeg', 'image/png', 'image/webp'].includes(files?.[0]?.type),
      '.jpg, .png, and .webp files are accepted.'
    ),
  location: z.string().optional(),
});

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function SkinAiPage() {
  const [analysisResult, setAnalysisResult] = useState<ActionState | null>(null);
  const [isPending, startTransition] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-image');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: '',
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      setAnalysisResult(null);
      const file = values.image[0] as File;
      try {
        const photoDataUri = await fileToDataUri(file);
        const result = await getSkinAnalysis({
          photoDataUri,
          location: values.location,
        });
        setAnalysisResult(result);
        if (!result.success) {
           toast({
            variant: "destructive",
            title: "Analysis Failed",
            description: result.error,
          });
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        setAnalysisResult({ success: false, error: errorMessage });
         toast({
          variant: "destructive",
          title: "Error",
          description: errorMessage,
        });
      }
    });
  };
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      form.setValue('image', e.target.files);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      toast({ title: "Fetching your location..." });
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
            if (!response.ok) throw new Error("Failed to fetch location details.");
            const data = await response.json();
            const city = data.address.city || data.address.town || data.address.village;
            const postcode = data.address.postcode;
            form.setValue('location', city && postcode ? `${city}, ${postcode}` : city || postcode || '');
            toast({ title: "Location updated!", description: "City and postcode have been filled in." });
          } catch (error) {
            toast({ variant: "destructive", title: "Could not get location name.", description: "Please enter your city or pincode manually." });
          }
        },
        () => {
          toast({ variant: "destructive", title: "Location access denied.", description: "Please enable location services or enter your location manually." });
        }
      );
    } else {
      toast({ variant: "destructive", title: "Geolocation not supported", description: "Your browser does not support geolocation." });
    }
  };

  return (
    <div className="flex flex-col min-h-dvh">
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center gap-2">
          <SkinAiLogo className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">SkinAI</h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-3xl font-bold">Get Your Free Skin Analysis</CardTitle>
                <CardDescription>Upload a photo of your skin, and our AI will provide a personalized analysis and skincare routine.</CardDescription>
              </CardHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="image"
                      render={() => (
                        <FormItem>
                          <FormLabel>Skin Photo</FormLabel>
                          <FormControl>
                            <div
                              className="relative flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-primary/50 bg-secondary/50 p-6 text-center hover:bg-secondary"
                              onClick={() => fileInputRef.current?.click()}
                            >
                              <input
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                ref={fileInputRef}
                                className="hidden"
                                onChange={handleImageChange}
                                disabled={isPending}
                              />
                              {imagePreview ? (
                                <Image
                                  src={imagePreview}
                                  alt="Skin preview"
                                  width={150}
                                  height={150}
                                  className="h-48 w-48 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="space-y-2 text-muted-foreground">
                                  <Camera className="mx-auto h-12 w-12" />
                                  <p className="font-semibold">Click to upload or drag & drop</p>
                                  <p className="text-xs">PNG, JPG, or WEBP (max 5MB)</p>
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Location (Optional)</FormLabel>
                          <div className='flex gap-2'>
                          <FormControl>
                            <Input placeholder="Enter city or pincode for clinic recommendations" {...field} disabled={isPending} />
                          </FormControl>
                          <Button type='button' variant="outline" size="icon" onClick={handleGetLocation} disabled={isPending} aria-label="Use current location">
                            <LocateFixed className='h-4 w-4'/>
                          </Button>
                          </div>
                          <FormDescription>
                            Used to find nearby dermatology clinics.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="w-full" size="lg" disabled={isPending}>
                      {isPending ? 'Analyzing...' : 'Analyze My Skin'}
                    </Button>
                  </CardFooter>
                </form>
              </Form>
            </Card>
          </div>
          <div className="space-y-6">
            {isPending ? (
              <ResultsSkeleton />
            ) : analysisResult?.success ? (
              <ResultsDisplay analysis={analysisResult.data} />
            ) : (
              <Card className="relative flex h-full min-h-[500px] flex-col items-center justify-center overflow-hidden text-center">
                {heroImage && (
                  <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    fill
                    className="object-cover opacity-20"
                    data-ai-hint={heroImage.imageHint}
                  />
                )}
                <div className="relative z-10 space-y-4 p-6">
                  <PartyPopper className="mx-auto h-16 w-16 text-accent" />
                  <h2 className="text-2xl font-bold">Your Results Will Appear Here</h2>
                  <p className="text-muted-foreground">
                    Complete the form to start your journey towards healthier, happier skin. Our AI is ready to help!
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>

      <footer className="container mx-auto mt-12 px-4 py-6 text-center text-sm text-muted-foreground">
        <p>SkinAI is for informational purposes only and does not constitute medical advice. Please consult a dermatologist for any serious skin concerns.</p>
        <p>&copy; {new Date().getFullYear()} SkinAI. All rights reserved.</p>
      </footer>
    </div>
  );
}
