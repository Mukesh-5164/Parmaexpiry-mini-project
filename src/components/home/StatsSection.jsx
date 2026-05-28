import { TrendingUp, Users, Package, Building2 } from "lucide-react";

const stats = [
    {
        icon: Package,
        value: "12,450+",
        label: "Medicines Donated",
        color: "text-primary",
        bgColor: "bg-primary/10",
    },
    {
        icon: Users,
        value: "8,320+",
        label: "Lives Impacted",
        color: "text-secondary",
        bgColor: "bg-secondary/10",
    },
    {
        icon: Building2,
        value: "156",
        label: "Partner NGOs",
        color: "text-success",
        bgColor: "bg-success/10",
    },
    {
        icon: TrendingUp,
        value: "98%",
        label: "Accuracy Rate",
        color: "text-warning",
        bgColor: "bg-warning/10",
    },
];

const StatsSection = () => {
    return (
        <section className="py-16 bg-card border-y border-border">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {stats.map((stat, index) => (
                        <div
                            key={stat.label}
                            className="text-center animate-slide-up"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className={`w-14 h-14 ${stat.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                                <stat.icon className={`w-7 h-7 ${stat.color}`} />
                            </div>
                            <div className="font-display text-3xl md:text-4xl font-bold text-foreground mb-1">
                                {stat.value}
                            </div>
                            <div className="text-sm text-muted-foreground">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
