import { useLocation, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle, Heart, Users, Home, Upload, Share2 } from "lucide-react";
import confetti from "canvas-confetti";
import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { DONATION_CONFIG } from "@/config";

const SuccessPage = () => {
    const location = useLocation();
    const {
        donation_status,
        reason,
        batch_total,
        ngoName,
        medicineName
    } = location.state || {};

    const isBatchComplete = donation_status === 'READY_FOR_PICKUP';
    const batchTarget = DONATION_CONFIG.BATCH_THRESHOLD;
    const progress = Math.min((batch_total / batchTarget) * 100, 100);

    useEffect(() => {
        if (isBatchComplete) {
            // Trigger confetti on mount
            const duration = 3 * 1000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }

            const interval = setInterval(function () {
                const timeLeft = animationEnd - Date.now();

                if (timeLeft <= 0) {
                    return clearInterval(interval);
                }

                const particleCount = 50 * (timeLeft / duration);

                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                    colors: ['#2dd4bf', '#0d9488', '#f97316', '#14b8a6'],
                });
                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                    colors: ['#2dd4bf', '#0d9488', '#f97316', '#14b8a6'],
                });
            }, 250);

            return () => clearInterval(interval);
        }
    }, [isBatchComplete]);

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 gradient-hero py-12 flex items-center">
                <div className="container mx-auto px-4 max-w-2xl">
                    <div className="bg-card rounded-3xl border border-border shadow-xl p-8 md:p-12 text-center animate-scale-in">
                        {/* Success Icon */}
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow animate-float ${isBatchComplete ? "gradient-success" : "bg-warning/20"
                            }`}>
                            {isBatchComplete ? (
                                <CheckCircle className="w-12 h-12 text-success-foreground" />
                            ) : (
                                <div className="text-4xl">⏳</div>
                            )}
                        </div>

                        {/* Title & Measure */}
                        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                            {isBatchComplete ? "Batch Complete! 🎉" : "Donation Pending"}
                        </h1>
                        <p className="text-muted-foreground text-lg mb-8">
                            {isBatchComplete
                                ? "We've met the batch threshold and are notifying the NGO for pickup."
                                : "Thank you! We are gathering more donations to minimize carbon footprint."}
                        </p>

                        {/* Batch Progress */}
                        {!isBatchComplete && (
                            <div className="mb-8 max-w-md mx-auto">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-foreground font-medium">Batch Progress</span>
                                    <span className="text-muted-foreground">{batch_total} / {batchTarget} units</span>
                                </div>
                                <Progress value={progress} className="h-3" />
                                <p className="text-xs text-muted-foreground mt-2 text-left">
                                    {reason}
                                </p>
                            </div>
                        )}

                        {/* Donation Summary */}
                        <div className="bg-accent/50 rounded-2xl p-6 mb-8 text-left">
                            <h3 className="font-display font-semibold text-foreground mb-4 text-center">
                                Donation Summary
                            </h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">Medicine</span>
                                    <span className="font-medium text-foreground">{medicineName || "Paracetamol 500mg"}</span>
                                </div>
                                <div className="flex items-center justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">Status</span>
                                    <span className={`font-medium ${isBatchComplete ? "text-success" : "text-warning"}`}>
                                        {donation_status?.replace(/_/g, " ")}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between py-2">
                                    <span className="text-muted-foreground">Assigned NGO</span>
                                    <span className="font-medium text-foreground">{ngoName || "HealthCare Foundation"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Impact Stats */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="bg-primary/10 rounded-xl p-4">
                                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center mx-auto mb-2">
                                    <Heart className="w-5 h-5 text-primary" />
                                </div>
                                <p className="font-display text-2xl font-bold text-primary">1</p>
                                <p className="text-xs text-muted-foreground">Life Impacted</p>
                            </div>
                            <div className="bg-secondary/10 rounded-xl p-4">
                                <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center mx-auto mb-2">
                                    <Users className="w-5 h-5 text-secondary" />
                                </div>
                                <p className="font-display text-2xl font-bold text-secondary">50K+</p>
                                <p className="text-xs text-muted-foreground">Total Community Impact</p>
                            </div>
                        </div>

                        {/* Next Steps */}
                        <div className="text-sm text-muted-foreground mb-8 p-4 bg-muted/50 rounded-xl">
                            <p className="font-medium text-foreground mb-2">What happens next?</p>
                            <ul className="text-left space-y-1">
                                <li>✓ The NGO will contact you to arrange pickup</li>
                                <li>✓ You'll receive a confirmation email</li>
                                <li>✓ We'll update you when your donation reaches someone</li>
                            </ul>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button asChild variant="hero" size="lg">
                                <Link to="/upload">
                                    <Upload className="w-5 h-5" />
                                    Donate More
                                </Link>
                            </Button>
                            <Button asChild variant="glass" size="lg">
                                <Link to="/">
                                    <Home className="w-5 h-5" />
                                    Go Home
                                </Link>
                            </Button>
                        </div>

                        {/* Share */}
                        <div className="mt-8 pt-6 border-t border-border">
                            <p className="text-sm text-muted-foreground mb-3">Share the love</p>
                            <Button variant="outline" size="sm" className="gap-2">
                                <Share2 className="w-4 h-4" />
                                Share Your Impact
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default SuccessPage;
