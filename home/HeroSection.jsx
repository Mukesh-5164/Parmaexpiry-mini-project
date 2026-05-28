import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Shield, Clock } from "lucide-react";
import heroImage from "@/assets/hero-medicine.jpg";

const HeroSection = () => {
    return (
        <section className="relative overflow-hidden">
            {/* Hero Background Image */}
            <div className="absolute inset-0">
                <img
                    src={heroImage}
                    alt="Medicine donation"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
            </div>

            <div className="container mx-auto px-4 py-20 md:py-28 relative">
                <div className="max-w-2xl">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 bg-accent/80 backdrop-blur-sm rounded-full px-4 py-2 mb-6 animate-fade-in">
                        <Heart className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium text-accent-foreground">
                            Smart Medicine Donation Platform
                        </span>
                    </div>

                    {/* Headline */}
                    <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 animate-slide-up">
                        Your Extra Medicines Can{" "}
                        <span className="text-gradient">Save Lives</span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl animate-slide-up" style={{ animationDelay: "0.1s" }}>
                        Donate unused, unexpired medicines to those in need. Our AI-powered platform verifies medicine safety instantly through image analysis.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-slide-up" style={{ animationDelay: "0.2s" }}>
                        <Button asChild variant="hero" size="xl">
                            <Link to="/upload">
                                Start Donating
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </Button>
                        <Button asChild variant="outline" size="xl">
                            <Link to="/how-it-works">Learn How It Works</Link>
                        </Button>
                    </div>

                    {/* Trust Indicators */}
                    <div className="flex flex-wrap gap-6 animate-fade-in" style={{ animationDelay: "0.3s" }}>
                        <div className="flex items-center gap-3 text-foreground">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 backdrop-blur-sm flex items-center justify-center">
                                <Shield className="w-5 h-5 text-primary" />
                            </div>
                            <span className="text-sm font-medium">AI-Verified Safety</span>
                        </div>
                        <div className="flex items-center gap-3 text-foreground">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 backdrop-blur-sm flex items-center justify-center">
                                <Clock className="w-5 h-5 text-primary" />
                            </div>
                            <span className="text-sm font-medium">Instant Analysis</span>
                        </div>
                        <div className="flex items-center gap-3 text-foreground">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 backdrop-blur-sm flex items-center justify-center">
                                <Heart className="w-5 h-5 text-primary" />
                            </div>
                            <span className="text-sm font-medium">50K+ Lives Helped</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
