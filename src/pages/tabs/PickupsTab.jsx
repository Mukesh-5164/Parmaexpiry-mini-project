import { donationService } from "@/services/DonationService";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Truck, Navigation, Phone, MapPin } from "lucide-react";

export default function PickupsTab({ pickups, reload }) {
    const { toast } = useToast();

    const handleCollect = async (medicineId) => {
        try {
            await donationService.collectMedicine(medicineId);
            toast({ title: "Verification Successful", description: "Medicine collected. Hospital CSR updated." });
            reload();
        } catch (error) {
            toast({ title: "Collection Error", description: error.message, variant: "destructive" });
        }
    };

    if (pickups.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-16 text-center h-full min-h-[400px]">
                <div className="w-24 h-24 bg-neutral-50 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10 text-neutral-300" />
                </div>
                <h3 className="text-xl font-bold text-neutral-900 mb-2">No Active Pickups</h3>
                <p className="text-neutral-500 max-w-sm">
                    None of your monitoring thresholds have been met yet. We will alert you when sufficient volume is available in the network.
                </p>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8">
            <div className="mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                    <Truck className="w-6 h-6 text-primary" />
                    Optimized Collection Routes
                </h2>
                <p className="text-muted-foreground">These hospital network clusters have met your threshold targets. Proceed with collection.</p>
            </div>

            <div className="grid gap-8">
                {pickups.map((pick, i) => (
                    <div key={i} className="bg-white border border-neutral-200 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                        {/* Header Banner */}
                        <div className="bg-gradient-to-r from-primary/10 to-transparent px-6 py-5 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-xl font-extrabold text-primary">{pick.medicine_name}</h3>
                                    <span className="bg-primary text-white text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded flex items-center gap-1">
                                        <CheckCircle2 className="w-3 h-3" /> Threshold Met
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-sm mt-2">
                                    <span className="text-neutral-500">Target: <strong className="text-neutral-900">{pick.threshold} units</strong></span>
                                    <span className="text-neutral-300">|</span>
                                    <span className="text-neutral-500">Currently Available: <strong className="text-emerald-600 font-black">{pick.current_supply} units</strong></span>
                                </div>
                            </div>
                        </div>

                        {/* Routing Table */}
                        <div className="p-0 overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                                    <tr>
                                        <th className="px-6 py-4 font-bold text-left w-1/3">Donation Source</th>
                                        <th className="px-6 py-4 font-bold text-center">Batch Vol.</th>
                                        <th className="px-6 py-4 font-bold text-left">Contact Info</th>
                                        <th className="px-6 py-4 font-bold text-right">Verification</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100">
                                    {pick.sources.map(source => (
                                        <tr key={source.medicine_id} className="hover:bg-neutral-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-neutral-900 text-base">{source.hospital_name}</p>
                                                <div className="flex items-center text-xs text-neutral-500 mt-1">
                                                    <MapPin className="w-3 h-3 mr-1 opacity-70" />
                                                    {source.address}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="inline-flex bg-primary/5 text-primary border border-primary/20 px-3 py-1 rounded-lg font-bold">
                                                    {source.quantity} units
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-neutral-700">
                                                    <Phone className="w-3.5 h-3.5 mr-2 text-neutral-400" />
                                                    {source.contact_number}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button size="sm" className="shadow-sm" onClick={() => handleCollect(source.medicine_id)}>
                                                    Mark Collected
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
