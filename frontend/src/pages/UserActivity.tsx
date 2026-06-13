import { useState, useEffect } from "react";
import { Search, Filter, Download, Eye } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import mlApi from "@/api/mlApi";

const UserActivity = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [activityFilter, setActivityFilter] = useState("all");
  const [userActivities, setUserActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch activity data
  useEffect(() => {
    mlApi
      .get("/useractivity")
      .then((res) => setUserActivities(res.data))
      .catch((err) => console.error("Error fetching user activity:", err))
      .finally(() => setLoading(false));
  }, []);

  // Filtering logic
  const filteredActivities = userActivities.filter((activity) => {
    const matchesSearch =
      activity.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.activity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.details.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRisk =
      riskFilter === "all" ||
      activity.risk.toLowerCase() === riskFilter;

    const matchesActivity =
      activityFilter === "all" ||
      activity.activity.toLowerCase().includes(activityFilter.toLowerCase());

    return matchesSearch && matchesRisk && matchesActivity;
  });

  const getRiskStyles = (risk: string) => {
    switch (risk.toLowerCase()) {
      case "high":
        return {
          dot: "bg-red-600",
          text: "text-red-600",
          badge: "bg-red-600 text-white",
        };
      case "medium":
        return {
          dot: "bg-yellow-500",
          text: "text-yellow-500",
          badge: "bg-yellow-500 text-black",
        };
      case "low":
      default:
        return {
          dot: "bg-green-600",
          text: "text-green-600",
          badge: "bg-green-600 text-white",
        };
    }
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-muted-foreground">
        Loading user activity...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">
            User Activity Monitoring
          </h1>
          <p className="text-muted-foreground mt-1">
            Track and analyze user behavior patterns across your organization
          </p>
        </div>
        <Button className="flex items-center space-x-2">
          <Download className="w-4 h-4" />
          <span>Export Report</span>
        </Button>
      </div>

      {/* Filters */}
      <Card className="card-cyber">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-primary" />
            <span>Activity Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search users, activities, or details..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-secondary/50"
              />
            </div>

            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-full md:w-48 bg-secondary/50">
                <SelectValue placeholder="Risk Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={activityFilter} onValueChange={setActivityFilter}>
              <SelectTrigger className="w-full md:w-48 bg-secondary/50">
                <SelectValue placeholder="Activity Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activities</SelectItem>
                <SelectItem value="login">Login</SelectItem>
                <SelectItem value="file">File</SelectItem>
                <SelectItem value="privilege">Privilege</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="card-cyber">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Eye className="w-5 h-5 text-primary" />
              <span>Recent User Activities</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {filteredActivities.length} activities found
            </Badge>
          </CardTitle>
          <CardDescription>
            Comprehensive log of user actions with AI-powered risk assessment
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Activity</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredActivities.map((activity, index) => (
                <TableRow key={index} className="hover:bg-secondary/30">
                  <TableCell className="font-medium">{activity.user}</TableCell>

                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {activity.activity}
                    </Badge>
                  </TableCell>

                  <TableCell className="max-w-xs">
                    <div className="truncate" title={activity.details}>
                      {activity.details}
                    </div>
                  </TableCell>

                  {/* 🔥 Correct Risk Cell */}
                  <TableCell>
                    {(() => {
                      const styles = getRiskStyles(activity.risk);

                      return (
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${styles.dot}`} />

                          <span className={`font-semibold ${styles.text}`}>
                            {activity.riskScore}
                          </span>

                          <Badge className={`text-xs ${styles.badge}`}>
                            {activity.risk.toUpperCase()}
                          </Badge>
                        </div>
                      );
                    })()}
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {activity.location}
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {activity.device}
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {activity.timestamp}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserActivity;
