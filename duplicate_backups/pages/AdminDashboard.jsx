import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { donationService } from "@/services/DonationService";
import { authService } from "@/services/AuthService";
import { useToast } from "@/hooks/use-toast";
import { Package, Users, Heart } from "lucide-react";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [stats, setStats] = useState({ total_tablets_donated: 0, total_patients_served: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authService.isAuthenticated() || authService.getRole() !== 'admin') {
            navigate("/auth");
            return;
        }

        const loadStats = async () => {
            try {
                const data = await donationService.getAdminStats();
                setStats(data);
            } catch (error) {
                toast({ title: "Failed to load stats", description: error.message, variant: "destructive" });
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, []);

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-muted/30 p-4 md:p-8">
                <div className="max-w-6xl mx-auto space-y-6">
                    <h1 className="text-3xl font-bold font-display text-foreground">Admin Control Center</h1>

                    <div className="grid md:grid-cols-3 gap-6 pt-4">
                        <div className="bg-gradient-primary rounded-2xl p-6 text-primary-foreground shadow-lg flex items-center justify-between">
                            <div>
                                <p className="text-primary-foreground/80 font-medium">Total Tablets Donated</p>
                                <h3 className="text-4xl font-bold mt-2">{stats.total_tablets_donated || 0}</h3>
                            </div>
                            <Package className="w-12 h-12 opacity-50" />
                        </div>

                        <div className="bg-gradient-success rounded-2xl p-6 text-success-foreground shadow-lg flex items-center justify-between">
                            <div>
                                <p className="text-success-foreground/80 font-medium">Patients Served</p>
                                <h3 className="text-4xl font-bold mt-2">{stats.total_patients_served || 0}</h3>
                            </div>
                            <Users className="w-12 h-12 opacity-50" />
                        </div>

                        <div className="bg-card border-border rounded-2xl p-6 shadow-lg flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground font-medium">System Impact</p>
                                <h3 className="text-2xl font-bold mt-2 text-primary flex items-center gap-2">
                                    Active <Heart className="w-5 h-5" />
                                </h3>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                <Heart className="w-6 h-6 text-primary animate-pulse-slow" />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default AdminDashboard;
