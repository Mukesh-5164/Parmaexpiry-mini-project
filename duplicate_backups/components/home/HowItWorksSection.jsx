import { Upload, Scan, CheckCircle, Truck } from "lucide-react";

const steps = [
    {
        icon: Upload,
        step: "01",
        title: "Upload Medicine Image",
        description: "Take a clear photo of your medicine packaging showing the expiry date and details.",
    },
    {
        icon: Scan,
        step: "02",
        title: "AI Analysis",
        description: "Our AI instantly extracts medicine details, verifies expiry, and checks packaging integrity.",
    },
    {
        icon: CheckCircle,
        step: "03",
        title: "Validation & Scoring",
        description: "Get a safety score and see if your medicine qualifies for donation.",
    },
    {
        icon: Truck,
        step: "04",
        title: "NGO Matching",
        description: "We match your donation with the right NGO based on medicine type and urgency.",
    },
];

const HowItWorksSection = () => {
    return (
        <section className="py-20 bg-background">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                        How It <span className="text-gradient">Works</span>
                    </h2>
                    <p className="text-muted-foreground text-lg">
                        Our smart platform makes medicine donation safe, simple, and impactful in just four easy steps.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step, index) => (
                        <div
                            key={step.step}
                            className="relative group animate-slide-up"
                            style={{ animationDelay: `${index * 0.15}s` }}
                        >
                            {/* Connector line */}
                            {index < steps.length - 1 && (
                                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/30 to-transparent" />
                            )}

                            <div className="bg-card rounded-2xl p-6 border border-border shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center shadow-md group-hover:shadow-glow transition-shadow">
                                        <step.icon className="w-7 h-7 text-primary-foreground" />
                                    </div>
                                    <span className="font-display text-4xl font-bold text-muted-foreground/30">
                                        {step.step}
                                    </span>
                                </div>
                                <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                                    {step.title}
                                </h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorksSection;
