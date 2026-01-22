import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Upload,
    FileText,
    Trash2,
    Search,
    Plus,
    Loader2,
    CheckCircle2,
    AlertCircle,
    File
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';

const KnowledgeBasePage = () => {
    const { api } = useAuth();
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState('');
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [newDocName, setNewDocName] = useState('');
    const [newDocContent, setNewDocContent] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    const { data: documents, isLoading } = useQuery({
        queryKey: ['documents'],
        queryFn: async () => {
            const response = await api.get('/documents');
            return response.data;
        },
    });

    const createMutation = useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/documents', data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success('Document added to knowledge base');
            setIsUploadOpen(false);
            setNewDocName('');
            setNewDocContent('');
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || 'Failed to add document');
        },
    });

    const uploadMutation = useMutation({
        mutationFn: async (file) => {
            const formData = new FormData();
            formData.append('file', file);
            const response = await api.post('/documents/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success('File uploaded successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || 'Failed to upload file');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (docId) => {
            await api.delete(`/documents/${docId}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success('Document deleted');
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || 'Failed to delete document');
        },
    });

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            uploadMutation.mutate(files[0]);
        }
    }, [uploadMutation]);

    const handleFileSelect = (e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            uploadMutation.mutate(files[0]);
        }
    };

    const handleCreateDocument = () => {
        if (!newDocName.trim() || !newDocContent.trim()) {
            toast.error('Please fill in all fields');
            return;
        }
        createMutation.mutate({
            name: newDocName.trim(),
            content: newDocContent.trim(),
            doc_type: 'text',
        });
    };

    const filteredDocuments = documents?.filter(doc =>
        doc.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

    const statusBadge = (status) => {
        const config = {
            ready: { icon: CheckCircle2, variant: 'default', className: 'bg-green-500/20 text-green-400 border-green-500/30' },
            indexing: { icon: Loader2, variant: 'secondary', className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
            failed: { icon: AlertCircle, variant: 'destructive', className: 'bg-destructive/20 text-destructive border-destructive/30' },
        };
        const { icon: Icon, className } = config[status] || config.ready;
        return (
            <Badge variant="outline" className={className}>
                <Icon className={`w-3 h-3 mr-1 ${status === 'indexing' ? 'animate-spin' : ''}`} />
                {status}
            </Badge>
        );
    };

    return (
        <div className="space-y-8" data-testid="knowledge-base-page">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Knowledge Base</h1>
                    <p className="text-muted-foreground">Manage documents for your AI agent's context.</p>
                </div>
                <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                    <DialogTrigger asChild>
                        <Button className="glow-primary" data-testid="add-document-btn">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Document
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>Add New Document</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="doc-name">Document Name</Label>
                                <Input
                                    id="doc-name"
                                    placeholder="e.g., Product FAQ"
                                    value={newDocName}
                                    onChange={(e) => setNewDocName(e.target.value)}
                                    data-testid="doc-name-input"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="doc-content">Content</Label>
                                <Textarea
                                    id="doc-content"
                                    placeholder="Paste your document content here..."
                                    rows={8}
                                    value={newDocContent}
                                    onChange={(e) => setNewDocContent(e.target.value)}
                                    className="resize-none"
                                    data-testid="doc-content-input"
                                />
                            </div>
                            <Button
                                onClick={handleCreateDocument}
                                className="w-full"
                                disabled={createMutation.isPending}
                                data-testid="create-doc-btn"
                            >
                                {createMutation.isPending ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    'Create Document'
                                )}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Upload Zone */}
            <Card
                className={`bg-card/50 border-2 border-dashed transition-colors ${
                    isDragging ? 'border-primary bg-primary/5' : 'border-border/40'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                data-testid="upload-zone"
            >
                <CardContent className="py-12">
                    <div className="flex flex-col items-center justify-center text-center">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${
                            isDragging ? 'bg-primary/20' : 'bg-secondary'
                        }`}>
                            {uploadMutation.isPending ? (
                                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                            ) : (
                                <Upload className={`w-8 h-8 ${isDragging ? 'text-primary' : 'text-muted-foreground'}`} />
                            )}
                        </div>
                        <h3 className="font-semibold mb-2">
                            {isDragging ? 'Drop your file here' : 'Drag & drop files here'}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            Supports PDF, TXT, and other text files
                        </p>
                        <label htmlFor="file-upload">
                            <Button variant="outline" asChild disabled={uploadMutation.isPending}>
                                <span className="cursor-pointer" data-testid="browse-files-btn">
                                    Browse Files
                                </span>
                            </Button>
                            <input
                                id="file-upload"
                                type="file"
                                className="hidden"
                                accept=".pdf,.txt,.md,.doc,.docx"
                                onChange={handleFileSelect}
                                disabled={uploadMutation.isPending}
                            />
                        </label>
                    </div>
                </CardContent>
            </Card>

            {/* Documents Table */}
            <Card className="bg-card/50 border-border/40" data-testid="documents-table-card">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-semibold">Documents</CardTitle>
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search documents..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9"
                            data-testid="search-documents-input"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : filteredDocuments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                                <FileText className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="font-semibold mb-2">No documents yet</h3>
                            <p className="text-sm text-muted-foreground max-w-sm">
                                Upload or create documents to build your agent's knowledge base.
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-border/40">
                                    <TableHead>Name</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Chunks</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <AnimatePresence mode="popLayout">
                                    {filteredDocuments.map((doc) => (
                                        <motion.tr
                                            key={doc.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="border-border/40 hover:bg-secondary/30"
                                            data-testid={`doc-row-${doc.id}`}
                                        >
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                                        <File className="w-4 h-4 text-primary" />
                                                    </div>
                                                    {doc.name}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {doc.doc_type}
                                            </TableCell>
                                            <TableCell>{statusBadge(doc.status)}</TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {doc.chunks}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {new Date(doc.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => deleteMutation.mutate(doc.id)}
                                                    disabled={deleteMutation.isPending}
                                                    className="hover:bg-destructive/20 hover:text-destructive"
                                                    data-testid={`delete-doc-${doc.id}`}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default KnowledgeBasePage;
