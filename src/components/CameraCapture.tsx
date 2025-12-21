'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, RefreshCw } from 'lucide-react';
import Webcam from 'react-webcam';

interface CameraCaptureProps {
    onCapture: (imageData: string, file: File) => void;
}

export function CameraCapture({ onCapture }: CameraCaptureProps) {
    const webcamRef = useRef<Webcam>(null);
    const [isCameraReady, setIsCameraReady] = useState(false);

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            // Convert base64 to File object
            fetch(imageSrc)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
                    onCapture(imageSrc, file);
                });
        }
    }, [onCapture]);

    return (
        <div className="flex flex-col items-center gap-4 w-full">
            <div className="relative w-full max-w-md aspect-video bg-black rounded-lg overflow-hidden">
                <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    onUserMedia={() => setIsCameraReady(true)}
                    className="w-full h-full object-cover"
                    videoConstraints={{
                        facingMode: "user"
                    }}
                />
                {!isCameraReady && (
                    <div className="absolute inset-0 flex items-center justify-center text-white">
                        <span className="animate-pulse">در حال راه اندازی دوربین...</span>
                    </div>
                )}
            </div>

            <div className="flex gap-2">
                <Button
                    onClick={capture}
                    disabled={!isCameraReady}
                    className="bg-purple-600 hover:bg-purple-700"
                >
                    <Camera className="w-4 h-4 mr-2" />
                    ثبت عکس
                </Button>
            </div>
        </div>
    );
}
