import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Bot,
    Workflow,
    Database,
    Zap,
    RefreshCcw,
    Server,
    ArrowRight,
    CheckCircle2,
    Play
} from 'lucide-react';
import { Button } from '../components/ui/button';

const features = [
    {
        icon: Workflow,
        title: 'LangGraph Orchestration',
        description: 'Visual state machine orchestration with real-time node visualization.',
    },
    {
        icon: Database,
        title: 'RAG Pipeline',
        description: 'Connect your knowledge base for context-aware responses.',
    },
    {
        icon: RefreshCcw,
        title: 'Self-Correcting Agents',
        description: 'Agents that learn from mistakes and improve over time.',
    },
    {
        icon: Server,
        title: 'MongoDB Sync',
        description: 'Seamless vector storage with MongoDB Atlas integration.',
    },
    {
        icon: Zap,
        title: 'Lightning Fast',
        description: 'Sub-second response times with optimized retrieval.',
    },
    {
        icon: CheckCircle2,
        title: '94% Resolution Rate',
        description: 'Industry-leading accuracy in autonomous support.',
    },
];

const companies = [
    'TechCorp', 'Innovate AI', 'DataFlow', 'CloudScale', 'Nexus Labs'
];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 gradient-hero pointer-events-none" />
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] gradient-radial pointer-events-none" />

            {/* Navigation */}
            <nav className="relative z-10 border-b border-border/40 bg-background/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center glow-primary">
                            <Bot className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <span className="font-semibold text-xl tracking-tight">ResolvAI</span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link to="/login">
                            <Button variant="ghost" data-testid="login-nav-btn">Log in</Button>
                        </Link>
                        <Link to="/signup">
                            <Button data-testid="signup-nav-btn" className="glow-primary">
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative z-10 pt-24 pb-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                        className="text-center max-w-4xl mx-auto"
                    >
                        <motion.div
                            variants={itemVariants}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm mb-8"
                        >
                            <Zap className="w-4 h-4" />
                            <span>Powered by LangGraph + RAG</span>
                        </motion.div>

                        <motion.h1
                            variants={itemVariants}
                            className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
                        >
                            Resolve Customer Issues{' '}
                            <span className="text-primary glow-text">on Autopilot</span>
                        </motion.h1>

                        <motion.p
                            variants={itemVariants}
                            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
                        >
                            Deploy intelligent AI agents that understand your documentation,
                            learn from every interaction, and resolve support tickets autonomously.
                        </motion.p>

                        <motion.div
                            variants={itemVariants}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4"
                        >
                            <Link to="/signup">
                                <Button
                                    size="lg"
                                    className="glow-primary px-8 h-12 text-base"
                                    data-testid="hero-cta-btn"
                                >
                                    Start Free Trial
                                    <ArrowRight className="ml-2 w-4 h-4" />
                                </Button>
                            </Link>
                            <Button
                                size="lg"
                                variant="outline"
                                className="px-8 h-12 text-base border-border/60 hover:bg-secondary"
                                data-testid="demo-btn"
                            >
                                <Play className="mr-2 w-4 h-4" />
                                View Demo
                            </Button>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Social Proof */}
            <section className="relative z-10 py-16 border-y border-border/40 bg-card/30">
                <div className="max-w-7xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-center"
                    >
                        <p className="text-sm text-muted-foreground mb-8">
                            Trusted by forward-thinking teams
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
                            {companies.map((company, index) => (
                                <motion.span
                                    key={company}
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 0.5, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    className="text-xl font-semibold text-muted-foreground/50"
                                >
                                    {company}
                                </motion.span>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="relative z-10 py-24 px-6">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            Everything you need to automate support
                        </h2>
                        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                            Built with the latest AI technology stack for enterprise-grade reliability.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ scale: 1.02, y: -5 }}
                                    className="group p-6 rounded-xl bg-card/50 border border-border/40 hover:border-primary/30 transition-all duration-300"
                                    data-testid={`feature-card-${index}`}
                                >
                                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                                        <Icon className="w-6 h-6 text-primary" />
                                    </div>
                                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Demo Preview */}
            <section className="relative z-10 py-24 px-6">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            See the agent in action
                        </h2>
                        <p className="text-muted-foreground text-lg">
                            Watch how ResolvAI processes and resolves support tickets.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="relative rounded-xl overflow-hidden border border-border/40 bg-card/50 backdrop-blur-sm"
                        data-testid="demo-preview"
                    >
                        <div className="aspect-video flex items-center justify-center bg-gradient-to-br from-card to-background">
                            <div className="text-center">
                                <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
                                    <Play className="w-8 h-8 text-primary ml-1" />
                                </div>
                                <p className="text-muted-foreground">Interactive Demo Preview</p>
                            </div>
                        </div>

                        {/* Mock Graph Visualization */}
                        <div className="absolute bottom-4 right-4 p-4 rounded-lg bg-card/80 backdrop-blur-xl border border-border/40 hidden lg:block">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-green-500" />
                                    <span className="text-xs text-muted-foreground">Retrieve</span>
                                </div>
                                <div className="w-8 h-px bg-border" />
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-green-500" />
                                    <span className="text-xs text-muted-foreground">Grade</span>
                                </div>
                                <div className="w-8 h-px bg-border" />
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                                    <span className="text-xs text-muted-foreground">Generate</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="relative z-10 py-24 px-6">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center p-12 rounded-2xl bg-gradient-to-br from-primary/20 to-card border border-primary/30 relative overflow-hidden"
                    >
                        <div className="absolute inset-0 gradient-radial opacity-50" />
                        <div className="relative z-10">
                            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                                Ready to automate your support?
                            </h2>
                            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                                Join teams saving thousands of hours with AI-powered support agents.
                            </p>
                            <Link to="/signup">
                                <Button
                                    size="lg"
                                    className="glow-primary px-8 h-12 text-base"
                                    data-testid="cta-signup-btn"
                                >
                                    Get Started Free
                                    <ArrowRight className="ml-2 w-4 h-4" />
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-border/40 py-12 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <h4 className="font-semibold mb-4">Product</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-foreground transition-colors">Features</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Documentation</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Company</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-foreground transition-colors">Privacy</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Terms</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Security</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Support</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
                                <li><a href="#" className="hover:text-foreground transition-colors">Status</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-8 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                                <Bot className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <span className="font-semibold">ResolvAI</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            2024 ResolvAI. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
