import { useLocation, useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import {
    CheckCircle,
    XCircle,
    AlertTriangle,
    ArrowRight,
    Calendar,
    Package,
    Hash,
    Shield,
    Clock,
    Pill
} from "lucide-react";

// Simulated analysis results
const generateMockAnalysis = () => {
    const medicines = [
        "Paracetamol 500mg",
        "Amoxicillin 250mg",
        "Ibuprofen 400mg",
        "Cetirizine 10mg",
        "Omeprazole 20mg",
    ];

    const randomMedicine = medicines[Math.floor(Math.random() * medicines.length)];
    const batchNumber = `BTH${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Random expiry: 70% valid, 30% expired
    const isExpired = Math.random() < 0.3;
    const daysUntilExpiry = isExpired
        ? -Math.floor(Math.random() * 180)
        : Math.floor(Math.random() * 365) + 30;

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysUntilExpiry);

    const mfgDate = new Date();
    mfgDate.setFullYear(mfgDate.getFullYear() - 2);

    const safetyScore = isExpired ? 0 : Math.min(100, Math.floor((daysUntilExpiry / 365) * 100) + 20);

    return {
        medicineName: randomMedicine,
        batchNumber,
        expiryDate: expiryDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        manufacturingDate: mfgDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        isExpired,
        daysUntilExpiry,
        safetyScore,
        packagingStatus: Math.random() > 0.1 ? "intact" : "damaged",
        isValidForDonation: !isExpired && safetyScore >= 30,
    };
};

const AnalysisResultPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [analysis, setAnalysis] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const imageUrl = location.state?.imageUrl;

    useEffect(() => {
        if (!imageUrl) {
            navigate("/upload");
            return;
        }

        // Simulate analysis delay
        const timer = setTimeout(() => {
            setAnalysis(generateMockAnalysis());
            setIsLoading(false);
        }, 1500);

        return () => clearTimeout(timer);
    }, [imageUrl, navigate]);

    const getSafetyColor = (score) => {
        if (score >= 70) return "text-success";
        if (score >= 40) return "text-warning";
        return "text-destructive";
    };

    const getSafetyBgColor = (score) => {
        if (score >= 70) return "bg-success";
        if (score >= 40) return "bg-warning";
        return "bg-destructive";
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 gradient-hero flex items-center justify-center">
                    <div className="text-center space-y-4 animate-fade-in">
                        <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto shadow-glow animate-pulse">
                            <Pill className="w-10 h-10 text-primary-foreground" />
                        </div>
                        <h2 className="font-display text-2xl font-bold text-foreground">Analyzing Medicine...</h2>
                        <p className="text-muted-foreground">Extracting details and verifying safety</p>
                        <div className="w-48 h-2 bg-muted rounded-full mx-auto overflow-hidden">
                            <div className="h-full gradient-primary rounded-full animate-progress" />
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 gradient-hero py-12">
                <div className="container mx-auto px-4 max-w-4xl">
                    <div className="text-center mb-8 animate-fade-in">
                        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Analysis Results
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            Here's what we found from your medicine image
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Image Preview */}
                        <div className="bg-card rounded-2xl border border-border shadow-lg p-6 animate-slide-up">
                            <h3 className="font-display font-semibold text-foreground mb-4">Uploaded Image</h3>
                            <img
                                src={imageUrl}
                                alt="Medicine"
                                className="w-full rounded-xl shadow-md"
                            />
                        </div>

                        {/* Analysis Details */}
                        <div className="space-y-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
                            {/* Status Card */}
                            <div className={`rounded-2xl p-6 border shadow-lg ${analysis?.isValidForDonation
                                    ? "bg-success/10 border-success/20"
                                    : "bg-destructive/10 border-destructive/20"
                                }`}>
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${analysis?.isValidForDonation ? "gradient-success" : "gradient-danger"
                                        }`}>
                                        {analysis?.isValidForDonation ? (
                                            <CheckCircle className="w-7 h-7 text-success-foreground" />
                                        ) : (
                                            <XCircle className="w-7 h-7 text-destructive-foreground" />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className={`font-display text-xl font-bold ${analysis?.isValidForDonation ? "text-success" : "text-destructive"
                                            }`}>
                                            {analysis?.isValidForDonation ? "Safe to Donate" : "Not Accepted"}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {analysis?.isValidForDonation
                                                ? "This medicine meets our donation criteria"
                                                : analysis?.isExpired
                                                    ? "This medicine has expired"
                                                    : "This medicine doesn't meet safety requirements"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Extracted Details */}
                            <div className="bg-card rounded-2xl border border-border shadow-lg p-6">
                                <h3 className="font-display font-semibold text-foreground mb-4">Extracted Details</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                            <Pill className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Medicine Name</p>
                                            <p className="font-medium text-foreground">{analysis?.medicineName}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                            <Hash className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Batch Number</p>
                                            <p className="font-medium text-foreground">{analysis?.batchNumber}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${analysis?.isExpired ? "bg-destructive/10" : "bg-success/10"
                                            }`}>
                                            <Calendar className={`w-5 h-5 ${analysis?.isExpired ? "text-destructive" : "text-success"}`} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Expiry Date</p>
                                            <p className={`font-medium ${analysis?.isExpired ? "text-destructive" : "text-foreground"}`}>
                                                {analysis?.expiryDate}
                                                {analysis?.isExpired && " (Expired)"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                                            <Clock className="w-5 h-5 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Manufacturing Date</p>
                                            <p className="font-medium text-foreground">{analysis?.manufacturingDate}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${analysis?.packagingStatus === "intact" ? "bg-success/10" : "bg-warning/10"
                                            }`}>
                                            <Package className={`w-5 h-5 ${analysis?.packagingStatus === "intact" ? "text-success" : "text-warning"
                                                }`} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Packaging Status</p>
                                            <p className="font-medium text-foreground capitalize">{analysis?.packagingStatus}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Safety Score */}
                            <div className="bg-card rounded-2xl border border-border shadow-lg p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-display font-semibold text-foreground flex items-center gap-2">
                                        <Shield className="w-5 h-5 text-primary" />
                                        Safety Score
                                    </h3>
                                    <span className={`text-3xl font-bold ${getSafetyColor(analysis?.safetyScore || 0)}`}>
                                        {analysis?.safetyScore}%
                                    </span>
                                </div>
                                <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ${getSafetyBgColor(analysis?.safetyScore || 0)}`}
                                        style={{ width: `${analysis?.safetyScore}%` }}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Based on remaining shelf life and packaging condition
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
                        {analysis?.isValidForDonation ? (
                            <Button asChild variant="hero" size="xl">
                                <Link to="/donate" state={{ analysis, imageUrl }}>
                                    Proceed to Donate
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                            </Button>
                        ) : (
                            <Button asChild variant="outline" size="xl">
                                <Link to="/upload">
                                    Try Another Medicine
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                            </Button>
                        )}
                        <Button asChild variant="glass" size="lg">
                            <Link to="/">Back to Home</Link>
                        </Button>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default AnalysisResultPage;
