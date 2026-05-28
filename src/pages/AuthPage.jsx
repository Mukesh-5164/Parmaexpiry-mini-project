import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "@/services/AuthService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Activity, ShieldCheck, HeartPulse } from "lucide-react";
import { motion } from "framer-motion";

const AuthPage = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        role: "hospital",
        name: "",
        address: "",
        latitude: "",
        longitude: "",
        contact_number: "",
        specialization: ""
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            let data;
            if (isLogin) {
                data = await authService.login(formData.email, formData.password);
            } else {
                data = await authService.register(formData);
            }

            toast({
                title: "Welcome to MedCycle",
                description: `Successfully authenticated as ${data.role}`,
            });

            if (data.role === 'hospital') navigate("/hospital-dashboard");
            else if (data.role === 'ngo') navigate("/ngo-dashboard");
            else if (data.role === 'admin') navigate("/admin-dashboard");

        } catch (error) {
            toast({
                title: "Authentication Failed",
                description: error.message,
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex">
            {/* Left Side: Branding / Showcase */}
            <div className="hidden lg:flex flex-1 relative bg-primary items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-accent/90" />

                {/* Decorative circles */}
                <div className="absolute top-10 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />

                <div className="relative z-10 text-white max-w-xl px-12">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                        <Link to="/" className="inline-flex items-center gap-3 mb-12 hover:opacity-80 transition-opacity">
                            <Activity className="h-10 w-10 text-white" />
                            <span className="text-3xl font-black tracking-tight">MedCycle</span>
                        </Link>

                        <h1 className="text-5xl font-extrabold mb-6 leading-tight">
                            Redistribute Hope.<br />Eliminate Waste.
                        </h1>
                        <p className="text-xl text-primary-foreground/80 mb-12 leading-relaxed">
                            Join the verified network connecting surplus hospital inventory with the NGOs and beneficiaries who need them the most.
                        </p>

                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-white/10 rounded-xl">
                                    <ShieldCheck className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Blockchain Verified</h3>
                                    <p className="text-primary-foreground/70 text-sm">Every donation is tracked immutably.</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-white/10 rounded-xl">
                                    <HeartPulse className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Earn CSR Credits</h3>
                                    <p className="text-primary-foreground/70 text-sm">Hospitals receive automated tax benefit reports.</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side: Auth Form */}
            <div className="flex-1 flex flex-col justify-center px-4 sm:px-12 lg:px-24 xl:px-32 bg-white relative">
                {/* Mobile Header fallback */}
                <div className="lg:hidden absolute top-6 left-6">
                    <Link to="/" className="flex items-center gap-2">
                        <Activity className="h-6 w-6 text-primary" />
                        <span className="text-xl font-bold text-primary">MedCycle</span>
                    </Link>
                </div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
                    className="w-full max-w-md mx-auto"
                >
                    <div className="mb-10">
                        <h2 className="text-3xl font-extrabold text-neutral-900 mb-2">
                            {isLogin ? "Welcome Back" : "Create your account"}
                        </h2>
                        <p className="text-neutral-500">
                            {isLogin ? "Sign in to access your dashboard" : "Join the network to start making an impact"}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="email" className="text-neutral-700">Email Address</Label>
                                <Input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50 focus-visible:ring-primary" placeholder="Enter your email" />
                            </div>
                            <div>
                                <Label htmlFor="password" className="text-neutral-700">Password</Label>
                                <Input id="password" name="password" type="password" required value={formData.password} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50 focus-visible:ring-primary" placeholder="••••••••" />
                            </div>

                            {!isLogin && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 pt-2">
                                    <div>
                                        <Label className="text-neutral-700">Account Type</Label>
                                        <select name="role" value={formData.role} onChange={handleChange} className="w-full h-12 px-3 border border-input bg-neutral-50 rounded-md mt-1.5 focus:outline-none focus:ring-2 focus:ring-primary">
                                            <option value="hospital">Hospital / Pharmacy</option>
                                            <option value="ngo">NGO</option>
                                        </select>
                                    </div>
                                    <div>
                                        <Label className="text-neutral-700">Organization Name</Label>
                                        <Input name="name" required value={formData.name} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50" />
                                    </div>
                                    <div>
                                        <Label className="text-neutral-700">Address</Label>
                                        <Input name="address" required value={formData.address} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50" />
                                    </div>
                                    <div>
                                        <Label className="text-neutral-700">Contact Number</Label>
                                        <Input name="contact_number" required value={formData.contact_number} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-neutral-700">Latitude</Label>
                                            <Input name="latitude" type="number" step="any" required value={formData.latitude} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50" />
                                        </div>
                                        <div>
                                            <Label className="text-neutral-700">Longitude</Label>
                                            <Input name="longitude" type="number" step="any" required value={formData.longitude} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50" />
                                        </div>
                                    </div>
                                    {formData.role === 'ngo' && (
                                        <div>
                                            <Label className="text-neutral-700">NGO Specialization</Label>
                                            <Input name="specialization" value={formData.specialization} onChange={handleChange} className="mt-1.5 h-12 bg-neutral-50" placeholder="e.g. Rural Healthcare" />
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </div>

                        <Button type="submit" className="w-full h-12 text-base font-semibold mt-8 shadow-lg shadow-primary/25" disabled={loading}>
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...
                                </span>
                            ) : (isLogin ? "Sign In" : "Create Account")}
                        </Button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-neutral-500">
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <button type="button" onClick={() => setIsLogin(!isLogin)} className="font-semibold text-primary hover:text-accent transition-colors">
                                {isLogin ? "Sign up" : "Sign in"}
                            </button>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default AuthPage;
