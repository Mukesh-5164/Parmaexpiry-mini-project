import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { donationService } from "@/services/DonationService";
import { authService } from "@/services/AuthService";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
    Search, Bell, Target, Truck, Box, Users, Activity,
    CheckCircle2, Clock, Trash2, MapPin, Edit3
} from "lucide-react";

// Nested tab components for clarity
import OverviewTab from "./tabs/OverviewTab";
import PickupsTab from "./tabs/PickupsTab";
import WarehouseTab from "./tabs/WarehouseTab";
import CampsTab from "./tabs/CampsTab";
import BeneficiariesTab from "./tabs/BeneficiariesTab";

const NGODashboard = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);

    // MedCycle Stage States
    const [availableMedicines, setAvailableMedicines] = useState([]);
    const [requests, setRequests] = useState([]);
    const [interests, setInterests] = useState([]);
    const [pickups, setPickups] = useState([]);
    const [warehouseStock, setWarehouseStock] = useState([]);
    const [camps, setCamps] = useState([]);
    const [beneficiaries, setBeneficiaries] = useState([]);
    const [auditLog, setAuditLog] = useState([]);
    const [ngoStats, setNgoStats] = useState(null);

    useEffect(() => {
        if (!authService.isAuthenticated() || authService.getRole() !== 'ngo') {
            navigate("/auth");
            return;
        }
        loadDashboardData();
    }, [navigate]);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const [
                meds, reqs, monitored, pickupsData, warehouseData,
                campsData, benData, auditData, statsData
            ] = await Promise.all([
                donationService.getAvailableMedicines().catch(() => []),
                donationService.getNgoRequests().catch(() => []),
                donationService.getInterests().catch(() => []),
                donationService.getPickups().catch(() => []),
                donationService.getWarehouse().catch(() => []),
                donationService.getCamps().catch(() => []),
                donationService.getBeneficiaries().catch(() => []),
                donationService.getAuditLog().catch(() => []),
                donationService.getNgoStats().catch(() => null)
            ]);

            setAvailableMedicines(meds);
            setRequests(reqs);
            setInterests(monitored);
            setPickups(pickupsData);
            setWarehouseStock(warehouseData);
            setCamps(campsData);
            setBeneficiaries(benData);
            setAuditLog(auditData);
            setNgoStats(statsData);

        } catch (error) {
            toast({ title: "Dashboard Data Failed", description: "Not all modules loaded properly.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const TABS = [
        { id: 'overview', label: 'Overview', icon: Activity },
        { id: 'pickups', label: 'Pickups', icon: Truck, alert: pickups.length > 0 },
        { id: 'warehouse', label: 'Warehouse', icon: Box },
        { id: 'camps', label: 'Camps', icon: MapPin },
        { id: 'beneficiaries', label: 'Beneficiaries', icon: Users },
    ];

    if (loading) {
        return (
            <div className="flex-1 p-8 flex items-center justify-center min-h-[50vh]">
                <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                    <p className="text-muted-foreground animate-pulse">Syncing MedCycle Pipeline...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-neutral-50/50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header & Stats Banner */}
                <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 rounded-2xl p-8 text-white shadow-xl flex flex-col md:flex-row gap-8 justify-between items-center bg-graph">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight">NGO Command Center</h1>
                        <p className="text-neutral-400 mt-2 text-lg max-w-lg">Manage your entire supply chain pipeline, from hospital collection to verifiable beneficiary handover.</p>
                    </div>
                    {ngoStats && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full md:w-auto">
                            <StatCard value={ngoStats.warehouse_stock} label="in Warehouse" icon={Box} />
                            <StatCard value={ngoStats.total_camps} label="Camps Hosted" icon={MapPin} />
                            <StatCard value={ngoStats.total_beneficiaries} label="Impacted Lives" icon={Users} />
                            <StatCard value={ngoStats.audit_entries} label="Audit Logs" icon={CheckCircle2} />
                        </div>
                    )}
                </div>

                {/* Tab Navigation Menu */}
                <div className="flex bg-white rounded-xl shadow-sm border border-neutral-200 p-1 overflow-x-auto custom-scrollbar">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap relative ${activeTab === tab.id
                                    ? "bg-primary text-white shadow-md shadow-primary/20"
                                    : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100"
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                            {tab.alert && (
                                <span className="absolute top-2 right-2 flex min-h-[8px] min-w-[8px] max-w-[8px] max-h-[8px]">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Tab Content Area */}
                <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 min-h-[500px]">
                    {activeTab === 'overview' && (
                        <OverviewTab
                            availableMedicines={availableMedicines}
                            requests={requests}
                            interests={interests}
                            reload={loadDashboardData}
                        />
                    )}
                    {activeTab === 'pickups' && (
                        <PickupsTab pickups={pickups} reload={loadDashboardData} />
                    )}
                    {activeTab === 'warehouse' && (
                        <WarehouseTab warehouseStock={warehouseStock} reload={loadDashboardData} />
                    )}
                    {activeTab === 'camps' && (
                        <CampsTab camps={camps} setCamps={setCamps} reload={loadDashboardData} />
                    )}
                    {activeTab === 'beneficiaries' && (
                        <BeneficiariesTab beneficiaries={beneficiaries} auditLog={auditLog} camps={camps} warehouseStock={warehouseStock} reload={loadDashboardData} />
                    )}
                </div>

            </div>
        </div>
    );
};

// Helper Component
const StatCard = ({ value, label, icon: Icon }) => (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 flex flex-col items-center justify-center text-center min-w-[120px]">
        <Icon className="w-5 h-5 mb-2 text-primary" />
        <span className="text-2xl font-black">{value || 0}</span>
        <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">{label}</span>
    </div>
);

export default NGODashboard;
