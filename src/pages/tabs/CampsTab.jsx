import { useState } from "react";
import { donationService } from "@/services/DonationService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Users, CalendarPlus, CheckCircle2 } from "lucide-react";

export default function CampsTab({ camps, setCamps, reload }) {
    const { toast } = useToast();
    const [isCreating, setIsCreating] = useState(false);
    const [form, setForm] = useState({
        camp_name: "",
        location: "",
        scheduled_date: "",
        target_beneficiaries: ""
    });

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleCreateCamp = async (e) => {
        e.preventDefault();
        try {
            await donationService.createCamp({
                ...form,
                target_beneficiaries: parseInt(form.target_beneficiaries)
            });
            toast({ title: "Camp Scheduled", description: "Successfully created a new distribution camp." });
            reload();
            setIsCreating(false);
            setForm({ camp_name: "", location: "", scheduled_date: "", target_beneficiaries: "" });
        } catch (error) {
            toast({ title: "Creation Failed", description: error.message, variant: "destructive" });
        }
    };

    return (
        <div className="p-6 md:p-8 flex flex-col h-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                        <MapPin className="w-6 h-6 text-primary" />
                        Distribution Camps
                    </h2>
                    <p className="text-muted-foreground">Plan and manage physical locations where beneficiaries receive verified medicines.</p>
                </div>
                {!isCreating && (
                    <Button onClick={() => setIsCreating(true)} className="shadow-md h-12 px-6 rounded-full font-bold">
                        <CalendarPlus className="w-5 h-5 mr-2" />
                        Schedule New Camp
                    </Button>
                )}
            </div>

            {isCreating && (
                <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 md:p-8 mb-8 relative">
                    <button
                        onClick={() => setIsCreating(false)}
                        className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-900 font-bold text-xl"
                    >
                        &times;
                    </button>
                    <h3 className="text-xl font-bold mb-6">Camp Details</h3>
                    <form onSubmit={handleCreateCamp} className="grid md:grid-cols-4 gap-6">
                        <div>
                            <Label className="text-neutral-700 font-semibold">Camp Name</Label>
                            <Input name="camp_name" required value={form.camp_name} onChange={handleChange} className="mt-2" placeholder="e.g. Hope Clinic Drive" />
                        </div>
                        <div>
                            <Label className="text-neutral-700 font-semibold">Location / Address</Label>
                            <Input name="location" required value={form.location} onChange={handleChange} className="mt-2" placeholder="e.g. Community Hall, Sector 4" />
                        </div>
                        <div>
                            <Label className="text-neutral-700 font-semibold">Scheduled Date</Label>
                            <Input type="date" name="scheduled_date" required value={form.scheduled_date} onChange={handleChange} className="mt-2" />
                        </div>
                        <div>
                            <Label className="text-neutral-700 font-semibold">Expected Footfall</Label>
                            <Input type="number" name="target_beneficiaries" required value={form.target_beneficiaries} onChange={handleChange} className="mt-2" min="1" placeholder="e.g. 500" />
                        </div>
                        <div className="md:col-span-4 flex justify-end">
                            <Button type="submit" size="lg" className="w-full md:w-auto shadow-md px-10">Confirm Schedule</Button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-1">
                {camps.map(camp => {
                    const isUpcoming = new Date(camp.scheduled_date) >= new Date(new Date().setHours(0, 0, 0, 0));

                    return (
                        <div key={camp.id} className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">

                            {/* Decorative Top Border */}
                            <div className={`absolute top-0 left-0 w-full h-1.5 ${isUpcoming ? 'bg-primary' : 'bg-neutral-300'}`} />

                            <div className="flex justify-between items-start mb-6 pt-2">
                                <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center">
                                    <MapPin className="w-6 h-6 text-primary" />
                                </div>
                                <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${isUpcoming ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                                    }`}>
                                    {isUpcoming ? 'Upcoming' : 'Completed'}
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-neutral-900 mb-1">{camp.location}</h3>
                            <p className="text-sm font-medium text-neutral-500 mb-6">
                                {new Date(camp.scheduled_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>

                            <div className="bg-neutral-50 rounded-xl p-4 flex items-center justify-between border border-neutral-100">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Expected Size</span>
                                    <div className="flex items-center text-neutral-800 font-bold">
                                        <Users className="w-4 h-4 mr-1.5 text-primary" />
                                        {camp.target_beneficiaries} People
                                    </div>
                                </div>
                                {camp.status === 'completed' && (
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                                )}
                            </div>
                        </div>
                    );
                })}

                {camps.length === 0 && !isCreating && (
                    <div className="col-span-full flex flex-col items-center justify-center p-16 text-center h-full border border-dashed border-neutral-200 rounded-2xl bg-neutral-50/50">
                        <CalendarPlus className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-neutral-900">No Camps Scheduled</h3>
                        <p className="text-neutral-500 max-w-sm mx-auto mt-2">Create your first distribution camp to begin handing out medicines from your warehouse.</p>
                        <Button variant="outline" onClick={() => setIsCreating(true)} className="mt-6 bg-white shadow-sm">Schedule Now</Button>
                    </div>
                )}
            </div>
        </div>
    );
}
