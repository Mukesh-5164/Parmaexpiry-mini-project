import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, ArrowRight } from "lucide-react";

const CTASection = () => {
    return (
        <section className="py-20 bg-card">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="bg-gradient-to-br from-primary/5 via-secondary/5 to-primary/5 rounded-3xl p-8 md:p-12 border border-border relative overflow-hidden">
                        {/* Background decoration */}
                        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-40 h-40 bg-secondary/10 rounded-full blur-3xl" />

                        <div className="relative">
                            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-glow animate-float">
                                <Heart className="w-8 h-8 text-primary-foreground" />
                            </div>

                            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                                Ready to Make a Difference?
                            </h2>
                            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
                                Your unused medicines could save someone's life. Start your donation journey today and be part of the change.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Button asChild variant="hero" size="xl">
                                    <Link to="/upload">
                                        Donate Now
                                        <ArrowRight className="w-5 h-5" />
                                    </Link>
                                </Button>
                                <Button asChild variant="outline" size="xl">
                                    <Link to="/how-it-works">Learn More</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTASection;
