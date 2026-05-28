import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import {
    Upload,
    Scan,
    CheckCircle,
    Truck,
    ArrowRight,
    Camera,
    FileSearch,
    ShieldCheck,
    Building2,
    Heart
} from "lucide-react";

const steps = [
    {
        icon: Camera,
        step: "Step 1",
        title: "Capture Medicine Image",
        description: "Take a clear photo of your medicine packaging, ensuring the expiry date, medicine name, and batch number are visible.",
        tips: [
            "Use good lighting without glare",
            "Keep the packaging flat and in focus",
            "Include all text labels",
        ],
    },
    {
        icon: Upload,
        step: "Step 2",
        title: "Upload to Platform",
        description: "Upload your image to our secure platform. We accept JPEG, PNG, and WebP formats up to 10MB.",
        tips: [
            "Drag and drop or click to browse",
            "Preview before submitting",
            "Multiple medicines? Upload separately",
        ],
    },
    {
        icon: FileSearch,
        step: "Step 3",
        title: "AI-Powered Analysis",
        description: "Our advanced OCR technology extracts medicine details including name, batch number, manufacturing date, and expiry date.",
        tips: [
            "Instant text extraction",
            "Date format recognition",
            "Quality validation",
        ],
    },
    {
        icon: ShieldCheck,
        step: "Step 4",
        title: "Safety Verification",
        description: "We verify the medicine is safe for donation by checking expiry status, packaging integrity, and calculating a safety score.",
        tips: [
            "Expiry date validation",
            "Packaging integrity check",
            "Safety score calculation",
        ],
    },
    {
        icon: Building2,
        step: "Step 5",
        title: "NGO Matching",
        description: "Based on medicine type and location, we match your donation with the most suitable NGO partner.",
        tips: [
            "Location-based matching",
            "Medicine type consideration",
            "Urgency prioritization",
        ],
    },
    {
        icon: Heart,
        step: "Step 6",
        title: "Make an Impact",
        description: "Complete the donation form, and your medicine will be on its way to help someone in need.",
        tips: [
            "Easy pickup arrangement",
            "Track your impact",
            "Receive confirmation",
        ],
    },
];

const HowItWorksPage = () => {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
                {/* Hero Section */}
                <section className="gradient-hero py-16 md:py-20">
                    <div className="container mx-auto px-4 text-center">
                        <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6 animate-fade-in">
                            How <span className="text-gradient">MediShare</span> Works
                        </h1>
                        <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-8 animate-slide-up">
                            Our smart platform makes medicine donation safe, simple, and impactful. Here's how you can turn your unused medicines into hope.
                        </p>
                        <Button asChild variant="hero" size="xl" className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
                            <Link to="/upload">
                                Start Donating Now
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </Button>
                    </div>
                </section>

                {/* Steps Section */}
                <section className="py-16 md:py-20 bg-background">
                    <div className="container mx-auto px-4">
                        <div className="max-w-4xl mx-auto">
                            {steps.map((step, index) => (
                                <div
                                    key={step.step}
                                    className="relative animate-slide-up"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    {/* Connector Line */}
                                    {index < steps.length - 1 && (
                                        <div className="absolute left-7 top-20 w-0.5 h-[calc(100%-5rem)] bg-gradient-to-b from-primary to-primary/20" />
                                    )}

                                    <div className="flex gap-6 mb-12">
                                        {/* Step Number */}
                                        <div className="flex-shrink-0">
                                            <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center shadow-glow">
                                                <step.icon className="w-7 h-7 text-primary-foreground" />
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 bg-card rounded-2xl border border-border shadow-md p-6 hover:shadow-lg transition-shadow">
                                            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                                                {step.step}
                                            </span>
                                            <h3 className="font-display text-xl font-bold text-foreground mt-1 mb-2">
                                                {step.title}
                                            </h3>
                                            <p className="text-muted-foreground mb-4">{step.description}</p>

                                            <div className="bg-accent/50 rounded-xl p-4">
                                                <p className="text-sm font-medium text-foreground mb-2">Pro Tips:</p>
                                                <ul className="space-y-1">
                                                    {step.tips.map((tip, tipIndex) => (
                                                        <li key={tipIndex} className="text-sm text-muted-foreground flex items-start gap-2">
                                                            <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                                            {tip}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="py-16 md:py-20 gradient-hero">
                    <div className="container mx-auto px-4">
                        <div className="text-center mb-12">
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                                Frequently Asked Questions
                            </h2>
                            <p className="text-muted-foreground text-lg">
                                Got questions? We've got answers.
                            </p>
                        </div>

                        <div className="max-w-3xl mx-auto grid gap-4">
                            {[
                                {
                                    q: "What types of medicines can I donate?",
                                    a: "You can donate any unexpired, properly sealed medicines including tablets, capsules, syrups, and topical medications. We cannot accept controlled substances or opened packages.",
                                },
                                {
                                    q: "How do I know if my medicine is safe to donate?",
                                    a: "Our AI system analyzes your medicine image to check the expiry date, packaging integrity, and calculates a safety score. Medicines must have at least 3 months until expiry to qualify.",
                                },
                                {
                                    q: "Who receives my donated medicines?",
                                    a: "Your medicines go to verified NGO partners who distribute them to underserved communities, clinics, and individuals who cannot afford essential medications.",
                                },
                                {
                                    q: "Is my personal information secure?",
                                    a: "Absolutely. We use industry-standard encryption and never share your personal information with third parties without consent.",
                                },
                            ].map((faq, index) => (
                                <div
                                    key={index}
                                    className="bg-card rounded-xl border border-border p-6 shadow-md animate-fade-in"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <h4 className="font-display font-semibold text-foreground mb-2">{faq.q}</h4>
                                    <p className="text-muted-foreground text-sm">{faq.a}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-16 md:py-20 bg-card">
                    <div className="container mx-auto px-4 text-center">
                        <div className="max-w-2xl mx-auto">
                            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-glow animate-float">
                                <Heart className="w-8 h-8 text-primary-foreground" />
                            </div>
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                                Ready to Make a Difference?
                            </h2>
                            <p className="text-muted-foreground text-lg mb-8">
                                Your unused medicines could be the lifeline someone desperately needs.
                            </p>
                            <Button asChild variant="hero" size="xl">
                                <Link to="/upload">
                                    Start Your Donation
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
};

export default HowItWorksPage;
