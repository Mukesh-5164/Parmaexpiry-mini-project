import { Package, CalendarClock, ShieldCheck, AlertCircle } from "lucide-react";

export default function WarehouseTab({ warehouseStock }) {

    // Status color mappings based on Phase 4 spec
    const getStatusStyles = (status) => {
        switch (status.toLowerCase()) {
            case 'in_warehouse': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'allocated': return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'distributed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            default: return 'bg-neutral-100 text-neutral-800 border-neutral-200';
        }
    };

    const getExpiryWarning = (dateStr) => {
        const monthsDiff = (new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24 * 30);
        if (monthsDiff < 1) return { icon: AlertCircle, color: "text-red-600", text: "Critical: Expires < 1m" };
        if (monthsDiff < 3) return { icon: CalendarClock, color: "text-amber-500", text: "Warning: Expires < 3m" };
        return { icon: ShieldCheck, color: "text-emerald-500", text: "Safe" };
    };

    return (
        <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                        <Package className="w-6 h-6 text-primary" />
                        Distribution Warehouse
                    </h2>
                    <p className="text-muted-foreground">Central ledger of all your globally procured medicines ready for camps.</p>
                </div>
                <div className="bg-neutral-50 border border-neutral-200 rounded-lg px-4 py-2 flex items-center gap-3">
                    <span className="text-sm font-semibold text-neutral-600">Total Unique SKUs:</span>
                    <span className="text-xl font-black text-primary">{warehouseStock.length}</span>
                </div>
            </div>

            {warehouseStock.length === 0 ? (
                <div className="border border-dashed border-neutral-200 rounded-2xl p-16 text-center bg-neutral-50/50">
                    <Package className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-neutral-900">Warehouse Empty</h3>
                    <p className="text-neutral-500 max-w-sm mx-auto mt-2">Collect medicines from hospital pickups. They will automatically be routed into this inventory.</p>
                </div>
            ) : (
                <div className="bg-white border flex-1 border-neutral-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left align-middle">
                            <thead className="bg-neutral-50 border-b border-neutral-200 text-xs font-semibold uppercase text-neutral-600 tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Item details</th>
                                    <th className="px-6 py-4">Batch ID</th>
                                    <th className="px-6 py-4">Qty</th>
                                    <th className="px-6 py-4">Expiry Timeline</th>
                                    <th className="px-6 py-4">Source Hosp.</th>
                                    <th className="px-6 py-4 text-right">Lifecycle Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                                {warehouseStock.map((item, i) => {
                                    const warning = getExpiryWarning(item.expiry_date);
                                    const ExpiryIcon = warning.icon;

                                    return (
                                        <tr key={i} className="hover:bg-neutral-50/50 transition-colors group">
                                            <td className="px-6 py-4 text-base font-bold text-neutral-900 group-hover:text-primary transition-colors">
                                                {item.medicine_name}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs text-neutral-500">
                                                {item.batch_number}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex bg-neutral-100 text-neutral-800 font-bold px-2.5 py-1 rounded">
                                                    {item.quantity_available} / {item.initial_quantity}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-neutral-900 font-medium">
                                                        {new Date(item.expiry_date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                                                    </span>
                                                    <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${warning.color}`}>
                                                        <ExpiryIcon className="w-3 h-3" /> {warning.text}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-neutral-600 text-xs max-w-[150px] truncate" title={item.hospital_name}>
                                                {item.hospital_name}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={`inline-flex px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${getStatusStyles(item.status)}`}>
                                                    {item.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
