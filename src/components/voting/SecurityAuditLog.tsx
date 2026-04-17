import { useVoting } from '@/context/VotingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SecurityAuditLog() {
  const { securityLogs } = useVoting();

  const getStatusIcon = (status: 'success' | 'warning' | 'error') => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-destructive" />;
    }
  };

  const getStatusColor = (status: 'success' | 'warning' | 'error') => {
    switch (status) {
      case 'success':
        return 'border-l-success bg-success/5';
      case 'warning':
        return 'border-l-warning bg-warning/5';
      case 'error':
        return 'border-l-destructive bg-destructive/5';
    }
  };

  return (
    <Card className="fixed bottom-4 right-4 w-80 shadow-strong z-50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          Security Audit Log
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-48 px-4 pb-4">
          {securityLogs.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              No security events logged yet
            </p>
          ) : (
            <div className="space-y-2">
              {securityLogs.map((log) => (
                <div
                  key={log.id}
                  className={cn(
                    'p-2 rounded-r-lg border-l-2 text-xs',
                    getStatusColor(log.status)
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {getStatusIcon(log.status)}
                    <span className="font-medium">{log.action}</span>
                  </div>
                  <p className="text-muted-foreground pl-6">{log.details}</p>
                  <div className="flex items-center gap-1 text-muted-foreground pl-6 mt-1">
                    <Clock className="w-3 h-3" />
                    <span className="text-[10px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
