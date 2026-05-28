import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, Menu, X } from "lucide-react";
import { useState } from "react";

import { authService } from "@/services/AuthService";

const Header = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();

    const isAuthenticated = authService.isAuthenticated();
    const role = isAuthenticated ? authService.getRole() : null;

    let navLinks = [
        { href: "/", label: "Home" },
    ];

    if (isAuthenticated) {
        if (role === 'hospital') navLinks.push({ href: "/hospital-dashboard", label: "Dashboard" });
        if (role === 'ngo') navLinks.push({ href: "/ngo-dashboard", label: "Dashboard" });
        if (role === 'admin') navLinks.push({ href: "/admin-dashboard", label: "System Stats" });
    } else {
        navLinks.push({ href: "/auth", label: "Login / Register" });
    }

    const handleLogout = () => {
        authService.logout();
    };

    const isActive = (path) => location.pathname === path;

    return (
        <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-md border-b border-border">
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-md group-hover:shadow-glow transition-shadow">
                            <Heart className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <span className="font-display font-bold text-xl text-foreground">
                            Medi<span className="text-primary">Share</span>
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                to={link.href}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(link.href)
                                    ? "bg-accent text-accent-foreground"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* CTA Button */}
                    <div className="hidden md:flex items-center gap-3">
                        {isAuthenticated ? (
                            <Button variant="outline" size="default" onClick={handleLogout}>
                                Logout
                            </Button>
                        ) : (
                            <Button asChild variant="hero" size="default">
                                <Link to="/auth">
                                    <Heart className="w-4 h-4" />
                                    Get Started
                                </Link>
                            </Button>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? (
                            <X className="w-6 h-6 text-foreground" />
                        ) : (
                            <Menu className="w-6 h-6 text-foreground" />
                        )}
                    </button>
                </div>

                {/* Mobile Navigation */}
                {mobileMenuOpen && (
                    <div className="md:hidden py-4 border-t border-border animate-slide-up">
                        <nav className="flex flex-col gap-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    to={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive(link.href)
                                        ? "bg-accent text-accent-foreground"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            {isAuthenticated ? (
                                <Button variant="outline" className="mt-2" onClick={handleLogout}>
                                    Logout
                                </Button>
                            ) : (
                                <Button asChild variant="hero" className="mt-2">
                                    <Link to="/upload" onClick={() => setMobileMenuOpen(false)}>
                                        <Heart className="w-4 h-4" />
                                        Donate Now
                                    </Link>
                                </Button>
                            )}
                        </nav>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
