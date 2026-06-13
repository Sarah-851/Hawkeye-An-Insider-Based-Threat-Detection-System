import { useEffect, useState } from 'react';
import { MessageSquare, AlertTriangle, Eye, Filter, Brain } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FlaggedCommunication {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  riskLevel: 'high' | 'medium' | 'low';
  confidence: number;
  timestamp: string;
  suspiciousKeywords: string[];
  snippet: string;
  fullContent: string;
  intentCategory: string;
  recommendation: string;
}

const IntentDetection = () => {
  const [flaggedCommunications, setFlaggedCommunications] = useState<FlaggedCommunication[]>([]);
  const [riskFilter, setRiskFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedCommunication, setSelectedCommunication] = useState<string | null>(null);

  // 🔹 FETCH DATA (ONLY LOGIC CHANGE)
  useEffect(() => {
    fetch('http://localhost:5000/api/enriched/email')
      .then(res => res.json())
      .then(data => {
        const mapped: FlaggedCommunication[] = data.map((mail: any) => ({
          id: mail._id,
          sender: mail.sender,
          recipient: mail.receiver,
          subject: mail.subject,
          riskLevel: mail.risk_level.toLowerCase(),
          confidence: mail.riskScore,
          timestamp: new Date(mail.timestamp).toLocaleString(),
          suspiciousKeywords: mail.suspicious_keywords,
          snippet: mail.content_preview,
          fullContent: mail.full_content,
          intentCategory: mail.threat_type,
          recommendation: mail.recommended_action
        }));

        setFlaggedCommunications(mapped);
      })
      .catch(err => console.error('Failed to fetch enriched emails', err));
  }, []);

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const filteredCommunications = flaggedCommunications.filter(comm => {
    const matchesRisk = riskFilter === 'all' || comm.riskLevel === riskFilter;
    const matchesCategory = categoryFilter === 'all' || comm.intentCategory === categoryFilter;
    return matchesRisk && matchesCategory;
  });

  const highlightKeywords = (text: string, keywords: string[]) => {
    let highlightedText = text;
    keywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword})`, 'gi');
      highlightedText = highlightedText.replace(
        regex,
        '<mark class="bg-destructive/20 text-destructive font-semibold px-1 rounded">$1</mark>'
      );
    });
    return highlightedText;
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* SUMMARY CARDS (UNCHANGED) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Flagged Communications</CardTitle>
            <MessageSquare className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{flaggedCommunications.length}</div>
          </CardContent>
        </Card>

        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">High-Risk Intent</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {flaggedCommunications.filter(c => c.riskLevel === 'high').length}
            </div>
          </CardContent>
        </Card>

        {/* <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
            <Brain className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {flaggedCommunications.length
                ? Math.round(
                    flaggedCommunications.reduce((a, c) => a + c.confidence, 0) /
                    flaggedCommunications.length
                  )
                : 0}%
            </div>
          </CardContent>
        </Card> */}

        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Keywords Detected</CardTitle>
            <Eye className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {flaggedCommunications.reduce((a, c) => a + c.suspiciousKeywords.length, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FLAGGED COMMUNICATIONS LIST (UI UNCHANGED) */}
      <Card className="card-cyber">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-primary" />
              <span>Flagged Communications</span>
            </div>
            <div className="flex space-x-2">
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-40 bg-secondary/50">
                  <SelectValue placeholder="All Risk Levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="low">Low Risk</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48 bg-secondary/50">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Data Exfiltration">Data Exfiltration</SelectItem>
                  <SelectItem value="Job Seeking">Job Seeking</SelectItem>
                  <SelectItem value="Intellectual Property Theft">IP Theft</SelectItem>
                  <SelectItem value="Policy Violation">Policy Violation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {filteredCommunications.map(comm => (
            <div key={comm.id} className="p-6 rounded-lg bg-secondary/30 border border-border">
              <div className="flex items-center space-x-3">
                <span className="font-medium">{comm.sender}</span>
                <span className="text-muted-foreground">→</span>
                <span className="font-medium">{comm.recipient}</span>
                <Badge variant={getRiskColor(comm.riskLevel) as any}>
                  {comm.riskLevel.toUpperCase()}
                </Badge>
                <Badge variant="outline">{comm.intentCategory}</Badge>
              </div>

              <h3 className="font-semibold mt-2">Subject: {comm.subject}</h3>
              <p className="text-muted-foreground text-sm">{comm.timestamp}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                {comm.suspiciousKeywords.map((k, i) => (
                  <Badge key={i} variant="destructive" className="text-xs">
                    {k}
                  </Badge>
                ))}
              </div>

              <div
                className="mt-3 p-3 bg-background/50 rounded border"
                dangerouslySetInnerHTML={{
                  __html: highlightKeywords(comm.snippet, comm.suspiciousKeywords)
                }}
              />

              <div className="mt-3 p-3 bg-destructive/5 rounded border border-destructive/20">
                <span className="text-sm font-medium text-destructive">
                  Recommended Action:
                </span>
                <p className="text-sm">{comm.recommendation}</p>
              </div>

              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() =>
                  setSelectedCommunication(
                    selectedCommunication === comm.id ? null : comm.id
                  )
                }
              >
                {selectedCommunication === comm.id ? 'Hide Details' : 'View Full Content'}
              </Button>

              {selectedCommunication === comm.id && (
                <div
                  className="mt-4 p-4 bg-background/30 rounded border"
                  dangerouslySetInnerHTML={{
                    __html: highlightKeywords(comm.fullContent, comm.suspiciousKeywords)
                  }}
                />
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default IntentDetection;
