import { Link } from "react-router-dom";
import { Heart, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
    return (
        <footer className="bg-foreground text-background">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                                <Heart className="w-5 h-5 text-primary-foreground" />
                            </div>
                            <span className="font-display font-bold text-xl">
                                Medi<span className="text-primary">Share</span>
                            </span>
                        </Link>
                        <p className="text-background/70 text-sm leading-relaxed">
                            Connecting surplus medicines with those in need. Every donation saves lives.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="font-display font-semibold mb-4">Quick Links</h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/" className="text-background/70 hover:text-primary transition-colors">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link to="/upload" className="text-background/70 hover:text-primary transition-colors">
                                    Donate Medicine
                                </Link>
                            </li>
                            <li>
                                <Link to="/how-it-works" className="text-background/70 hover:text-primary transition-colors">
                                    How It Works
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="font-display font-semibold mb-4">Support</h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <a href="#" className="text-background/70 hover:text-primary transition-colors">
                                    FAQ
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-background/70 hover:text-primary transition-colors">
                                    Privacy Policy
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-background/70 hover:text-primary transition-colors">
                                    Terms of Service
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="font-display font-semibold mb-4">Contact Us</h4>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-center gap-2 text-background/70">
                                <Mail className="w-4 h-4 text-primary" />
                                contact@medishare.org
                            </li>
                            <li className="flex items-center gap-2 text-background/70">
                                <Phone className="w-4 h-4 text-primary" />
                                +1 (555) 123-4567
                            </li>
                            <li className="flex items-start gap-2 text-background/70">
                                <MapPin className="w-4 h-4 text-primary mt-0.5" />
                                123 Health Street, Medical City
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-background/10 mt-8 pt-8 text-center text-sm text-background/50">
                    <p>© {new Date().getFullYear()} MediShare. All rights reserved. Made with ❤️ for a healthier world.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
