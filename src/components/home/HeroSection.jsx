import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Shield, Clock } from "lucide-react";
import heroImage from "@/assets/hero-medicine.jpg";
import { motion } from "framer-motion";

const HeroSection = () => {
    return (
        <section className="relative overflow-hidden min-h-[90vh] flex items-center justify-center">
            {/* Hero Background Image */}
            <div className="absolute inset-0">
                <motion.img
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    src={heroImage}
                    alt="Medicine donation"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
            </div>

            <div className="container mx-auto px-4 relative z-10 w-full">
                <div className="max-w-3xl">
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-md border border-primary/20 rounded-full px-4 py-2 mb-6"
                    >
                        <Heart className="w-5 h-5 text-primary animate-pulse" />
                        <span className="text-sm font-medium text-primary">
                            Intelligent Medicine Redistribution
                        </span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="font-sans text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground mb-6 leading-tight"
                    >
                        Give Medicines <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                            A Second Life
                        </span>
                    </motion.h1>

                    {/* Subheadline */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                        className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed"
                    >
                        Join MedCycle’s verified pipeline connecting hospitals with surplus inventory to NGOs that desperately need them. Zero waste, zero cost, absolute transparency.
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                        className="flex flex-col sm:flex-row gap-4 mb-14"
                    >
                        <Button asChild size="lg" className="rounded-full h-14 px-8 text-lg font-medium shadow-lg hover:shadow-primary/25 transition-all">
                            <Link to="/auth?mode=signup">
                                Join the Network
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Link>
                        </Button>
                        <Button asChild variant="outline" size="lg" className="rounded-full h-14 px-8 text-lg font-medium bg-background/50 backdrop-blur border-border hover:bg-muted/50 transition-all">
                            <Link to="/#how-it-works">Learn How It Works</Link>
                        </Button>
                    </motion.div>

                    {/* Trust Indicators */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.8 }}
                        className="flex flex-wrap gap-8"
                    >
                        {[
                            { icon: Shield, text: "Blockchain Audit Log" },
                            { icon: Clock, text: "Automated Pickups" },
                            { icon: Heart, text: "Direct Beneficiary Tracking" }
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 text-foreground group">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                    <item.icon className="w-6 h-6 text-primary" />
                                </div>
                                <span className="text-sm font-semibold">{item.text}</span>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
