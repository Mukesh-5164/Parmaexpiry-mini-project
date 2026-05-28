import { useLocation, useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { donationService } from "@/services/DonationService";
import { authService } from "@/services/AuthService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    ArrowRight,
    User,
    Mail,
    Phone,
    MapPin,
    Package,
    Building2,
    Heart
} from "lucide-react";

const mockNGOs = [
    {
        id: "1",
        name: "HealthCare Foundation",
        location: "Downtown Medical Center",
        specialization: "General Medicines",
        distance: "2.3 km",
    },
    {
        id: "2",
        name: "MediAid Trust",
        location: "Community Health Hub",
        specialization: "Pediatric Care",
        distance: "4.1 km",
    },
    {
        id: "3",
        name: "PharmaHope NGO",
        location: "East Side Clinic",
        specialization: "Chronic Care",
        distance: "5.8 km",
    },
];

const DonationFormPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [ngos, setNgos] = useState([]);
    const [selectedNGO, setSelectedNGO] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingNgos, setIsLoadingNgos] = useState(true);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        medicineName: location.state?.analysis?.medicineName || "",
        manufactureDate: location.state?.analysis?.manufacturingDate ? new Date(location.state.analysis.manufacturingDate).toISOString().split('T')[0] : "",
        expiryDate: location.state?.analysis?.expiryDate ? new Date(location.state.analysis.expiryDate).toISOString().split('T')[0] : "",
        quantity: "1",
        condition: "Sealed and unused",
        notes: "",
    });

    useEffect(() => {
        const fetchNgos = async () => {
            try {
                const data = await authService.fetchNgos();
                setNgos(data);
            } catch (error) {
                console.error("Failed to fetch NGOs:", error);
            } finally {
                setIsLoadingNgos(false);
            }
        };
        fetchNgos();
    }, []);

    const analysis = location.state?.analysis;
    const imageUrl = location.state?.imageUrl;

    const handleInputChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedNGO) return;

        setIsSubmitting(true);

        const selectedNGOData = ngos.find(ngo => ngo.id === selectedNGO);

        const donationData = {
            ngoId: selectedNGO,
            ngoName: selectedNGOData?.name,
            donorName: formData.fullName,
            medicine_name: formData.medicineName || analysis?.medicineName,
            quantity: parseInt(formData.quantity, 10),
            batch_number: analysis?.batchNumber || "UNKWN",
            manufacture_date: formData.manufactureDate ? new Date(formData.manufactureDate).toISOString() : (analysis?.manufacturingDate ? new Date(analysis.manufacturingDate).toISOString() : new Date().toISOString()),
            expiry_date: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : (analysis?.expiryDate ? new Date(analysis.expiryDate).toISOString() : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()),
            unit_type: "strip",
            tablets_per_strip: 10
        };

        try {
            await donationService.addMedicine(donationData);
            navigate("/success", {
                state: {
                    ngoName: selectedNGOData?.name,
                    medicineName: donationData.medicine_name,
                },
            });
        } catch (error) {
            console.error("Donation failed:", error);
            alert("Failed to submit donation. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!analysis) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 gradient-hero flex items-center justify-center">
                    <div className="text-center space-y-4">
                        <h2 className="font-display text-2xl font-bold text-foreground">No Analysis Data</h2>
                        <p className="text-muted-foreground">Please analyze a medicine first</p>
                        <Button asChild variant="hero">
                            <Link to="/upload">Upload Medicine</Link>
                        </Button>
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
                            Complete Your Donation
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            Fill in your details and select an NGO to receive your medicine
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Medicine Summary */}
                            <div className="bg-card rounded-2xl border border-border shadow-lg p-6 animate-slide-up">
                                <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                                    <Package className="w-5 h-5 text-primary" />
                                    Medicine Details
                                </h3>
                                <div className="flex gap-4">
                                    <img
                                        src={imageUrl}
                                        alt="Medicine"
                                        className="w-24 h-24 rounded-xl object-cover shadow-md"
                                    />
                                    <div className="space-y-1 flex-1">
                                        <div className="mb-2">
                                            <Label htmlFor="medicineName">Medicine Name (Confirm or Edit)</Label>
                                            <Input
                                                id="medicineName"
                                                name="medicineName"
                                                value={formData.medicineName}
                                                onChange={handleInputChange}
                                                className="h-8 text-sm font-medium"
                                            />
                                        </div>
                                        <p className="text-sm text-muted-foreground">Batch: {analysis.batchNumber}</p>
                                        <p className="text-sm text-muted-foreground">Expires: {analysis.expiryDate}</p>
                                        <div className="flex items-center gap-1 text-success text-sm">
                                            <Heart className="w-4 h-4" />
                                            Safe to Donate
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="manufactureDate">Manufacture Date</Label>
                                        <Input
                                            id="manufactureDate"
                                            name="manufactureDate"
                                            type="date"
                                            value={formData.manufactureDate}
                                            onChange={handleInputChange}
                                            className="h-8 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="expiryDate">Expiry Date</Label>
                                        <Input
                                            id="expiryDate"
                                            name="expiryDate"
                                            type="date"
                                            value={formData.expiryDate}
                                            onChange={handleInputChange}
                                            className="h-8 text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 space-y-3">
                                    <div>
                                        <Label htmlFor="quantity">Quantity</Label>
                                        <Input
                                            id="quantity"
                                            name="quantity"
                                            type="number"
                                            min="1"
                                            max="100"
                                            value={formData.quantity}
                                            onChange={handleInputChange}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="condition">Condition</Label>
                                        <select
                                            id="condition"
                                            name="condition"
                                            value={formData.condition}
                                            onChange={handleInputChange}
                                            className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
                                        >
                                            <option>Sealed and unused</option>
                                            <option>Opened but complete</option>
                                            <option>Partially used</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Donor Details */}
                            <div className="bg-card rounded-2xl border border-border shadow-lg p-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
                                <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary" />
                                    Your Details
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="fullName">Full Name *</Label>
                                        <div className="relative mt-1">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="fullName"
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleInputChange}
                                                placeholder="John Doe"
                                                required
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Email Address *</Label>
                                        <div className="relative mt-1">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                placeholder="john@example.com"
                                                required
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="phone">Phone Number *</Label>
                                        <div className="relative mt-1">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                                placeholder="+1 (555) 123-4567"
                                                required
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="address">Pickup Address *</Label>
                                        <div className="relative mt-1">
                                            <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                            <Textarea
                                                id="address"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleInputChange}
                                                placeholder="123 Main Street, City, State"
                                                required
                                                className="pl-10 min-h-[80px]"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* NGO Selection */}
                        <div className="bg-card rounded-2xl border border-border shadow-lg p-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
                            <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-primary" />
                                Select NGO Partner
                            </h3>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {isLoadingNgos ? (
                                    <div className="col-span-full py-4 text-center text-muted-foreground italic">Loading NGO partners...</div>
                                ) : ngos.length > 0 ? (
                                    ngos.map((ngo) => (
                                        <button
                                            key={ngo.id}
                                            type="button"
                                            onClick={() => setSelectedNGO(ngo.id)}
                                            className={`text-left p-4 rounded-xl border-2 transition-all duration-200 ${selectedNGO === ngo.id
                                                ? "border-primary bg-primary/5 shadow-md"
                                                : "border-border hover:border-primary/50 hover:bg-muted/50"
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedNGO === ngo.id ? "gradient-primary" : "bg-primary/10"
                                                    }`}>
                                                    <Building2 className={`w-5 h-5 ${selectedNGO === ngo.id ? "text-primary-foreground" : "text-primary"
                                                        }`} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-foreground truncate">{ngo.name}</p>
                                                    <p className="text-xs text-muted-foreground truncate">{ngo.address}</p>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <span className="text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
                                                            {ngo.specialization || "General"}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">Nearby</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="col-span-full py-4 text-center text-muted-foreground italic">No NGO partners available at the moment.</div>
                                )}
                            </div>
                        </div>

                        {/* Additional Notes */}
                        <div className="bg-card rounded-2xl border border-border shadow-lg p-6 animate-slide-up" style={{ animationDelay: "0.3s" }}>
                            <Label htmlFor="notes">Additional Notes (Optional)</Label>
                            <Textarea
                                id="notes"
                                name="notes"
                                value={formData.notes}
                                onChange={handleInputChange}
                                placeholder="Any special instructions or notes for the pickup..."
                                className="mt-2"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-center">
                            <Button
                                type="submit"
                                variant="hero"
                                size="xl"
                                disabled={!selectedNGO || isSubmitting}
                                className="min-w-48"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        Complete Donation
                                        <ArrowRight className="w-5 h-5" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default DonationFormPage;
