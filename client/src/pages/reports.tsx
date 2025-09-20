import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import BottomNavigation from "@/components/bottom-navigation";
import { apiRequest } from "@/lib/queryClient";
import { BarChart3, User, TrendingUp } from "lucide-react";

export default function Reports() {
  const queryClient = useQueryClient();
  
  const { data: reports = [] } = useQuery({
    queryKey: ["/api/reports"],
  });

  const upvoteReportMutation = useMutation({
    mutationFn: async (reportId: string) => {
      const response = await apiRequest("POST", `/api/reports/${reportId}/upvote`, undefined);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-primary flex items-center">
            <BarChart3 className="mr-2 h-5 w-5" />
            Stock Reports
          </h1>
        </div>
      </header>

      <main className="pb-20">
        {/* Stats Cards */}
        <div className="px-4 py-4 grid grid-cols-2 gap-4">
          <div className="bg-card rounded-lg border border-border p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Your Reports</span>
            </div>
            <p className="text-2xl font-bold" data-testid="text-user-reports">0</p>
            <p className="text-xs text-muted-foreground">Reports submitted</p>
          </div>
          
          <div className="bg-card rounded-lg border border-border p-4">
            <div className="flex items-center space-x-2 mb-2">
              <User className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Community</span>
            </div>
            <p className="text-2xl font-bold" data-testid="text-total-reports">{reports.length}</p>
            <p className="text-xs text-muted-foreground">Total reports</p>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="px-4 py-4">
          <h2 className="text-lg font-semibold mb-4" data-testid="text-recent-reports">Recent Reports</h2>
          
          <div className="space-y-3">
            {reports.map((report: any) => (
              <div 
                key={report.id} 
                className="bg-card rounded-lg border border-border p-4"
                data-testid={`card-report-${report.id}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm" data-testid={`text-reporter-${report.id}`}>
                        {report.reportedBy}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <p className="text-sm text-foreground mb-2" data-testid={`text-report-content-${report.id}`}>
                      {report.content}
                    </p>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        report.status === 'in-stock' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                        report.status === 'low-stock' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                        'bg-red-100 text-red-800 border-red-200'
                      }`}>
                        {report.status.replace('-', ' ').toUpperCase()}
                      </span>
                      
                      <button 
                        className="flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        onClick={() => upvoteReportMutation.mutate(report.id)}
                        disabled={upvoteReportMutation.isPending}
                        data-testid={`button-upvote-${report.id}`}
                      >
                        <span>👍 {report.upvotes}</span>
                      </button>
                      
                      {report.isVerified && (
                        <span className="text-xs text-primary">✓ Verified</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <BottomNavigation currentPage="reports" />
    </div>
  );
}
