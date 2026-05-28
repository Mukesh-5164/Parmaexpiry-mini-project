import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { authService } from "@/services/AuthService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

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
                title: "Success",
                description: `Successfully ${isLogin ? "logged in" : "registered"} as ${data.role}`
            });

            // Redirect based on role
            if (data.role === 'hospital') navigate("/hospital-dashboard");
            else if (data.role === 'ngo') navigate("/ngo-dashboard");
            else if (data.role === 'admin') navigate("/admin-dashboard");

        } catch (error) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 gradient-hero flex items-center justify-center p-4">
                <div className="bg-card w-full max-w-md p-8 rounded-2xl shadow-xl border border-border">
                    <h2 className="text-2xl font-bold font-display text-center mb-6">
                        {isLogin ? "Welcome Back" : "Create Account"}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} />
                        </div>
                        <div>
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" name="password" type="password" required value={formData.password} onChange={handleChange} />
                        </div>

                        {!isLogin && (
                            <>
                                <div>
                                    <Label>Account Type</Label>
                                    <select name="role" value={formData.role} onChange={handleChange} className="w-full border rounded-md p-2 mt-1">
                                        <option value="hospital">Hospital / Pharmacy</option>
                                        <option value="ngo">NGO</option>
                                    </select>
                                </div>
                                <div>
                                    <Label>Organization Name</Label>
                                    <Input name="name" required value={formData.name} onChange={handleChange} />
                                </div>
                                <div>
                                    <Label>Address</Label>
                                    <Input name="address" required value={formData.address} onChange={handleChange} />
                                </div>
                                <div>
                                    <Label>Contact Number</Label>
                                    <Input name="contact_number" required value={formData.contact_number} onChange={handleChange} />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <Label>Latitude</Label>
                                        <Input name="latitude" type="number" step="any" required value={formData.latitude} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <Label>Longitude</Label>
                                        <Input name="longitude" type="number" step="any" required value={formData.longitude} onChange={handleChange} />
                                    </div>
                                </div>
                                {formData.role === 'ngo' && (
                                    <div>
                                        <Label>Specialization</Label>
                                        <Input name="specialization" value={formData.specialization} onChange={handleChange} />
                                    </div>
                                )}
                            </>
                        )}

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Please wait..." : (isLogin ? "Sign In" : "Register")}
                        </Button>
                    </form>

                    <div className="mt-4 text-center">
                        <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-sm text-primary hover:underline">
                            {isLogin ? "Need an account? Register" : "Already have an account? Sign In"}
                        </button>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default AuthPage;
