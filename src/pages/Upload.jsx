import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Upload, Image, X, ArrowRight, AlertCircle, CheckCircle } from "lucide-react";

const UploadPage = () => {
    const navigate = useNavigate();
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState(null);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);

    const validateFile = (file) => {
        const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
        if (!validTypes.includes(file.type)) {
            setError("Please upload a valid image file (JPEG, PNG, or WebP)");
            return false;
        }
        if (file.size > 10 * 1024 * 1024) {
            setError("File size must be less than 10MB");
            return false;
        }
        setError(null);
        return true;
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (validateFile(file)) {
                setSelectedFile(file);
                setPreviewUrl(URL.createObjectURL(file));
            }
        }
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (validateFile(file)) {
                setSelectedFile(file);
                setPreviewUrl(URL.createObjectURL(file));
            }
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        setError(null);
    };

    const handleAnalyze = async () => {
        if (!selectedFile) return;

        setIsAnalyzing(true);
        setError(null);

        try {
            // Import api dynamically or ensure it's available
            const { api } = await import('@/services/api');
            const result = await api.analyzeImage(selectedFile);

            // Navigate to results page with real data
            navigate("/analysis-result", {
                state: {
                    imageUrl: previewUrl,
                    fileName: selectedFile.name,
                    aiResult: result
                },
            });
        } catch (err) {
            console.error("AI Analysis Error:", err);
            setError("Failed to analyze image. Please ensure the AI service is running.");
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 gradient-hero py-12">
                <div className="container mx-auto px-4 max-w-3xl">
                    <div className="text-center mb-8 animate-fade-in">
                        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Upload Medicine Image
                        </h1>
                        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                            Take a clear photo of your medicine packaging. Make sure the expiry date and medicine name are visible.
                        </p>
                    </div>

                    <div className="bg-card rounded-2xl border border-border shadow-lg p-6 md:p-8 animate-slide-up">
                        {/* Upload Guidelines */}
                        <div className="mb-6 p-4 bg-accent/50 rounded-xl">
                            <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                Photo Guidelines
                            </h3>
                            <ul className="text-sm text-muted-foreground space-y-1">
                                <li>• Ensure the expiry date is clearly visible</li>
                                <li>• Include the medicine name and batch number</li>
                                <li>• Use good lighting without glare</li>
                                <li>• Keep the packaging flat and in focus</li>
                            </ul>
                        </div>

                        {/* Drop Zone */}
                        <div
                            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${dragActive
                                ? "border-primary bg-primary/5"
                                : selectedFile
                                    ? "border-success bg-success/5"
                                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            {!selectedFile ? (
                                <div className="space-y-4">
                                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                                        <Upload className="w-8 h-8 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-foreground mb-1">
                                            Drag and drop your image here
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            or click to browse from your device
                                        </p>
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/jpg"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Supported: JPEG, PNG, WebP (max 10MB)
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="relative inline-block">
                                        <img
                                            src={previewUrl}
                                            alt="Medicine preview"
                                            className="max-h-64 rounded-lg shadow-md mx-auto"
                                        />
                                        <button
                                            onClick={handleRemoveFile}
                                            className="absolute -top-2 -right-2 w-8 h-8 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center shadow-md hover:bg-destructive/90 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-center gap-2 text-success">
                                        <Image className="w-4 h-4" />
                                        <span className="text-sm font-medium">{selectedFile.name}</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2 text-destructive">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span className="text-sm">{error}</span>
                            </div>
                        )}

                        {/* Analyze Button */}
                        <div className="mt-6 flex justify-center">
                            <Button
                                variant="hero"
                                size="xl"
                                onClick={handleAnalyze}
                                disabled={!selectedFile || isAnalyzing}
                                className="min-w-48"
                            >
                                {isAnalyzing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                        Analyzing...
                                    </>
                                ) : (
                                    <>
                                        Analyze Medicine
                                        <ArrowRight className="w-5 h-5" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default UploadPage;
