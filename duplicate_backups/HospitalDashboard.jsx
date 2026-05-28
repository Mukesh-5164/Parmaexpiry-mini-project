import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { donationService } from "@/services/DonationService";
import { authService } from "@/services/AuthService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, CheckCircle, Clock } from "lucide-react";

// For real AI integration, replacing the mock Upload page
const HospitalDashboard = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [medicines, setMedicines] = useState([]);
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

    useEffect(() => {
        if (!authService.isAuthenticated() || authService.getRole() !== 'hospital') {
            navigate("/auth");
            return;
        }
        loadMedicines();
    }, []);

    const loadMedicines = async () => {
        try {
            const data = await donationService.getHospitalMedicines();
            setMedicines(data);
        } catch (error) {
            toast({ title: "Failed to load medicines", description: error.message, variant: "destructive" });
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
            loadMedicines();
            setForm({ ...form, medicine_name: "", batch_number: "", quantity: "" });
        } catch (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    };

    const renderExpiryBadge = (category) => {
        if (category === 'expired') return <span className="flex items-center text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full"><ShieldAlert className="w-3 h-3 mr-1" /> Expired</span>;
        if (category === 'near_expiry') return <span className="flex items-center text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full"><Clock className="w-3 h-3 mr-1" /> Near Expiry</span>;
        return <span className="flex items-center text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full"><CheckCircle className="w-3 h-3 mr-1" /> Safe</span>;
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-muted/30 p-4 md:p-8">
                <div className="max-w-6xl mx-auto space-y-6">
                    <h1 className="text-3xl font-bold font-display text-foreground">Hospital Dashboard</h1>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Add Medicine Form */}
                        <div className="md:col-span-1 bg-card rounded-xl p-6 shadow-sm border border-border">
                            <h2 className="text-xl font-semibold mb-4">Donate Medicine</h2>
                            <form onSubmit={handleUploadMedicine} className="space-y-4">
                                <div><Label>Medicine Name</Label><Input name="medicine_name" required value={form.medicine_name} onChange={handleChange} /></div>
                                <div><Label>Batch Number</Label><Input name="batch_number" required value={form.batch_number} onChange={handleChange} /></div>
                                <div><Label>Manufacture Date</Label><Input type="date" name="manufacture_date" required value={form.manufacture_date} onChange={handleChange} /></div>
                                <div><Label>Expiry Date</Label><Input type="date" name="expiry_date" required value={form.expiry_date} onChange={handleChange} /></div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div><Label>Quantity</Label><Input type="number" name="quantity" required value={form.quantity} onChange={handleChange} /></div>
                                    <div>
                                        <Label>Unit Type</Label>
                                        <select name="unit_type" value={form.unit_type} onChange={handleChange} className="w-full border rounded-md p-2 mt-1 bg-background text-sm">
                                            <option value="strip">Strip</option>
                                            <option value="bottle">Bottle</option>
                                            <option value="vial">Vial</option>
                                            <option value="box">Box</option>
                                        </select>
                                    </div>
                                </div>
                                {form.unit_type === 'strip' && (
                                    <div><Label>Tablets per Strip</Label><Input type="number" name="tablets_per_strip" required value={form.tablets_per_strip} onChange={handleChange} /></div>
                                )}

                                <Button type="submit" className="w-full mt-4">Add Medicine</Button>
                            </form>
                        </div>

                        {/* List of Donated Medicines */}
                        <div className="md:col-span-2 bg-card rounded-xl p-6 shadow-sm border border-border">
                            <h2 className="text-xl font-semibold mb-4">Your Donated Medicines</h2>
                            {loading ? <p>Loading...</p> : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                                            <tr>
                                                <th className="px-4 py-3 rounded-tl-lg">Medicine</th>
                                                <th className="px-4 py-3">Batch</th>
                                                <th className="px-4 py-3">Expiry</th>
                                                <th className="px-4 py-3">Qty</th>
                                                <th className="px-4 py-3">Status</th>
                                                <th className="px-4 py-3 rounded-tr-lg">Category</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {medicines.map(med => (
                                                <tr key={med.id} className="border-b last:border-0 hover:bg-muted/20">
                                                    <td className="px-4 py-3 font-medium text-foreground">{med.medicine_name}</td>
                                                    <td className="px-4 py-3 text-muted-foreground">{med.batch_number}</td>
                                                    <td className="px-4 py-3 text-muted-foreground">{new Date(med.expiry_date).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3">{med.quantity} {med.unit_type}(s)</td>
                                                    <td className="px-4 py-3 capitalize">{med.status}</td>
                                                    <td className="px-4 py-3">{renderExpiryBadge(med.expiry_category)}</td>
                                                </tr>
                                            ))}
                                            {medicines.length === 0 && (
                                                <tr><td colSpan="6" className="text-center py-8 text-muted-foreground">No medicines donated yet.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default HospitalDashboard;
