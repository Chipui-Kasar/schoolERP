import { recordPaymentAction } from "@/app/actions/fees";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import type { FeeRecord } from "@/lib/types";
import { formatCurrency, formatDate, toDateInputValue } from "@/lib/utils";

interface PaymentFormProps {
  fees: FeeRecord[];
}

export function PaymentForm({ fees }: PaymentFormProps) {
  return (
    <Card className="rounded-[32px]">
      <div className="mb-5">
        <CardTitle>Record payment</CardTitle>
        <CardDescription className="mt-2">
          Payments update fee balances automatically through Supabase triggers.
        </CardDescription>
      </div>

      <form action={recordPaymentAction} className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2 lg:col-span-2">
          <label className="text-sm font-semibold text-slate-700">Fee record</label>
          <Select defaultValue={fees[0]?.id ?? ""} name="fee_id" required>
            <option value="">Select fee</option>
            {fees.map((fee) => (
              <option key={fee.id} value={fee.id}>
                {fee.studentName ?? "Student"} • {fee.title} • {formatCurrency(fee.dueAmount)} due • {formatDate(fee.dueDate)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Amount</label>
          <Input min="0" name="amount" required step="0.01" type="number" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Paid on</label>
          <Input defaultValue={toDateInputValue()} name="paid_on" required type="date" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Method</label>
          <Select defaultValue="cash" name="method">
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank transfer</option>
            <option value="cheque">Cheque</option>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Reference no.</label>
          <Input name="reference_no" placeholder="Optional transaction reference" />
        </div>
        <div className="lg:col-span-2">
          <SubmitButton size="lg">Save payment</SubmitButton>
        </div>
      </form>
    </Card>
  );
}
