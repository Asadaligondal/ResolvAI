import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
    Key,
    Database,
    Globe,
    Save,
    Loader2,
    CheckCircle2,
    Eye,
    EyeOff,
    ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';

const SettingsPage = () => {
    const { api, user } = useAuth();
    const queryClient = useQueryClient();
    const [openaiKey, setOpenaiKey] = useState('');
    const [mongoUri, setMongoUri] = useState('');
    const [tavilyKey, setTavilyKey] = useState('');
    const [showOpenai, setShowOpenai] = useState(false);
    const [showMongo, setShowMongo] = useState(false);
    const [showTavily, setShowTavily] = useState(false);

    const { data: settings, isLoading } = useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            const response = await api.get('/settings');
            return response.data;
        },
    });

    useEffect(() => {
        if (settings) {
            // Don't overwrite if user has typed something
            if (!openaiKey && settings.openai_api_key) {
                setOpenaiKey(settings.openai_api_key);
            }
            if (!mongoUri && settings.mongodb_uri) {
                setMongoUri(settings.mongodb_uri);
            }
            if (!tavilyKey && settings.tavily_api_key) {
                setTavilyKey(settings.tavily_api_key);
            }
        }
    }, [settings]);

    const updateMutation = useMutation({
        mutationFn: async (data) => {
            const response = await api.put('/settings', data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['settings'] });
            toast.success('Settings saved successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || 'Failed to save settings');
        },
    });

    const handleSaveOpenai = () => {
        if (!openaiKey.trim() || openaiKey.startsWith('****')) {
            toast.error('Please enter a valid API key');
            return;
        }
        updateMutation.mutate({ openai_api_key: openaiKey.trim() });
    };

    const handleSaveMongo = () => {
        if (!mongoUri.trim() || mongoUri.startsWith('****')) {
            toast.error('Please enter a valid MongoDB URI');
            return;
        }
        updateMutation.mutate({ mongodb_uri: mongoUri.trim() });
    };

    const handleSaveTavily = () => {
        if (!tavilyKey.trim() || tavilyKey.startsWith('****')) {
            toast.error('Please enter a valid API key');
            return;
        }
        updateMutation.mutate({ tavily_api_key: tavilyKey.trim() });
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-3xl" data-testid="settings-page">
            <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Settings</h1>
                <p className="text-muted-foreground">Configure your API keys and integrations.</p>
            </div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-6"
            >
                {/* OpenAI API Key */}
                <motion.div variants={itemVariants}>
                    <Card className="bg-card/50 border-border/40" data-testid="openai-settings-card">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                                        <Key className="w-5 h-5 text-green-500" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">OpenAI API Key</CardTitle>
                                        <CardDescription>Required for AI responses</CardDescription>
                                    </div>
                                </div>
                                {settings?.has_openai_key && (
                                    <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
                                        <CheckCircle2 className="w-3 h-3 mr-1" />
                                        Configured
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="openai-key">API Key</Label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            id="openai-key"
                                            type={showOpenai ? 'text' : 'password'}
                                            placeholder="sk-..."
                                            value={openaiKey}
                                            onChange={(e) => setOpenaiKey(e.target.value)}
                                            className="pr-10"
                                            data-testid="openai-key-input"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-full px-3"
                                            onClick={() => setShowOpenai(!showOpenai)}
                                        >
                                            {showOpenai ? (
                                                <EyeOff className="w-4 h-4 text-muted-foreground" />
                                            ) : (
                                                <Eye className="w-4 h-4 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </div>
                                    <Button
                                        onClick={handleSaveOpenai}
                                        disabled={updateMutation.isPending}
                                        data-testid="save-openai-btn"
                                    >
                                        {updateMutation.isPending ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Get your API key from{' '}
                                <a
                                    href="https://platform.openai.com/api-keys"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline inline-flex items-center gap-1"
                                >
                                    platform.openai.com
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* MongoDB URI */}
                <motion.div variants={itemVariants}>
                    <Card className="bg-card/50 border-border/40" data-testid="mongodb-settings-card">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                        <Database className="w-5 h-5 text-emerald-500" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">MongoDB URI</CardTitle>
                                        <CardDescription>For vector storage (optional)</CardDescription>
                                    </div>
                                </div>
                                {settings?.has_mongodb_uri && (
                                    <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
                                        <CheckCircle2 className="w-3 h-3 mr-1" />
                                        Configured
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="mongo-uri">Connection String</Label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            id="mongo-uri"
                                            type={showMongo ? 'text' : 'password'}
                                            placeholder="mongodb+srv://..."
                                            value={mongoUri}
                                            onChange={(e) => setMongoUri(e.target.value)}
                                            className="pr-10"
                                            data-testid="mongodb-uri-input"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-full px-3"
                                            onClick={() => setShowMongo(!showMongo)}
                                        >
                                            {showMongo ? (
                                                <EyeOff className="w-4 h-4 text-muted-foreground" />
                                            ) : (
                                                <Eye className="w-4 h-4 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </div>
                                    <Button
                                        onClick={handleSaveMongo}
                                        disabled={updateMutation.isPending}
                                        data-testid="save-mongodb-btn"
                                    >
                                        {updateMutation.isPending ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Connect to MongoDB Atlas for production vector storage.
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Tavily API Key */}
                <motion.div variants={itemVariants}>
                    <Card className="bg-card/50 border-border/40" data-testid="tavily-settings-card">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                        <Globe className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">Tavily API Key</CardTitle>
                                        <CardDescription>For web search capabilities</CardDescription>
                                    </div>
                                </div>
                                {settings?.has_tavily_key && (
                                    <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
                                        <CheckCircle2 className="w-3 h-3 mr-1" />
                                        Configured
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="tavily-key">API Key</Label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            id="tavily-key"
                                            type={showTavily ? 'text' : 'password'}
                                            placeholder="tvly-..."
                                            value={tavilyKey}
                                            onChange={(e) => setTavilyKey(e.target.value)}
                                            className="pr-10"
                                            data-testid="tavily-key-input"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-full px-3"
                                            onClick={() => setShowTavily(!showTavily)}
                                        >
                                            {showTavily ? (
                                                <EyeOff className="w-4 h-4 text-muted-foreground" />
                                            ) : (
                                                <Eye className="w-4 h-4 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </div>
                                    <Button
                                        onClick={handleSaveTavily}
                                        disabled={updateMutation.isPending}
                                        data-testid="save-tavily-btn"
                                    >
                                        {updateMutation.isPending ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Get your API key from{' '}
                                <a
                                    href="https://tavily.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline inline-flex items-center gap-1"
                                >
                                    tavily.com
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Account Info */}
                <motion.div variants={itemVariants}>
                    <Card className="bg-card/50 border-border/40" data-testid="account-info-card">
                        <CardHeader>
                            <CardTitle className="text-base">Account Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-muted-foreground">Email</Label>
                                    <p className="font-medium">{user?.email}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">Company</Label>
                                    <p className="font-medium">{user?.company_name || 'Not set'}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default SettingsPage;
