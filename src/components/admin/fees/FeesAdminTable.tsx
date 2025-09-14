'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  MoreHorizontal, 
  Eye, 
  CreditCard, 
  XCircle,
  CheckCircle,
  Clock,
  DollarSign
} from 'lucide-react';
import { Fee, formatCurrency, getFeeStatusBadgeVariant } from '@/lib/fees';
import { toast } from 'sonner';

interface FeesAdminTableProps {
  fees: Fee[];
  loading: boolean;
  onRefresh: () => void;
}

interface ActionDialogState {
  open: boolean;
  type: 'payment' | 'waive' | 'status' | null;
  fee: Fee | null;
}

export function FeesAdminTable({ fees, loading, onRefresh }: FeesAdminTableProps) {
  const [actionDialog, setActionDialog] = useState<ActionDialogState>({
    open: false,
    type: null,
    fee: null
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [waiveReason, setWaiveReason] = useState('');
  const [notes, setNotes] = useState('');

  const formatDate = (date: any) => {
    const d = date instanceof Date ? date : date.toDate();
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(d);
  };

  const handleAction = async (type: 'payment' | 'waive' | 'status', fee: Fee, newStatus?: string) => {
    try {
      setActionLoading(true);

      let endpoint = '';
      let body: any = {};

      switch (type) {
        case 'payment':
          endpoint = `/api/admin/fees/${fee.id}/payments`;
          body = {
            amount: parseFloat(paymentAmount),
            method: paymentMethod,
            notes
          };
          break;
        
        case 'waive':
          endpoint = `/api/admin/fees/${fee.id}/waive`;
          body = {
            reason: waiveReason,
            notes
          };
          break;
        
        case 'status':
          endpoint = `/api/admin/fees/${fee.id}/status`;
          body = {
            status: newStatus,
            notes
          };
          break;
      }

      const response = await fetch(endpoint, {
        method: type === 'payment' || type === 'waive' ? 'POST' : 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(body)
      });

      const result = await response.json();

      if (result.success) {
        toast.success(
          type === 'payment' ? 'Payment added successfully' :
          type === 'waive' ? 'Fee waived successfully' :
          'Fee status updated successfully'
        );
        onRefresh();
        closeDialog();
      } else {
        toast.error(result.message || 'Action failed');
      }
    } catch (error) {
      console.error('Action error:', error);
      toast.error('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const openDialog = (type: 'payment' | 'waive' | 'status', fee: Fee) => {
    setActionDialog({ open: true, type, fee });
    // Reset form values
    setPaymentAmount(fee.amount.toString());
    setPaymentMethod('credit_card');
    setWaiveReason('');
    setNotes('');
  };

  const closeDialog = () => {
    setActionDialog({ open: false, type: null, fee: null });
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 bg-muted rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (fees.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-muted-foreground">No fees found</div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="w-[70px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fees.map((fee) => (
              <TableRow key={fee.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{fee.ownerId}</div>
                    <div className="text-sm text-muted-foreground">
                      {fee.category}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{fee.name}</div>
                    {fee.description && (
                      <div className="text-sm text-muted-foreground">
                        {fee.description}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">
                    {formatCurrency(fee.amount, fee.currency)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={getFeeStatusBadgeVariant(fee.status)}>
                    {fee.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {formatDate(fee.dueDate)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-muted-foreground">
                    {formatDate(fee.updatedAt)}
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {fee.status !== 'paid' && (
                        <DropdownMenuItem onClick={() => openDialog('payment', fee)}>
                          <CreditCard className="mr-2 h-4 w-4" />
                          Add Payment
                        </DropdownMenuItem>
                      )}
                      {fee.status !== 'waived' && fee.status !== 'paid' && (
                        <DropdownMenuItem onClick={() => openDialog('waive', fee)}>
                          <XCircle className="mr-2 h-4 w-4" />
                          Waive Fee
                        </DropdownMenuItem>
                      )}
                      {fee.status === 'pending' && (
                        <DropdownMenuItem onClick={() => handleAction('status', fee, 'paid')}>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Mark as Paid
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Action Dialogs */}
      <Dialog open={actionDialog.open} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog.type === 'payment' && 'Add Payment'}
              {actionDialog.type === 'waive' && 'Waive Fee'}
              {actionDialog.type === 'status' && 'Update Status'}
            </DialogTitle>
            <DialogDescription>
              {actionDialog.fee && `${actionDialog.fee.name} - ${formatCurrency(actionDialog.fee.amount)}`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {actionDialog.type === 'payment' && (
              <>
                <div>
                  <Label htmlFor="amount">Payment Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label htmlFor="method">Payment Method</Label>
                  <select
                    id="method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="credit_card">Credit Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cash">Cash</option>
                    <option value="check">Check</option>
                    <option value="financial_aid">Financial Aid</option>
                  </select>
                </div>
              </>
            )}

            {actionDialog.type === 'waive' && (
              <div>
                <Label htmlFor="reason">Waive Reason</Label>
                <Textarea
                  id="reason"
                  value={waiveReason}
                  onChange={(e) => setWaiveReason(e.target.value)}
                  placeholder="Explain why this fee is being waived..."
                  rows={3}
                />
              </div>
            )}

            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes..."
                rows={2}
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (actionDialog.fee) {
                    handleAction(actionDialog.type!, actionDialog.fee);
                  }
                }}
                disabled={actionLoading || (actionDialog.type === 'waive' && !waiveReason.trim())}
              >
                {actionLoading ? 'Processing...' : 'Confirm'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
