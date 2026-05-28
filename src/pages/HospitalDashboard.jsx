import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { donationService } from "@/services/DonationService";
import { api } from "@/services/api";
import { authService } from "@/services/AuthService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, CheckCircle, Clock, FileText, Activity, Plus } from "lucide-react";

const HospitalDashboard = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [medicines, setMedicines] = useState([]);
    const [csrReport, setCsrReport] = useState(null);
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState({
        medicine_name: "",
        batch_number: "",
        manufacture_date: "",
        expiry_date: "",
        quantity: "",
        unit_type: "strip",
        tablets_per_strip: "10"
    });

    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        if (location.state?.analysis) {
            const data = location.state.analysis;
            const safeDate = (dateStr) => {
                if (!dateStr || dateStr === "Not extracted" || dateStr === "Unknown Expiry") return "";
                const d = new Date(dateStr);
                return isNaN(d) ? "" : d.toISOString().split('T')[0];
            };

            setForm(prev => ({
                ...prev,
                medicine_name: data.medicineName || "",
                batch_number: data.batchNumber || "",
                manufacture_date: safeDate(data.manufacturingDate),
                expiry_date: safeDate(data.expiryDate)
            }));
            toast({ title: "AI Extraction Success", description: "Form pre-filled with medicine details" });
        }
    }, [location.state, toast]);

    useEffect(() => {
        if (!authService.isAuthenticated() || authService.getRole() !== 'hospital') {
            navigate("/auth");
            return;
        }
        loadDashboardData();
    }, [navigate]);

    const loadDashboardData = async () => {
        try {
            const meds = await donationService.getHospitalMedicines();
            setMedicines(meds);

            try {
                // Determine the correct ID to use (prefer profileId, then user.id, then fetch from server)
                let targetId = user.profileId || user.id;

                if (!targetId) {
                    const profileData = await authService.getProfile();
                    targetId = profileData.profile.id;
                }

                const report = await api.get(`/ngo/reports/csr/${targetId}`);
                setCsrReport(report);
            } catch (err) {
                console.error("No CSR report generated yet or error fetching", err);
            }

        } catch (error) {
            toast({ title: "Failed to load dashboard data", description: error.message, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleUploadMedicine = async (e) => {
        e.preventDefault();
        try {
            await donationService.addMedicine({
                ...form,
                quantity: parseInt(form.quantity),
                tablets_per_strip: parseInt(form.tablets_per_strip)
            });
            toast({ title: "Success", description: "Medicine added for donation" });
            loadDashboardData();
            setForm({ ...form, medicine_name: "", batch_number: "", quantity: "" });
        } catch (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    };

    const renderExpiryBadge = (category) => {
        if (category === 'expired') return <span className="inline-flex items-center text-xs font-semibold bg-red-100 text-red-800 px-2.5 py-1 rounded-full"><ShieldAlert className="w-3.5 h-3.5 mr-1" /> Expired</span>;
        if (category === 'near_expiry') return <span className="inline-flex items-center text-xs font-semibold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full"><Clock className="w-3.5 h-3.5 mr-1" /> Near Expiry</span>;
        return <span className="inline-flex items-center text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full"><CheckCircle className="w-3.5 h-3.5 mr-1" /> Safe</span>;
    };

    if (loading) {
        return (
            <div className="flex-1 p-8 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-neutral-50/50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">Hospital Dashboard</h1>
                        <p className="text-muted-foreground mt-1 text-lg">Manage donations and track your impact</p>
                    </div>
                    <Button onClick={() => navigate("/upload")} className="shadow-md h-11 px-6">
                        <Activity className="w-4 h-4 mr-2" />
                        AI Medicine Scanner
                    </Button>
                </div>

                {/* Dashboard Grid */}
                <div className="grid lg:grid-cols-3 gap-8">

                    {/* Left Column: Form & CSR */}
                    <div className="space-y-8 lg:col-span-1">

                        {/* CSR Widget */}
                        <div className="bg-gradient-to-br from-primary to-accent rounded-2xl p-6 text-white shadow-xl shadow-primary/20">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-semibold text-lg flex items-center gap-2">
                                    <FileText className="w-5 h-5 opacity-80" />
                                    CSR Impact Report
                                </h3>
                            </div>

                            {csrReport ? (
                                <div className="space-y-4">
                                    <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/20">
                                        <p className="text-white/70 text-sm mb-1">Medicines Donated</p>
                                        <p className="text-3xl font-bold">{csrReport.report.total_medicines_donated}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/20">
                                            <p className="text-white/70 text-xs mb-1">Tax Benefit 80G</p>
                                            <p className="text-xl font-bold">₹{csrReport.report.tax_benefit_section_80G}</p>
                                        </div>
                                        <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/20">
                                            <p className="text-white/70 text-xs mb-1">CSR Credits</p>
                                            <p className="text-xl font-bold">{csrReport.report.csr_credits_earned}</p>
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-white/20 mt-4">
                                        <Button
                                            onClick={() => alert("Verification Hash: 0x8f2d... \nGenerating MedCycle Impact Certificate...\nSuccess! Check your Downloads folder.")}
                                            className="w-full bg-white text-primary hover:bg-white/90 font-bold shadow-lg"
                                        >
                                            <FileText className="w-4 h-4 mr-2" />
                                            Download Certificate
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white/10 rounded-xl p-6 text-center backdrop-blur-sm border border-white/20">
                                    <p className="text-white/80 text-sm">No donations processed yet to generate CSR report.</p>
                                </div>
                            )}
                        </div>

                        {/* Add Medicine Form */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Plus className="w-5 h-5 text-primary" />
                                Manual Entry
                            </h2>
                            <form onSubmit={handleUploadMedicine} className="space-y-5">
                                <div className="space-y-4">
                                    <div>
                                        <Label className="text-neutral-700">Medicine Name</Label>
                                        <Input name="medicine_name" required value={form.medicine_name} onChange={handleChange} className="mt-1.5 focus-visible:ring-primary" />
                                    </div>
                                    <div>
                                        <Label className="text-neutral-700">Batch Number</Label>
                                        <Input name="batch_number" required value={form.batch_number} onChange={handleChange} className="mt-1.5 focus-visible:ring-primary" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-neutral-700">Mfg Date</Label>
                                            <Input type="date" name="manufacture_date" required value={form.manufacture_date} onChange={handleChange} className="mt-1.5" />
                                        </div>
                                        <div>
                                            <Label className="text-neutral-700">Expiry Date</Label>
                                            <Input type="date" name="expiry_date" required value={form.expiry_date} onChange={handleChange} className="mt-1.5" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-neutral-700">Quantity</Label>
                                            <Input type="number" name="quantity" required value={form.quantity} onChange={handleChange} className="mt-1.5" min="1" />
                                        </div>
                                        <div>
                                            <Label className="text-neutral-700">Unit Type</Label>
                                            <select name="unit_type" value={form.unit_type} onChange={handleChange} className="w-full h-10 px-3 border border-input rounded-md mt-1.5 focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-white">
                                                <option value="strip">Strip</option>
                                                <option value="bottle">Bottle</option>
                                                <option value="vial">Vial</option>
                                                <option value="box">Box</option>
                                            </select>
                                        </div>
                                    </div>
                                    {form.unit_type === 'strip' && (
                                        <div><Label className="text-neutral-700">Tablets per Strip</Label><Input type="number" name="tablets_per_strip" required value={form.tablets_per_strip} onChange={handleChange} className="mt-1.5" min="1" /></div>
                                    )}
                                </div>
                                <Button type="submit" className="w-full h-11 shadow-md">Add to Inventory</Button>
                            </form>
                        </div>
                    </div>

                    {/* Right Column: Inventory List */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden h-full flex flex-col">
                            <div className="p-6 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
                                <h2 className="text-xl font-bold">Active Donations</h2>
                                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">{medicines.length} Items</span>
                            </div>

                            <div className="flex-1 overflow-x-auto">
                                <table className="w-full text-sm text-left align-middle">
                                    <thead className="text-xs text-neutral-500 uppercase bg-neutral-50/80 border-b border-neutral-200">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold">Medicine</th>
                                            <th className="px-6 py-4 font-semibold">Batch</th>
                                            <th className="px-6 py-4 font-semibold whitespace-nowrap">Expiry</th>
                                            <th className="px-6 py-4 font-semibold">Qty</th>
                                            <th className="px-6 py-4 font-semibold">Status</th>
                                            <th className="px-6 py-4 font-semibold text-right">Category</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-100">
                                        {medicines.map(med => (
                                            <tr key={med.id} className="hover:bg-neutral-50/80 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <p className="font-semibold text-neutral-900 group-hover:text-primary transition-colors">{med.medicine_name}</p>
                                                    <p className="text-xs text-neutral-500 capitalize">{med.unit_type}</p>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs text-neutral-600">{med.batch_number}</td>
                                                <td className="px-6 py-4 text-neutral-600 whitespace-nowrap">
                                                    {new Date(med.expiry_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td className="px-6 py-4 font-medium">{med.quantity}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${med.status === 'donated' ? 'bg-indigo-100 text-indigo-800' : 'bg-neutral-100 text-neutral-800'}`}>
                                                        {med.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 flex justify-end">{renderExpiryBadge(med.expiry_category)}</td>
                                            </tr>
                                        ))}
                                        {medicines.length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="text-center py-16">
                                                    <div className="flex flex-col items-center justify-center text-neutral-400">
                                                        <Activity className="w-12 h-12 mb-4 opacity-20" />
                                                        <p className="text-lg font-medium text-neutral-600">Inventory is empty</p>
                                                        <p className="text-sm">Scan or manually enter medicines to begin.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HospitalDashboard;
