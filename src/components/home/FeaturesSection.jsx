import { Shield, Zap, Eye, BadgeCheck, MapPin, Bell } from "lucide-react";

const features = [
    {
        icon: Eye,
        title: "Smart OCR Extraction",
        description: "Automatically reads medicine name, batch number, and expiry date from images.",
    },
    {
        icon: Shield,
        title: "Safety Verification",
        description: "Detects expired medicines and damaged packaging to ensure donation safety.",
    },
    {
        icon: Zap,
        title: "Instant Analysis",
        description: "Get results in seconds with our advanced image processing technology.",
    },
    {
        icon: BadgeCheck,
        title: "Safety Score",
        description: "Visual score based on remaining shelf life and medicine condition.",
    },
    {
        icon: MapPin,
        title: "Smart NGO Matching",
        description: "Automatically assigns donations to nearby NGOs based on medicine type.",
    },
    {
        icon: Bell,
        title: "Impact Tracking",
        description: "See how your donations make a difference in people's lives.",
    },
];

const FeaturesSection = () => {
    return (
        <section className="py-20 gradient-hero">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                        Powered by <span className="text-gradient">Smart Technology</span>
                    </h2>
                    <p className="text-muted-foreground text-lg">
                        Our platform uses cutting-edge AI to make medicine donation safe and efficient.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <div
                            key={feature.title}
                            className="bg-card rounded-2xl p-6 border border-border shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group animate-fade-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                                <feature.icon className="w-6 h-6 text-primary" />
                            </div>
                            <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                                {feature.title}
                            </h3>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeaturesSection;
