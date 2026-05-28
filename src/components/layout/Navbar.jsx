import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LogOut, Home, LayoutDashboard, PlusCircle, Activity } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // Basic auth check using localStorage (matching the existing app structure)
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/auth');
    };

    const isAuthPage = location.pathname === '/auth';

    if (isAuthPage) return null;

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 transition-transform hover:scale-105">
                    <Activity className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                        MedCycle
                    </span>
                </Link>

                <div className="flex items-center gap-4">
                    <Link to="/">
                        <Button variant={location.pathname === '/' ? 'secondary' : 'ghost'} size="sm">
                            <Home className="h-4 w-4 mr-2" /> Home
                        </Button>
                    </Link>

                    {token && user ? (
                        <>
                            {user.role === 'hospital' && (
                                <Link to="/hospital-dashboard">
                                    <Button variant={location.pathname === '/hospital-dashboard' ? 'secondary' : 'ghost'} size="sm">
                                        <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                                    </Button>
                                </Link>
                            )}
                            {user.role === 'ngo' && (
                                <Link to="/ngo-dashboard">
                                    <Button variant={location.pathname === '/ngo-dashboard' ? 'secondary' : 'ghost'} size="sm">
                                        <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                                    </Button>
                                </Link>
                            )}
                            {user.role === 'admin' && (
                                <Link to="/admin-dashboard">
                                    <Button variant={location.pathname === '/admin-dashboard' ? 'secondary' : 'ghost'} size="sm">
                                        <LayoutDashboard className="h-4 w-4 mr-2" /> Admin
                                    </Button>
                                </Link>
                            )}

                            <Button variant="destructive" size="sm" onClick={handleLogout} className="ml-2">
                                <LogOut className="h-4 w-4 mr-2" /> Logout
                            </Button>
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link to="/auth">
                                <Button variant="outline" size="sm">Sign In</Button>
                            </Link>
                            <Link to="/auth?mode=signup">
                                <Button size="sm">Get Started</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
