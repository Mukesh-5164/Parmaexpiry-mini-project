import { useState } from "react";
import { donationService } from "@/services/DonationService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, UserCheck, Stethoscope, Link as LinkIcon, AlertTriangle, MapPin } from "lucide-react";

export default function BeneficiariesTab({ beneficiaries, auditLog, camps, warehouseStock, reload }) {
    const { toast } = useToast();
    const [isRecording, setIsRecording] = useState(false);

    const [form, setForm] = useState({
        name: "",
        age: "",
        contact: "",
        illness: "",
        assigned_camp_id: "",
        medicine_inventory_id: "",
        quantity_dispensed: ""
    });

    const activeCamps = camps.filter(c => new Date(c.scheduled_date) >= new Date(new Date().setHours(0, 0, 0, 0)));
    const availableStock = warehouseStock.filter(m => m.quantity_available > 0);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleRecordHandover = async (e) => {
        e.preventDefault();
        try {
            const data = await donationService.recordHandover({
                ...form,
                age: parseInt(form.age),
                quantity_dispensed: parseInt(form.quantity_dispensed)
            });
            toast({
                title: "Handover Recorded & Secured",
                description: `Blockchain Audit Hash: ${(data?.audit_hash || data?.hash || "0xSECURED").substring(0, 16)}...`
            });
            reload();
            setIsRecording(false);
            setForm({ name: "", age: "", contact: "", illness: "", assigned_camp_id: "", medicine_inventory_id: "", quantity_dispensed: "" });
        } catch (error) {
            toast({ title: "Recording Failed", description: error.message, variant: "destructive" });
        }
    };

    return (
        <div className="p-6 md:p-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                        <UserCheck className="w-6 h-6 text-primary" />
                        Final Mile Beneficiaries
                    </h2>
                    <p className="text-muted-foreground">Record medicine handovers at camps. All entries generate an immutable blockchain-style audit log.</p>
                </div>
                {!isRecording && (
                    <Button onClick={() => setIsRecording(true)} className="shadow-md h-12 px-6 rounded-full font-bold">
                        <Stethoscope className="w-5 h-5 mr-2" />
                        Record Identity & Handover
                    </Button>
                )}
            </div>

            {/* Warning block if dependencies are missing */}
            {isRecording && (activeCamps.length === 0 || availableStock.length === 0) && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-start gap-4 mb-8">
                    <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-bold">Cannot Proceed with Handover</h4>
                        <p className="text-sm mt-1">To record a handover, you need at least one <strong>Upcoming Camp</strong> and at least one <strong>Medicine in Stock</strong>. Please setup camps and fulfill pickups first.</p>
                        <Button variant="outline" className="mt-4 bg-white shadow-sm hover:bg-amber-50 text-amber-800 border-amber-200" onClick={() => setIsRecording(false)}>Cancel</Button>
                    </div>
                </div>
            )}

            {/* Handover Form */}
            {isRecording && activeCamps.length > 0 && availableStock.length > 0 && (
                <div className="bg-white border border-neutral-200 shadow-xl shadow-primary/5 rounded-2xl overflow-hidden mb-8">
                    <div className="bg-gradient-to-r from-primary/10 to-transparent p-6 border-b border-neutral-100 flex justify-between items-center">
                        <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5" /> Secure Handover Entry
                        </h3>
                        <button onClick={() => setIsRecording(false)} className="text-neutral-400 hover:text-neutral-900 font-bold">&times;</button>
                    </div>

                    <form onSubmit={handleRecordHandover} className="p-6 md:p-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Patient Details */}
                        <div className="lg:col-span-3 pb-4 border-b border-neutral-100 flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs font-bold">1</span>
                            <h4 className="font-bold text-neutral-900">Patient Data</h4>
                        </div>

                        <div>
                            <Label className="text-neutral-700 font-semibold">Full Name</Label>
                            <Input name="name" required value={form.name} onChange={handleChange} className="mt-2" placeholder="e.g. John Doe" />
                        </div>
                        <div>
                            <Label className="text-neutral-700 font-semibold">Age</Label>
                            <Input type="number" name="age" required value={form.age} onChange={handleChange} className="mt-2" min="1" max="120" />
                        </div>
                        <div>
                            <Label className="text-neutral-700 font-semibold">Contact (Optional)</Label>
                            <Input name="contact" value={form.contact} onChange={handleChange} className="mt-2" placeholder="+91..." />
                        </div>
                        <div className="lg:col-span-3">
                            <Label className="text-neutral-700 font-semibold">Diagnosed Illness</Label>
                            <Input name="illness" required value={form.illness} onChange={handleChange} className="mt-2" placeholder="e.g. Type 2 Diabetes" />
                        </div>

                        {/* Medicine Allocation */}
                        <div className="lg:col-span-3 pb-4 pt-4 border-b border-neutral-100 flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs font-bold">2</span>
                            <h4 className="font-bold text-neutral-900">Medicine Allocation</h4>
                        </div>

                        <div>
                            <Label className="text-neutral-700 font-semibold">Location / Camp</Label>
                            <select name="assigned_camp_id" required value={form.assigned_camp_id} onChange={handleChange} className="w-full h-10 px-3 border border-input rounded-md mt-2 focus:ring-primary text-sm bg-white">
                                <option value="">Select a Camp...</option>
                                {activeCamps.map(c => <option key={c.id} value={c.id}>{c.location} ({new Date(c.scheduled_date).toLocaleDateString()})</option>)}
                            </select>
                        </div>
                        <div>
                            <Label className="text-neutral-700 font-semibold">Medicine from Stock</Label>
                            <select name="medicine_inventory_id" required value={form.medicine_inventory_id} onChange={handleChange} className="w-full h-10 px-3 border border-input rounded-md mt-2 focus:ring-primary text-sm bg-white">
                                <option value="">Select Medicine...</option>
                                {availableStock.map(m => (
                                    <option key={m.id} value={m.id}>{m.medicine_name} (Avail: {m.quantity_available})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label className="text-neutral-700 font-semibold">Qty Dispensed</Label>
                            <Input type="number" name="quantity_dispensed" required value={form.quantity_dispensed} onChange={handleChange} className="mt-2" min="1" />
                        </div>

                        <div className="lg:col-span-3 pt-4 flex justify-end">
                            <Button type="submit" size="lg" className="shadow-md px-10 rounded-full font-bold">Sign & Record Hash</Button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Beneficiary Registry */}
                <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col max-h-[600px]">
                    <div className="p-6 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
                        <h3 className="font-bold">Recent Beneficiaries</h3>
                        <span className="text-xs bg-neutral-200 text-neutral-800 font-bold px-2 py-1 rounded-full">{beneficiaries.length} Served</span>
                    </div>
                    <div className="overflow-y-auto flex-1 custom-scrollbar">
                        <ul className="divide-y divide-neutral-100">
                            {beneficiaries.map(ben => (
                                <li key={ben.id} className="p-5 hover:bg-neutral-50/50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-neutral-900 text-base">{ben.beneficiary_name} <span className="text-xs font-normal text-neutral-500 ml-2">Age {ben.age}</span></h4>
                                        <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded">{ben.quantity_given} units</span>
                                    </div>
                                    <p className="text-sm font-medium text-neutral-700 mb-1">{ben.illness}</p>
                                    <p className="text-xs text-neutral-500 mt-2 flex items-center">
                                        <MapPin className="w-3 h-3 mr-1" /> Dispensed at {ben.location || ben.camp_name || "Community Camp"}
                                    </p>
                                </li>
                            ))}
                            {beneficiaries.length === 0 && (
                                <li className="p-8 text-center text-muted-foreground italic">No beneficiaries recorded yet.</li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Audit Log Viewer */}
                <div className="bg-neutral-900 text-neutral-300 rounded-xl border border-neutral-800 shadow-xl overflow-hidden flex flex-col max-h-[600px]">
                    <div className="p-6 border-b border-neutral-800 bg-black/40 flex items-center gap-3">
                        <ShieldCheck className="w-6 h-6 text-emerald-400" />
                        <h3 className="font-bold text-white tracking-widest uppercase text-sm">Target-Chain Audit</h3>
                    </div>
                    <div className="overflow-y-auto flex-1 p-6 space-y-6 custom-scrollbar font-mono text-xs">
                        {auditLog.map(log => (
                            <div key={log.id} className="relative pl-6 border-l border-neutral-700/50 group">
                                <div className="absolute top-0 -left-[5px] w-2 h-2 rounded-full bg-emerald-500 group-hover:scale-150 transition-transform shadow-[0_0_10px_rgba(16,185,129,0.8)]" />

                                <div className="mb-2 flex items-center justify-between text-neutral-500">
                                    <span>[TX: {log.event_type}]</span>
                                    <span>{new Date(log.created_at).toLocaleString()}</span>
                                </div>

                                <p className="text-neutral-400 leading-relaxed break-words whitespace-pre-wrap bg-white/5 p-3 rounded-md border border-white/5">
                                    {log.details ? (typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2)) : "System verified handover."}
                                    <br /><br />
                                    <span className="text-emerald-400 font-bold flex items-center gap-2 mt-2 pt-2 border-t border-white/5">
                                        <LinkIcon className="w-3 h-3" /> HASH: {log.hash || log.audit_hash}
                                    </span>
                                </p>
                            </div>
                        ))}
                        {auditLog.length === 0 && (
                            <div className="text-center italic opacity-50 py-10">
                                Waiting for transaction genesis...
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
