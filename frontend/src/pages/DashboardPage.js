import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
    MessageSquare,
    TrendingUp,
    Clock,
    DollarSign,
    Bot,
    FileText,
    Settings,
    ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ScrollArea } from '../components/ui/scroll-area';
import { Badge } from '../components/ui/badge';

const statsConfig = [
    { key: 'total_queries', label: 'Total Queries', icon: MessageSquare, format: (v) => v.toLocaleString() },
    { key: 'resolution_rate', label: 'Resolution Rate', icon: TrendingUp, format: (v) => `${v}%`, color: 'text-green-400' },
    { key: 'avg_latency', label: 'Avg. Latency', icon: Clock, format: (v) => `${v}s` },
    { key: 'cost_saved', label: 'Cost Saved', icon: DollarSign, format: (v) => `$${v.toFixed(2)}`, color: 'text-green-400' },
];

const actionIcons = {
    user_registered: Bot,
    user_login: Bot,
    chat_query: MessageSquare,
    document_uploaded: FileText,
    document_deleted: FileText,
    settings_updated: Settings,
};

const DashboardPage = () => {
    const { api } = useAuth();

    const { data: stats } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: async () => {
            const response = await api.get('/dashboard/stats');
            return response.data;
        },
    });

    const { data: activities } = useQuery({
        queryKey: ['dashboard-activity'],
        queryFn: async () => {
            const response = await api.get('/dashboard/activity');
            return response.data;
        },
        refetchInterval: 10000,
    });

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="space-y-8" data-testid="dashboard-page">
            <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard</h1>
                <p className="text-muted-foreground">Monitor your AI agent's performance and activity.</p>
            </div>

            {/* Stats Cards */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
                {statsConfig.map((stat) => {
                    const Icon = stat.icon;
                    const value = stats?.[stat.key] ?? 0;

                    return (
                        <motion.div key={stat.key} variants={itemVariants}>
                            <Card className="bg-card/50 border-border/40 hover:border-primary/30 transition-colors" data-testid={`stat-${stat.key}`}>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        {stat.label}
                                    </CardTitle>
                                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <Icon className="w-4 h-4 text-primary" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className={`text-3xl font-bold ${stat.color || ''}`}>
                                        {stat.format(value)}
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    );
                })}
            </motion.div>

            {/* Activity Feed */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <Card className="bg-card/50 border-border/40" data-testid="activity-feed">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
                        <Badge variant="secondary" className="text-xs">
                            Live
                            <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        </Badge>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-[400px] pr-4">
                            {activities && activities.length > 0 ? (
                                <div className="space-y-4">
                                    {activities.map((activity, index) => {
                                        const Icon = actionIcons[activity.action] || Bot;
                                        const time = new Date(activity.timestamp).toLocaleString();

                                        return (
                                            <motion.div
                                                key={activity.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="flex items-start gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors group"
                                                data-testid={`activity-item-${index}`}
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                                                    <Icon className="w-5 h-5 text-primary" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="font-medium text-sm capitalize">
                                                            {activity.action.replace(/_/g, ' ')}
                                                        </p>
                                                        <span className="text-xs text-muted-foreground flex-shrink-0">
                                                            {time}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-1 truncate">
                                                        {activity.details}
                                                    </p>
                                                </div>
                                                <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                                        <Bot className="w-8 h-8 text-muted-foreground" />
                                    </div>
                                    <h3 className="font-semibold mb-2">No activity yet</h3>
                                    <p className="text-sm text-muted-foreground max-w-sm">
                                        Start using the Agent Studio to see your activity feed populate.
                                    </p>
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
};

export default DashboardPage;
