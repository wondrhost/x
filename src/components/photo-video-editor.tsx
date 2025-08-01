
'use client';

import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Upload, Download, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { GradientCard } from './gradient-card';
import Image from 'next/image';
import { Label } from './ui/label';

interface PhotoVideoEditorProps {
  onBack: () => void;
}

export default function PhotoVideoEditor({ onBack }: PhotoVideoEditorProps) {
  const { toast } = useToast();
  const [image, setImage] = useState<string | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (image && canvasRef.current && imageRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = imageRef.current;

      if (ctx && img.complete) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
        ctx.drawImage(img, 0, 0);
      }
    }
  }, [image, brightness, contrast, saturation]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setImage(dataUrl);
        const img = document.createElement('img');
        img.src = dataUrl;
        img.onload = () => {
          imageRef.current = img;
          // Trigger useEffect to draw image on canvas
          setBrightness(100);
          setContrast(100);
          setSaturation(100);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const link = document.createElement('a');
      link.download = 'edited-image.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast({ title: 'Downloaded!', description: 'Your edited image has been saved.' });
    }
  };
  
  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-headline font-bold ml-4">Photo Editor</h1>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto space-y-8">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Wand2 className="text-primary" />
                Edit Your Photo
              </CardTitle>
              <CardDescription>
                Upload an image and use the sliders to adjust its look.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {!image ? (
                     <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg hover:bg-muted transition-colors"
                      >
                        <Upload className="h-10 w-10 text-muted-foreground" />
                        <span className="mt-4 text-sm font-semibold">Click to upload an image</span>
                        <span className="text-xs text-muted-foreground">PNG, JPG, WEBP</span>
                      </button>
                ) : (
                    <div className="space-y-4">
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                            <canvas ref={canvasRef} className="max-w-full max-h-full object-contain" />
                            {/* Hidden img element for drawing to canvas */}
                            <img ref={imageRef} src={image} alt="Original" className="hidden" />
                        </div>

                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="brightness">Brightness: {brightness}%</Label>
                                <Slider id="brightness" value={[brightness]} onValueChange={(v) => setBrightness(v[0])} min={0} max={200} step={1} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="contrast">Contrast: {contrast}%</Label>
                                <Slider id="contrast" value={[contrast]} onValueChange={(v) => setContrast(v[0])} min={0} max={200} step={1} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="saturation">Saturation: {saturation}%</Label>
                                <Slider id="saturation" value={[saturation]} onValueChange={(v) => setSaturation(v[0])} min={0} max={200} step={1} />
                            </div>
                        </div>

                        <div className="flex justify-center gap-4">
                            <Button onClick={handleDownload}><Download className="mr-2"/> Download Image</Button>
                            <Button variant="outline" onClick={() => fileInputRef.current?.click()}><Upload className="mr-2"/> Upload New</Button>
                        </div>
                    </div>
                )}
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                  />
            </CardContent>
          </Card>
        </GradientCard>
      </main>
    </div>
  );
}
