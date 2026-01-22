import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import ReactFlow, {
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import {
    Send,
    Bot,
    User,
    Loader2,
    RefreshCcw,
    FileJson,
    Workflow
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ScrollArea } from '../components/ui/scroll-area';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';

const initialNodes = [
    { id: 'retrieve', position: { x: 50, y: 100 }, data: { label: 'Retrieve', status: 'pending' }, type: 'default' },
    { id: 'grade', position: { x: 250, y: 100 }, data: { label: 'Grade Docs', status: 'pending' }, type: 'default' },
    { id: 'generate', position: { x: 450, y: 50 }, data: { label: 'Generate', status: 'pending' }, type: 'default' },
    { id: 'transform', position: { x: 450, y: 150 }, data: { label: 'Transform Query', status: 'pending' }, type: 'default' },
];

const initialEdges = [
    { id: 'e1', source: 'retrieve', target: 'grade', animated: false },
    { id: 'e2', source: 'grade', target: 'generate', animated: false },
    { id: 'e3', source: 'grade', target: 'transform', animated: false },
    { id: 'e4', source: 'transform', target: 'retrieve', animated: false },
];

const AgentStudioPage = () => {
    const { api } = useAuth();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [sessionId, setSessionId] = useState(null);
    const [logs, setLogs] = useState([]);
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const updateGraphState = useCallback((graphState) => {
        if (!graphState?.nodes) return;

        const nodeStatusMap = {};
        graphState.nodes.forEach(n => {
            nodeStatusMap[n.id] = n.status;
        });

        setNodes(nds => nds.map(node => {
            const status = nodeStatusMap[node.id] || 'pending';
            let style = { 
                background: '#0B101B', 
                border: '1px solid #1E293B', 
                borderRadius: '8px',
                padding: '10px 16px',
                color: '#F8FAFC'
            };

            if (status === 'active') {
                style = { 
                    ...style, 
                    border: '2px solid #6366F1', 
                    boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)' 
                };
            } else if (status === 'completed') {
                style = { ...style, border: '2px solid #22C55E' };
            }

            return { ...node, data: { ...node.data, status }, style };
        }));

        setEdges(eds => eds.map(edge => ({
            ...edge,
            animated: nodeStatusMap[edge.source] === 'active' || nodeStatusMap[edge.source] === 'completed',
            style: { stroke: nodeStatusMap[edge.source] === 'completed' ? '#22C55E' : '#6366F1' }
        })));
    }, [setNodes, setEdges]);

    const chatMutation = useMutation({
        mutationFn: async (message) => {
            const response = await api.post('/chat', {
                message,
                session_id: sessionId,
            });
            return response.data;
        },
        onSuccess: (data) => {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: data.response,
                timestamp: new Date().toISOString(),
            }]);
            setSessionId(data.session_id);
            setLogs(data.logs || []);
            updateGraphState(data.graph_state);
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || 'Failed to send message');
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Sorry, I encountered an error processing your request.',
                timestamp: new Date().toISOString(),
                error: true,
            }]);
        },
    });

    const handleSend = () => {
        if (!input.trim() || chatMutation.isPending) return;

        const userMessage = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date().toISOString(),
        };

        setMessages(prev => [...prev, userMessage]);
        chatMutation.mutate(input.trim());
        setInput('');

        // Reset graph to show activity
        setNodes(nds => nds.map(node => ({
            ...node,
            data: { ...node.data, status: 'pending' },
            style: { 
                background: '#0B101B', 
                border: '1px solid #1E293B', 
                borderRadius: '8px',
                padding: '10px 16px',
                color: '#F8FAFC'
            }
        })));
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const resetChat = () => {
        setMessages([]);
        setSessionId(null);
        setLogs([]);
        setNodes(initialNodes);
        setEdges(initialEdges);
        toast.success('Chat reset');
    };

    return (
        <div className="h-[calc(100vh-180px)] flex flex-col lg:flex-row gap-6" data-testid="agent-studio-page">
            {/* Chat Panel - 60% */}
            <Card className="flex-[3] flex flex-col bg-card/50 border-border/40 overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 py-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                            <Bot className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-base">Agent Chat</CardTitle>
                            <p className="text-xs text-muted-foreground">Test your support agent</p>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={resetChat} data-testid="reset-chat-btn">
                        <RefreshCcw className="w-4 h-4 mr-2" />
                        Reset
                    </Button>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
                    {/* Messages */}
                    <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                            {messages.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-64 text-center">
                                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                                        <Bot className="w-8 h-8 text-primary" />
                                    </div>
                                    <h3 className="font-semibold mb-2">Start a conversation</h3>
                                    <p className="text-sm text-muted-foreground max-w-sm">
                                        Ask the agent anything. It will use your knowledge base to provide accurate responses.
                                    </p>
                                </div>
                            )}

                            <AnimatePresence mode="popLayout">
                                {messages.map((message, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                                        data-testid={`message-${index}`}
                                    >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                            message.role === 'user' 
                                                ? 'bg-secondary' 
                                                : message.error 
                                                    ? 'bg-destructive/20' 
                                                    : 'bg-primary/20'
                                        }`}>
                                            {message.role === 'user' ? (
                                                <User className="w-4 h-4" />
                                            ) : (
                                                <Bot className={`w-4 h-4 ${message.error ? 'text-destructive' : 'text-primary'}`} />
                                            )}
                                        </div>
                                        <div className={`max-w-[80%] p-3 rounded-lg ${
                                            message.role === 'user'
                                                ? 'bg-primary text-primary-foreground'
                                                : message.error
                                                    ? 'bg-destructive/10 border border-destructive/30'
                                                    : 'bg-secondary'
                                        }`}>
                                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                            <span className="text-xs opacity-60 mt-1 block">
                                                {new Date(message.timestamp).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {chatMutation.isPending && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex gap-3"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                                        <Bot className="w-4 h-4 text-primary" />
                                    </div>
                                    <div className="bg-secondary p-3 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                            <span className="text-sm text-muted-foreground">Thinking...</span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    </ScrollArea>

                    {/* Input */}
                    <div className="p-4 border-t border-border/40">
                        <div className="flex gap-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask the agent something..."
                                className="flex-1"
                                disabled={chatMutation.isPending}
                                data-testid="chat-input"
                            />
                            <Button 
                                onClick={handleSend} 
                                disabled={!input.trim() || chatMutation.isPending}
                                className="glow-primary"
                                data-testid="send-message-btn"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Brain Panel - 40% */}
            <Card className="flex-[2] flex flex-col bg-card/50 border-border/40 overflow-hidden" data-testid="brain-panel">
                <Tabs defaultValue="graph" className="flex-1 flex flex-col">
                    <CardHeader className="border-b border-border/40 py-0 px-4">
                        <TabsList className="bg-transparent h-14 gap-4">
                            <TabsTrigger 
                                value="graph" 
                                className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                                data-testid="graph-tab"
                            >
                                <Workflow className="w-4 h-4 mr-2" />
                                Graph View
                            </TabsTrigger>
                            <TabsTrigger 
                                value="logs"
                                className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                                data-testid="logs-tab"
                            >
                                <FileJson className="w-4 h-4 mr-2" />
                                Logs
                            </TabsTrigger>
                        </TabsList>
                    </CardHeader>

                    <CardContent className="flex-1 p-0 overflow-hidden">
                        <TabsContent value="graph" className="h-full m-0">
                            <div className="h-full bg-background/50" data-testid="graph-view">
                                <ReactFlowProvider>
                                    <ReactFlow
                                        nodes={nodes}
                                        edges={edges}
                                        onNodesChange={onNodesChange}
                                        onEdgesChange={onEdgesChange}
                                        fitView
                                        attributionPosition="bottom-left"
                                        nodesDraggable={false}
                                        nodesConnectable={false}
                                        elementsSelectable={false}
                                        panOnDrag={true}
                                        zoomOnScroll={true}
                                        proOptions={{ hideAttribution: true }}
                                    >
                                        <Background color="#1E293B" gap={20} />
                                        <Controls />
                                    </ReactFlow>
                                </ReactFlowProvider>
                            </div>
                        </TabsContent>

                        <TabsContent value="logs" className="h-full m-0">
                            <ScrollArea className="h-full" data-testid="logs-view">
                                <div className="p-4 space-y-3">
                                    {logs.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-48 text-center">
                                            <FileJson className="w-12 h-12 text-muted-foreground/50 mb-3" />
                                            <p className="text-sm text-muted-foreground">
                                                Send a message to see RAG pipeline logs
                                            </p>
                                        </div>
                                    ) : (
                                        logs.map((log, index) => (
                                            <motion.div
                                                key={index}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                className="p-3 rounded-lg bg-secondary/50 border border-border/40"
                                                data-testid={`log-entry-${index}`}
                                            >
                                                <div className="flex items-center justify-between mb-2">
                                                    <Badge 
                                                        variant={log.type === 'error' ? 'destructive' : 'secondary'}
                                                        className="text-xs"
                                                    >
                                                        {log.type}
                                                    </Badge>
                                                    <span className="text-xs text-muted-foreground font-mono">
                                                        {new Date(log.timestamp).toLocaleTimeString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm mb-2">{log.message}</p>
                                                {log.data && Object.keys(log.data).length > 0 && (
                                                    <pre className="text-xs font-mono bg-background/50 p-2 rounded overflow-x-auto">
                                                        {JSON.stringify(log.data, null, 2)}
                                                    </pre>
                                                )}
                                            </motion.div>
                                        ))
                                    )}
                                </div>
                            </ScrollArea>
                        </TabsContent>
                    </CardContent>
                </Tabs>
            </Card>
        </div>
    );
};

export default AgentStudioPage;
