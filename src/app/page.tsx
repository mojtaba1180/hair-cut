'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Scissors, Sparkles, Loader2, Camera, Image as ImageIcon } from 'lucide-react';
import { CameraCapture } from '@/components/CameraCapture';
import Image from 'next/image';

interface GeneratedResult {
  type: 'image' | 'text';
  data: string;
  mimeType?: string;
}

interface HairStyle {
  id: number;
  name: string;
  nameen: string; // English name for AI prompt
  image: string;
  description: string;
  descriptionen: string; // English description for AI prompt
}

const hairStyles: HairStyle[] = [
  {
    id: 1,
    name: "کوتاه کلاسیک",
    nameen: "Classic Short",
    image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=300&h=400&fit=crop",
    description: "مدل موی کوتاه تمیز و حرفه‌ای",
    descriptionen: "Clean, professional short haircut"
  },
  {
    id: 2,
    name: "فید مدرن",
    nameen: "Modern Fade",
    image: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=300&h=400&fit=crop",
    description: "فید مد روز با بالای بافت‌دار",
    descriptionen: "Trendy fade with textured top"
  },
  {
    id: 3,
    name: "لایه‌های بلند",
    nameen: "Long Layers",
    image: "https://images.unsplash.com/photo-1534361960057-19889db9621e?w=300&h=400&fit=crop",
    description: "مدل موی لایه‌ای روان",
    descriptionen: "Flowing layered hairstyle"
  },
  {
    id: 4,
    name: "آندرکات",
    nameen: "Undercut Style",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop",
    description: "آندرکات جذاب با حجم بالا",
    descriptionen: "Edgy undercut with volume on top"
  },
  {
    id: 5,
    name: "فر متوسط",
    nameen: "Curly Medium",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&h=400&fit=crop",
    description: "مدل موی فر طبیعی متوسط",
    descriptionen: "Natural curly medium length"
  }
  ,
  {
    id: 6,
    name: "باز کات",
    nameen: "Buzz Cut",
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300&h=400&fit=crop",
    description: "مدل موی بسیار کوتاه با طول یکنواخت",
    descriptionen: "Very short, uniform-length haircut"
  }
  ,
  {
    id: 7,
    name: "بلند از پشت بسته",
    nameen: "Long Hair Tied Back",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=300&h=400&fit=crop",
    description: "موی بلند که از پشت بسته شده (دم‌اسبی/بافت/بون)",
    descriptionen: "Long hair tied back (ponytail/braid/bun)"
  }
];

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [selectedHairStyle, setSelectedHairStyle] = useState<HairStyle | null>(null);
  const [captureMode, setCaptureMode] = useState<'upload' | 'camera'>('upload');
  const [prompt, setPrompt] = useState('Describe how this hairstyle would look on me, including details about the cut, length, styling, and how it complements my features.');
  const [results, setResults] = useState<GeneratedResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setResults([]);
    }
  };

  const handleCameraCapture = (imageData: string, file: File) => {
    setSelectedImage(file);
    setPreviewUrl(imageData);
    setResults([]);
    setCaptureMode('upload'); // Switch back to upload view after capture
  };

  const handleHairStyleSelect = (style: HairStyle) => {
    setSelectedHairStyle(style);
  };

  const handleGenerate = async () => {
    if (!selectedImage) {
      alert('لطفاً ابتدا یک عکس آپلود کنید یا بگیرید');
      return;
    }

    if (!selectedHairStyle) {
      alert('لطفاً یک مدل مو انتخاب کنید');
      return;
    }

    setIsLoading(true);
    setResults([]);

    try {
      const formData = new FormData();
      formData.append('image', selectedImage);
      
      // Use English names and descriptions for AI prompt
      const fullPrompt = `${prompt} Apply a ${selectedHairStyle.nameen} hairstyle (${selectedHairStyle.descriptionen}) to this person's photo. Make it look realistic and natural.`;
      formData.append('prompt', fullPrompt);

      const response = await fetch('/api/generate-haircut', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle specific error types
        if (response.status === 429) {
          alert(`⏳ سقف استفاده از API\n\n${data.details}\n\nلطفاً چند دقیقه صبر کنید و دوباره تلاش کنید.`);
        } else if (response.status === 401) {
          alert(`🔑 کلید API نامعتبر\n\n${data.details}`);
        } else {
          alert(`❌ خطا: ${data.error}\n\n${data.details || 'لطفاً دوباره تلاش کنید.'}`);
        }
        return;
      }

      setResults(data.results);
    } catch (error) {
      console.error('Error:', error);
      alert('❌ خطای شبکه. لطفاً اتصال خود را بررسی کنید و دوباره تلاش کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Scissors className="h-10 w-10 text-purple-600" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              آرایشگر هوشمند
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            مدل موی مورد نظرتان را انتخاب کنید، عکس خود را آپلود کنید یا از دوربین استفاده کنید و ببینید چطور می‌شوید!
          </p>
        </div>

        {/* Hair Style Selection */}
        <Card className="mb-8 border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scissors className="h-5 w-5" />
              مدل موی خود را انتخاب کنید
            </CardTitle>
            <CardDescription>یکی از مدل‌های زیر را انتخاب کنید</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {hairStyles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => handleHairStyleSelect(style)}
                  className={`relative group rounded-lg overflow-hidden transition-all ${
                    selectedHairStyle?.id === style.id
                      ? 'ring-4 ring-purple-500 scale-105'
                      : 'hover:scale-105 ring-2 ring-transparent hover:ring-purple-300'
                  }`}
                >
                  <div className="aspect-[3/4] relative">
                    <Image
                      src={style.image}
                      alt={style.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 20vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white font-semibold text-sm">{style.name}</p>
                      <p className="text-white/80 text-xs">{style.description}</p>
                    </div>
                    {selectedHairStyle?.id === style.id && (
                      <div className="absolute top-2 right-2 bg-purple-500 text-white rounded-full p-1">
                        <Sparkles className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Upload/Camera Section */}
          <Card className="border-2 hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {captureMode === 'upload' ? (
                  <Upload className="h-5 w-5" />
                ) : (
                  <Camera className="h-5 w-5" />
                )}
                عکس شما
              </CardTitle>
              <CardDescription>
                یک عکس آپلود کنید یا از دوربین استفاده کنید
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mode Switcher */}
              <div className="flex gap-2 p-1 bg-muted rounded-lg">
                <Button
                  variant={captureMode === 'upload' ? 'default' : 'ghost'}
                  className="flex-1"
                  onClick={() => setCaptureMode('upload')}
                >
                  <ImageIcon className="mr-2 h-4 w-4" />
                  آپلود
                </Button>
                <Button
                  variant={captureMode === 'camera' ? 'default' : 'ghost'}
                  className="flex-1"
                  onClick={() => setCaptureMode('camera')}
                >
                  <Camera className="mr-2 h-4 w-4" />
                  دوربین
                </Button>
              </div>

              {/* Upload or Camera */}
              {captureMode === 'upload' ? (
                <div>
                  <Label htmlFor="image-upload" className="cursor-pointer">
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-purple-500 dark:hover:border-purple-400 transition-colors">
                      {previewUrl ? (
                        <div className="space-y-4">
                          <img
                            src={previewUrl}
                            alt="Preview"
                            className="max-h-64 mx-auto rounded-lg object-cover"
                          />
                          <p className="text-sm text-muted-foreground">
                            برای تغییر عکس کلیک کنید
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <Upload className="h-16 w-16 mx-auto text-gray-400" />
                          <div>
                            <p className="text-lg font-medium">برای آپلود کلیک کنید</p>
                            <p className="text-sm text-muted-foreground">
                              PNG، JPG تا حجم ۱۰ مگابایت
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    <Input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageSelect}
                    />
                  </Label>
                </div>
              ) : (
                <CameraCapture onCapture={handleCameraCapture} />
              )}

              <div>
                <Label htmlFor="prompt">دستورالعمل‌های سفارشی (اختیاری)</Label>
                <Textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="دستورالعمل‌های خاص خود را اضافه کنید..."
                  className="mt-2 min-h-24"
                  dir="rtl"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!selectedImage || !selectedHairStyle || isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    در حال ایجاد ظاهر جدید شما...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    ایجاد ظاهر جدید من
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className="border-2 hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                نتیجه ایجاد شده با هوش مصنوعی
              </CardTitle>
              <CardDescription>
                مدل موی جدید شما توسط هوش مصنوعی
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <Loader2 className="h-16 w-16 animate-spin text-purple-600" />
                  <p className="text-lg font-medium">در حال ایجاد ظاهر جدید شما...</p>
                  <p className="text-sm text-muted-foreground">این ممکن است چند لحظه طول بکشد</p>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-6">
                  {results.map((result, index) => (
                    <div key={index} className="space-y-2">
                      {result.type === 'image' ? (
                        <div className="rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                          <img
                            src={`data:${result.mimeType};base64,${result.data}`}
                            alt={`Generated hairstyle ${index + 1}`}
                            className="w-full h-auto"
                          />
                        </div>
                      ) : (
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="text-sm whitespace-pre-wrap">{result.data}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                  <Scissors className="h-16 w-16 text-gray-300 dark:text-gray-600" />
                  <div>
                    <p className="text-lg font-medium text-muted-foreground">
                      آماده‌اید ظاهر جدیدتان را ببینید؟
                    </p>
                    <p className="text-sm text-muted-foreground">
                      یک مدل مو انتخاب کنید و عکس خود را آپلود کنید
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card className="text-center">
            <CardHeader>
              <Scissors className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <CardTitle className="text-lg">۷ مدل مو</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                از بین ۵ مدل موی حرفه‌ای انتخاب کنید
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardHeader>
              <Camera className="h-8 w-8 mx-auto mb-2 text-pink-600" />
              <CardTitle className="text-lg">پشتیبانی از دوربین</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                مستقیماً عکس بگیرید یا از دستگاه خود آپلود کنید
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardHeader>
              <Sparkles className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <CardTitle className="text-lg">قدرت هوش مصنوعی</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                با تکنولوژی پیشرفته Gemini AI گوگل
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}