import React, { useEffect, useState } from "react";
import {
  Users,
  Activity,
  AlertTriangle,
  Shield,
  TrendingUp,
  Clock,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { analyzeDashboard } from "@/api/mlApi";

const Dashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [colorMap, setColorMap] = useState<Record<string, string>>({});

  const getRandomColor = () => {
    const letters = "0123456789ABCDEF";
    let color = "#";
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };

  useEffect(() => {
    analyzeDashboard()
      .then((res) => {
        setData(res);
        const map: Record<string, string> = {};
        res.threat_distribution.forEach((entry: any) => {
          map[entry.name] = getRandomColor();
        });
        setColorMap(map);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="flex justify-center items-center h-screen text-muted-foreground">
        Loading live threat analytics...
      </div>
    );
  }

  const { summary, risk_trends, threat_distribution, recent_alerts } = data;

  // ✅ Correct badge variants
  const getRiskBadgeVariant = (risk: string) => {
    switch (risk.toLowerCase()) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
      default:
        return "outline";
    }
  };

  // ✅ Correct dot color
  const getRiskDotColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case "high":
        return "bg-destructive";
      case "medium":
        return "bg-yellow-500";
      case "low":
      default:
        return "bg-success";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold gradient-text">
          Security Operations Center
        </h1>
        <p className="text-muted-foreground mt-1">
          Real-time threat monitoring and insider risk analysis
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Users Monitored</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.total_records}</div>
          </CardContent>
        </Card>

        {/* <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Clusters</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.keys(summary.clusters).length}
            </div>
          </CardContent>
        </Card> */}

        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">High-Risk Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {summary.high_risk}
            </div>
          </CardContent>
        </Card>

        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Low-Risk Alerts</CardTitle>
            <Shield className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {summary.low_risk}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Trends */}
        <Card className="card-cyber">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Risk Score Trends (from ML)
            </CardTitle>
            <CardDescription>
              Distribution of risk levels over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={risk_trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line dataKey="highRisk" stroke="hsl(var(--destructive))" strokeWidth={2} />
                <Line dataKey="mediumRisk" stroke="#EAB308" strokeWidth={2} />
                <Line dataKey="lowRisk" stroke="hsl(var(--success))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Threat Distribution */}
        <Card className="card-cyber">
          <CardHeader>
            <CardTitle>Threat Distribution</CardTitle>
            <CardDescription>Threats classified by activity</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={threat_distribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={120}
                >
                  {threat_distribution.map((entry: any, i: number) => (
                    <Cell key={i} fill={colorMap[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Alerts */}
      <Card className="card-cyber">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Recent Security Alerts
          </CardTitle>
          <CardDescription>
            Latest threats detected by AI monitoring systems
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {recent_alerts.map((alert: any, i: number) => (
            <div
              key={i}
              className="flex justify-between items-center p-4 rounded-lg border bg-secondary/30"
            >
              <div className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full ${getRiskDotColor(alert.risk_level)}`} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{alert.User || "Unknown User"}</span>
                    <Badge
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${alert.risk_level === "High"
                          ? "bg-destructive text-white"
                          : alert.risk_level === "Medium"
                            ? "bg-yellow-500 text-black"
                            : "bg-green-600 text-white"
                        }`}
                    >
                      {alert.risk_level.toUpperCase()}
                    </Badge>

                  </div>
                  <p className="text-sm text-muted-foreground">
                    {alert.EventType || "Suspicious Activity"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
