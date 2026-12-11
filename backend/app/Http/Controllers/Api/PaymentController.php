<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'bill_id' => 'required|exists:bills,id',
        ]);

        $bill = Bill::findOrFail($data['bill_id']);

        if ($bill->status === 'PAID') {
            return response()->json([
                'success' => false,
                'message' => 'Tagihan sudah dibayar',
            ], 422);
        }

        $existing = $bill->payments()
            ->where('status', 'PENDING')
            ->first();

        if ($existing) {
            return response()->json([
                'success' => true,
                'message' => 'Transaksi pending sudah tersedia',
                'data' => $existing,
            ]);
        }

        $payment = Payment::create([
            'bill_id' => $bill->id,
            'transaction_id' => 'TRX-' . Str::upper(Str::uuid()),
            'amount' => $bill->amount,
            'status' => 'PENDING',
        ]);

        $bill->update(['status' => 'PENDING']);

        return response()->json([
            'success' => true,
            'message' => 'Transaksi berhasil dibuat',
            'data' => $payment,
        ], 201);
    }

    public function index(Request $request)
{
    $filters = $request->validate([
        'status' => 'nullable|in:PENDING,PAID,FAILED,EXPIRED',
        'month' => 'nullable|integer|min:1|max:12',
        'year' => 'nullable|integer|min:2020|max:2100',
        'search' => 'nullable|string|max:100',
    ]);

    $payments = Payment::with('bill.student')
        ->when($filters['status'] ?? null, function ($q, $status) {
            $q->where('status', $status);
        })
        ->when($filters['month'] ?? null, function ($q, $month) {
            $q->whereHas('bill', function ($bill) use ($month) {
                $bill->where('month', $month);
            });
        })
        ->when($filters['year'] ?? null, function ($q, $year) {
            $q->whereHas('bill', function ($bill) use ($year) {
                $bill->where('year', $year);
            });
        })
        ->when($filters['search'] ?? null, function ($q, $search) {
            $q->where(function ($query) use ($search) {
                $query->where('transaction_id', 'like', "%{$search}%")
                    ->orWhereHas('bill.student', function ($student) use ($search) {
                        $student->where('name', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%");
                    });
            });
        })
        ->latest()
        ->paginate(20);

    return response()->json([
        'success' => true,
        'data' => $payments,
    ]);
}
}