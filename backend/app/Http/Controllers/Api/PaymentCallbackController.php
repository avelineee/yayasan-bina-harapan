<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\PaymentEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Database\QueryException;

class PaymentCallbackController extends Controller
{
    public function handle(Request $request)
    {
        // 1. Validasi signature sebelum memproses payload.
        $secret = config('services.payment_gateway.secret');
        $signature = $request->header('X-Gateway-Signature');

        if (!$secret || !$signature) {
            return response()->json([
                'success' => false,
                'message' => 'Missing callback signature or secret',
            ], 401);
        }

        $expected = hash_hmac(
            'sha256',
            $request->getContent(),
            $secret
        );

        if (!hash_equals($expected, $signature)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid callback signature',
            ], 401);
        }

        // 2. Validasi isi callback setelah signature valid.
        $data = $request->validate([
            'event_id' => 'required|string|max:255',
            'transaction_id' => 'required|string',
            'status' => 'required|in:PENDING,PAID,FAILED,EXPIRED',
            'amount' => 'required|numeric|min:0',
            'gateway_reference' => 'nullable|string',
        ]);

        try {
            return DB::transaction(function () use ($data) {

                // 3. Kunci transaksi agar callback bersamaan
                // tidak mengubah pembayaran secara bersamaan.
                $payment = Payment::where(
                    'transaction_id',
                    $data['transaction_id']
                )->lockForUpdate()->first();

                if (!$payment) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Transaction not found',
                    ], 404);
                }

                // 4. Pastikan nominal callback sesuai transaksi.
                if (
                    number_format((float) $payment->amount, 2, '.', '') !==
                    number_format((float) $data['amount'], 2, '.', '')
                ) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Payment amount mismatch',
                    ], 422);
                }

                // 5. Kunci tagihan yang berhubungan dengan pembayaran.
                $bill = $payment->bill()->lockForUpdate()->first();

                if (!$bill) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Related bill not found',
                    ], 422);
                }

                // 6. Simpan event. Unique event_id wajib ada di database.
                // Jika event yang sama dikirim ulang, insert akan gagal
                // dan seluruh transaksi akan di-rollback.
                $event = PaymentEvent::create([
                    'payment_id' => $payment->id,
                    'event_id' => $data['event_id'],
                    'event_type' => 'PAYMENT_STATUS_UPDATE',
                    'received_status' => $data['status'],
                    'payload' => $data,
                    'processed' => false,
                ]);

                $currentStatus = $payment->status;
                $incomingStatus = $data['status'];

                $shouldUpdate = false;
                $note = '';

                // 7. Aturan transisi status.

                // PAID tidak boleh diturunkan menjadi status lain.
                if ($currentStatus === 'PAID') {
                    $note = 'Ignored: payment already PAID';
                }

                // PAID boleh mengonfirmasi transaksi yang sebelumnya
                // FAILED atau EXPIRED.
                elseif ($incomingStatus === 'PAID') {
                    $shouldUpdate = true;
                    $note = 'Payment successfully confirmed as PAID';
                }

                // PENDING hanya boleh berlaku jika transaksi
                // masih berstatus PENDING.
                elseif ($incomingStatus === 'PENDING') {
                    if ($currentStatus === 'PENDING') {
                        $shouldUpdate = true;
                        $note = 'Payment remains PENDING';
                    } else {
                        $note = 'Ignored: stale PENDING callback';
                    }
                }

                // FAILED dan EXPIRED hanya boleh mengubah PENDING.
                // Keduanya tidak boleh saling menimpa.
                elseif (in_array($incomingStatus, ['FAILED', 'EXPIRED'])) {
                    if ($currentStatus === 'PENDING') {
                        $shouldUpdate = true;
                        $note = "Payment status updated to {$incomingStatus}";
                    } else {
                        $note = 'Ignored: payment already has a final non-PAID status';
                    }
                }

                // 8. Update pembayaran dan tagihan secara atomik.
                if ($shouldUpdate) {
                    $payment->update([
                        'status' => $incomingStatus,
                        'gateway_reference' =>
                            $data['gateway_reference']
                            ?? $payment->gateway_reference,
                        'paid_at' => $incomingStatus === 'PAID'
                            ? ($payment->paid_at ?? now())
                            : null,
                    ]);

                    if ($incomingStatus === 'PAID') {
                        $bill->update([
                            'status' => 'PAID',
                            'paid_at' => $bill->paid_at ?? now(),
                        ]);
                    } elseif (
                        in_array($incomingStatus, ['FAILED', 'EXPIRED'])
                        && $bill->status !== 'PAID'
                    ) {
                        $bill->update([
                            'status' => 'UNPAID',
                            'paid_at' => null,
                        ]);
                    }
                }

                // Jika payment sudah PAID, pastikan tagihannya juga PAID.
                elseif ($currentStatus === 'PAID' && $bill->status !== 'PAID') {
                    $bill->update([
                        'status' => 'PAID',
                        'paid_at' => $bill->paid_at ?? now(),
                    ]);
                }

                // 9. Tandai event sudah selesai diproses.
                $event->update([
                    'processed' => true,
                    'processing_note' => $note,
                    'processed_at' => now(),
                ]);

                return response()->json([
                    'success' => true,
                    'message' => $note,
                    'data' => [
                        'transaction_id' => $payment->transaction_id,
                        'previous_status' => $currentStatus,
                        'received_status' => $incomingStatus,
                        'current_status' => $payment->fresh()->status,
                    ],
                ]);
            });

        } catch (QueryException $e) {

            // 10. Tangani event duplikat berdasarkan unique constraint.
            if (in_array($e->getCode(), ['23000', '23505'])) {
                return response()->json([
                    'success' => true,
                    'message' => 'Duplicate event ignored',
                ]);
            }

            Log::error('Payment callback database error', [
                'event_id' => $data['event_id'],
                'transaction_id' => $data['transaction_id'],
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Callback processing failed',
            ], 500);
        }
    }
}
