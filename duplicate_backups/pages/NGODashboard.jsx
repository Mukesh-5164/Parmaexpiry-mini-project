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
import { Search } from "lucide-react";

const NGODashboard = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [availableMedicines, setAvailableMedicines] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState({
        medicine_name: "",
        requested_quantity: ""
    });

    useEffect(() => {
        if (!authService.isAuthenticated() || authService.getRole() !== 'ngo') {
            navigate("/auth");
            return;
        }
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const [medsData, reqsData] = await Promise.all([
                donationService.getAvailableMedicines(),
                donationService.getNgoRequests()
            ]);
            setAvailableMedicines(medsData);
            setRequests(reqsData);
        } catch (error) {
            toast({ title: "Failed to load dashboard", description: error.message, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleCreateRequest = async (e) => {
        e.preventDefault();
        try {
            const res = await donationService.createRequest(form.medicine_name, form.requested_quantity);
            toast({
                title: "Request Processed via Allocation Engine",
                description: res.allocation_details?.message || "Success"
            });
            loadDashboardData();
            setForm({ medicine_name: "", requested_quantity: "" });
        } catch (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-muted/30 p-4 md:p-8">
                <div className="max-w-6xl mx-auto space-y-6">
                    <h1 className="text-3xl font-bold font-display text-foreground">NGO Dashboard</h1>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Make a Request */}
                        <div className="md:col-span-1 bg-card rounded-xl p-6 shadow-sm border border-border">
                            <h2 className="text-xl font-semibold mb-4">Request Medicine</h2>
                            <form onSubmit={handleCreateRequest} className="space-y-4">
                                <div>
                                    <Label>Medicine Name</Label>
                                    <div className="relative mt-1">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input name="medicine_name" required value={form.medicine_name} onChange={handleChange} className="pl-10" placeholder="e.g. Paracetamol" />
                                    </div>
                                </div>
                                <div>
                                    <Label>Quantity Required</Label>
                                    <Input type="number" name="requested_quantity" required value={form.requested_quantity} onChange={handleChange} />
                                </div>
                                <Button type="submit" variant="hero" className="w-full mt-4 flex items-center gap-2">
                                    Submit Request
                                </Button>
                            </form>
                        </div>

                        {/* Recent Requests */}
                        <div className="md:col-span-2 bg-card rounded-xl p-6 shadow-sm border border-border">
                            <h2 className="text-xl font-semibold mb-4">Your Recent Requests</h2>
                            {loading ? <p>Loading...</p> : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                                            <tr>
                                                <th className="px-4 py-3 rounded-tl-lg">Medicine</th>
                                                <th className="px-4 py-3">Requested</th>
                                                <th className="px-4 py-3">Fulfilled</th>
                                                <th className="px-4 py-3 rounded-tr-lg">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {requests.map(req => (
                                                <tr key={req.id} className="border-b last:border-0 hover:bg-muted/20">
                                                    <td className="px-4 py-3 font-medium text-foreground">{req.medicine_name}</td>
                                                    <td className="px-4 py-3 text-muted-foreground">{req.requested_quantity}</td>
                                                    <td className="px-4 py-3 text-primary font-medium">{req.fulfilled_quantity}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${req.status === 'fulfilled' ? 'bg-green-100 text-green-800' :
                                                                req.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-blue-100 text-blue-800'
                                                            }`}>
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                            {requests.length === 0 && (
                                                <tr><td colSpan="4" className="text-center py-8 text-muted-foreground">No requests made yet.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Available Medicines List */}
                    <div className="bg-card rounded-xl p-6 shadow-sm border border-border mt-8">
                        <h2 className="text-xl font-semibold mb-4 text-foreground">Live Medicine Supply</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {availableMedicines.map(med => (
                                <div key={med.id} className="border rounded-lg p-4 bg-muted/10 hover:border-primary/50 transition-colors">
                                    <h3 className="font-semibold text-lg">{med.medicine_name}</h3>
                                    <p className="text-sm text-muted-foreground">Donated by: {med.hospital_name}</p>
                                    <div className="mt-3 flex justify-between items-center">
                                        <span className="text-primary font-medium">{med.quantity} {med.unit_type}(s)</span>
                                        <span className={`text-xs px-2 py-1 rounded-full ${med.expiry_category === 'near_expiry' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                            {med.expiry_category.replace('_', ' ').toUpperCase()}
                                        </span>
                                    </div>
                                    <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => setForm({ medicine_name: med.medicine_name, requested_quantity: med.quantity })}>
                                        Select for Request
                                    </Button>
                                </div>
                            ))}
                            {availableMedicines.length === 0 && (
                                <div className="col-span-full py-8 text-center text-muted-foreground">No medicines available in the network currently.</div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default NGODashboard;
