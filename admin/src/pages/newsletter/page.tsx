import { useState, useEffect } from "react";
import { Mail, Send, Users, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Define Types
interface Subscriber {
    id: number;
    email: string;
    status: 'active' | 'unsubscribed';
    created_at: string;
}

const API_BASE_URL = "/backend-api";

const NewsletterPage = () => {
    const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
    const [loadingSubscribers, setLoadingSubscribers] = useState(true);
    const [activeTab, setActiveTab] = useState<'compose' | 'subscribers'>('compose');

    // Compose State
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchSubscribers();
    }, []);

    const fetchSubscribers = async () => {
        setLoadingSubscribers(true);
        try {
            const response = await fetch(`${API_BASE_URL}/get-subscribers.php`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setSubscribers(data);
            } else {
                console.error("Invalid format", data);
                setSubscribers([]);
            }
        } catch (error) {
            console.error("Failed to fetch subscribers", error);
            setSubscribers([]);
        } finally {
            setLoadingSubscribers(false);
        }
    };

    const handleSend = async () => {
        if (!subject || !message) {
            alert("Please fill in both subject and message.");
            return;
        }

        const activeCount = subscribers.filter(s => s.status === 'active').length;
        if (!confirm(`Are you sure you want to send this to ${activeCount} active subscribers?`)) return;

        setSending(true);
        try {
            const response = await fetch(`${API_BASE_URL}/send-newsletter.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ subject, message, type: 'newsletter' })
            });
            const result = await response.json();

            if (response.ok) {
                alert(`Success: ${result.message} (Sent to ${result.recipient_count})`);
                setSubject("");
                setMessage("");
            } else {
                alert(`Error: ${result.message}`);
            }
        } catch (error) {
            console.error("Error sending newsletter", error);
            alert("Failed to send newsletter.");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Newsletter Management</h1>
                    <p className="text-muted-foreground mt-2">Manage subscribers and send updates.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={fetchSubscribers}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Refresh Data
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="bg-onyx/50 border-white/10 md:col-span-1">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            Total Subscribers
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-white">{subscribers.length}</div>
                        <p className="text-sm text-muted-foreground mt-1">
                            {subscribers.filter(s => s.status === 'active').length} Active
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Custom Tabs */}
            <div className="space-y-4">
                <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground bg-white/5 border border-white/10">
                    <button
                        onClick={() => setActiveTab('compose')}
                        className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${activeTab === 'compose' ? 'bg-background text-foreground shadow-sm bg-primary text-white' : 'hover:bg-white/5 hover:text-white'}`}
                    >
                        Check & Send
                    </button>
                    <button
                        onClick={() => setActiveTab('subscribers')}
                        className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${activeTab === 'subscribers' ? 'bg-background text-foreground shadow-sm bg-primary text-white' : 'hover:bg-white/5 hover:text-white'}`}
                    >
                        Subscribers List
                    </button>
                </div>

                {activeTab === 'compose' && (
                    <Card className="bg-onyx/50 border-white/10">
                        <CardHeader>
                            <CardTitle>Compose Newsletter</CardTitle>
                            <CardDescription>Send an email update to all active subscribers.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white">Subject Line</label>
                                <Input
                                    placeholder="e.g., Monthly Update: exciting news inside!"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="bg-black/20 border-white/10"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white">Message Body (HTML Supported)</label>
                                <Textarea
                                    placeholder="<p>Hello everyone,</p><p>Here is the latest news...</p>"
                                    className="min-h-[300px] font-mono text-sm bg-black/20 border-white/10"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground">Basic HTML tags are supported for formatting.</p>
                            </div>
                            <div className="flex justify-end">
                                <Button onClick={handleSend} disabled={sending || subscribers.filter(s => s.status === 'active').length === 0} className="bg-primary hover:bg-primary/80">
                                    {sending ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-2 h-4 w-4" />
                                            Send to {subscribers.filter(s => s.status === 'active').length} Subscribers
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {activeTab === 'subscribers' && (
                    <Card className="bg-onyx/50 border-white/10">
                        <CardHeader>
                            <CardTitle>Subscriber List</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="relative w-full overflow-auto">
                                <table className="w-full caption-bottom text-sm text-left">
                                    <thead className="[&_tr]:border-b">
                                        <tr className="border-b border-white/10 transition-colors hover:bg-white/5 data-[state=selected]:bg-muted">
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-gray-400">Email</th>
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-gray-400">Status</th>
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-gray-400">Joined Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="[&_tr:last-child]:border-0">
                                        {loadingSubscribers ? (
                                            <tr>
                                                <td colSpan={3} className="p-4 align-middle text-center">
                                                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                                </td>
                                            </tr>
                                        ) : subscribers.length === 0 ? (
                                            <tr>
                                                <td colSpan={3} className="p-4 align-middle text-center text-muted-foreground">
                                                    No subscribers yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            subscribers.map((sub) => (
                                                <tr key={sub.id} className="border-b border-white/10 transition-colors hover:bg-white/5 data-[state=selected]:bg-muted">
                                                    <td className="p-4 align-middle font-medium text-white">{sub.email}</td>
                                                    <td className="p-4 align-middle">
                                                        <Badge variant={sub.status === 'active' ? 'default' : 'secondary'} className={sub.status === 'active' ? 'bg-green-500/20 text-green-500 hover:bg-green-500/30' : ''}>
                                                            {sub.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="p-4 align-middle text-muted-foreground">
                                                        {new Date(sub.created_at).toLocaleDateString()}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default NewsletterPage;
