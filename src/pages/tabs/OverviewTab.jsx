import { useState } from "react";
import { donationService } from "@/services/DonationService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Search, Target, Trash2 } from "lucide-react";

export default function OverviewTab({ availableMedicines, requests, interests, reload }) {
    const { toast } = useToast();

    // Request State
    const [form, setForm] = useState({ medicine_name: "", requested_quantity: "" });
    const handleRequestChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleCreateRequest = async (e) => {
        e.preventDefault();
        try {
            const res = await donationService.createRequest(form.medicine_name, form.requested_quantity);
            toast({ title: "Request Processed via Allocation Engine", description: res.allocation_details?.message || "Success" });
            reload();
            setForm({ medicine_name: "", requested_quantity: "" });
        } catch (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    };

    // Interest/Monitor Target State
    const [interestForm, setInterestForm] = useState({ medicine_name: "", threshold_quantity: "" });
    const handleInterestChange = (e) => setInterestForm({ ...interestForm, [e.target.name]: e.target.value });

    const handleAddInterest = async (e) => {
        e.preventDefault();
        try {
            await donationService.addInterest({
                medicine_name: interestForm.medicine_name,
                threshold_quantity: parseInt(interestForm.threshold_quantity)
            });
            toast({ title: "Interest Added", description: "You will be notified when collective supply hits threshold." });
            setInterestForm({ medicine_name: "", threshold_quantity: "" });
            reload();
        } catch (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    };

    const handleDeleteInterest = async (id) => {
        try {
            await donationService.deleteInterest(id);
            toast({ title: "Interest Removed" });
            reload();
        } catch (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    };

    return (
        <div className="p-6 md:p-8 space-y-8">
            <div className="grid md:grid-cols-3 gap-8">
                {/* Left Column */}
                <div className="md:col-span-1 space-y-8">
                    {/* Make a Request */}
                    <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-100">
                        <h2 className="text-xl font-bold mb-6">Direct Request</h2>
                        <form onSubmit={handleCreateRequest} className="space-y-4">
                            <div>
                                <Label>Medicine Name</Label>
                                <div className="relative mt-1">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input name="medicine_name" required value={form.medicine_name} onChange={handleRequestChange} className="pl-10 focus-visible:ring-primary" placeholder="e.g. Paracetamol" />
                                </div>
                            </div>
                            <div>
                                <Label>Quantity Required</Label>
                                <Input type="number" name="requested_quantity" required value={form.requested_quantity} onChange={handleRequestChange} min="1" className="mt-1 focus-visible:ring-primary" />
                            </div>
                            <Button type="submit" className="w-full mt-4 shadow-md">Deploy Request to Network</Button>
                        </form>
                    </div>

                    {/* Manage Interests (Phase 2) */}
                    <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-100">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Target className="w-5 h-5 text-primary" />
                            Supply Targets
                        </h2>
                        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                            Set a target quantity. The system alerts you when collective supply from nearby hospitals meets your threshold.
                        </p>

                        <form onSubmit={handleAddInterest} className="space-y-4 mb-8">
                            <div>
                                <Label className="text-xs">Medicine</Label>
                                <Input name="medicine_name" required value={interestForm.medicine_name} onChange={handleInterestChange} placeholder="e.g. Insuline" className="mt-1 text-sm h-9" />
                            </div>
                            <div>
                                <Label className="text-xs">Total Qty Required</Label>
                                <Input type="number" name="threshold_quantity" required value={interestForm.threshold_quantity} onChange={handleInterestChange} className="mt-1 text-sm h-9" min="1" />
                            </div>
                            <Button type="submit" variant="outline" size="sm" className="w-full">Track Supply</Button>
                        </form>

                        <div className="space-y-3">
                            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Targets</h3>
                            {interests.length === 0 ? (
                                <p className="text-sm text-center text-muted-foreground italic py-4">No active monitors.</p>
                            ) : (
                                interests.map(item => (
                                    <div key={item.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-neutral-200 shadow-sm group">
                                        <div>
                                            <p className="font-bold text-sm">{item.medicine_name}</p>
                                            <p className="text-xs text-primary font-medium">{item.threshold_quantity} units</p>
                                        </div>
                                        <button onClick={() => handleDeleteInterest(item.id)} className="text-neutral-400 hover:text-destructive transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="md:col-span-2 space-y-8">
                    {/* Live Medicine Supply */}
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Network Inventory</h2>
                            <span className="text-xs font-semibold bg-neutral-100 text-neutral-600 px-3 py-1 rounded-full">{availableMedicines.length} Lots</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {availableMedicines.map(med => (
                                <div key={med.id} className="border border-neutral-200 rounded-xl p-5 bg-white hover:border-primary/40 hover:shadow-md transition-all group">
                                    <h3 className="font-bold text-lg text-neutral-900 group-hover:text-primary transition-colors">{med.medicine_name}</h3>
                                    <p className="text-xs text-neutral-500 mt-1 lines-clamp-1">{med.hospital_name}</p>
                                    <div className="mt-4 flex justify-between items-end border-t border-neutral-50 pt-3">
                                        <div>
                                            <p className="text-[10px] text-neutral-400 uppercase tracking-widest mb-1">Available</p>
                                            <span className="text-base font-black text-neutral-800">{med.quantity} <span className="text-xs font-normal text-neutral-500 capitalize">{med.unit_type}(s)</span></span>
                                        </div>
                                        <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-sm tracking-wider ${med.expiry_category === 'near_expiry' ? 'bg-amber-100/50 text-amber-700' : 'bg-emerald-100/50 text-emerald-700'}`}>
                                            {med.expiry_category.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <Button variant="secondary" className="w-full mt-4 bg-primary/5 hover:bg-primary/10 text-primary border-0" onClick={() => setForm({ medicine_name: med.medicine_name, requested_quantity: med.quantity })}>
                                        Select
                                    </Button>
                                </div>
                            ))}
                            {availableMedicines.length === 0 && (
                                <div className="col-span-full py-12 text-center text-muted-foreground bg-neutral-50 rounded-xl border border-dashed">
                                    <p>No verified medicines currently available in the network.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recent Requests */}
                    <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
                        <div className="p-6 border-b border-neutral-100">
                            <h2 className="text-lg font-bold">Your Request History</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-neutral-500 uppercase bg-neutral-50">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Medicine</th>
                                        <th className="px-6 py-4 font-semibold">Requested</th>
                                        <th className="px-6 py-4 font-semibold">Allocated</th>
                                        <th className="px-6 py-4 font-semibold text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100">
                                    {requests.map(req => (
                                        <tr key={req.id} className="hover:bg-neutral-50/50">
                                            <td className="px-6 py-4 font-medium text-neutral-900">{req.medicine_name}</td>
                                            <td className="px-6 py-4 text-neutral-600">{req.requested_quantity}</td>
                                            <td className="px-6 py-4 font-bold text-primary">{req.fulfilled_quantity}</td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize ${req.status === 'fulfilled' ? 'bg-emerald-100 text-emerald-800' :
                                                        req.status === 'partial' ? 'bg-amber-100 text-amber-800' :
                                                            'bg-blue-100 text-blue-800'
                                                    }`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {requests.length === 0 && (
                                        <tr><td colSpan="4" className="text-center py-8 text-muted-foreground">No historical requests found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
