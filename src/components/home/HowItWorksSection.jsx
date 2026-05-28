import { Upload, Scan, CheckCircle, Truck } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
    {
        icon: Upload,
        step: "01",
        title: "Hospital Donates",
        description: "Hospitals log excess inventory into the MedCycle system before it expires.",
    },
    {
        icon: Scan,
        step: "02",
        title: "Threshold Trigger",
        description: "Once requested volume is reached, the system automatically alerts nearby NGOs.",
    },
    {
        icon: Truck,
        step: "03",
        title: "NGO Routing",
        description: "NGOs accept the pickup, collect the medicines, and move them to their central warehouse.",
    },
    {
        icon: CheckCircle,
        step: "04",
        title: "Beneficiary Handover",
        description: "Medicines are distributed at camps with immutable blockchain-style audit logs generated.",
    },
];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, type: "spring" }
    }
};

const HowItWorksSection = () => {
    return (
        <section id="how-it-works" className="py-24 bg-neutral-50 relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6 }}
                    className="text-center max-w-2xl mx-auto mb-20"
                >
                    <h2 className="font-sans text-4xl md:text-5xl font-extrabold text-foreground mb-6">
                        The <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">MedCycle</span> Pipeline
                    </h2>
                    <p className="text-muted-foreground text-xl">
                        A seamless, 4-step verified process ensuring zero waste and maximum impact.
                    </p>
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative"
                >
                    {steps.map((step, index) => (
                        <motion.div
                            key={step.step}
                            variants={itemVariants}
                            className="relative group h-full"
                        >
                            {/* Connector line */}
                            {index < steps.length - 1 && (
                                <div className="hidden lg:block absolute top-[2.5rem] left-[60%] w-full h-[2px] bg-gradient-to-r from-primary/30 to-transparent z-0" />
                            )}

                            <div className="bg-white rounded-3xl p-8 border border-neutral-100 shadow-xl shadow-neutral-200/50 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 h-full flex flex-col relative z-10 group-hover:-translate-y-2">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg transform group-hover:rotate-6 transition-transform">
                                        <step.icon className="w-8 h-8 text-white" />
                                    </div>
                                    <span className="font-sans text-5xl font-black text-neutral-100 group-hover:text-primary/10 transition-colors">
                                        {step.step}
                                    </span>
                                </div>
                                <h3 className="font-sans text-2xl font-bold text-neutral-800 mb-3 group-hover:text-primary transition-colors">
                                    {step.title}
                                </h3>
                                <p className="text-neutral-500 text-base leading-relaxed flex-grow">
                                    {step.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default HowItWorksSection;
