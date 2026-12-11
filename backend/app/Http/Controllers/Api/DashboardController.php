<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Bill;
use App\Models\Payment;
use App\Models\PaymentEvent;


class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'total_students' => Student::where('is_active', true)->count(),
                'total_bills' => Bill::count(),
                'paid_bills' => Bill::where('status', 'PAID')->count(),
                'unpaid_bills' => Bill::where('status', 'UNPAID')->count(),
                'pending_bills' => Bill::where('status', 'PENDING')->count(),
                'total_revenue' => Bill::where('status', 'PAID')->sum('amount'),
                'total_transactions' => Payment::count(),
                'total_events' => PaymentEvent::count(),
            ],
        ]);
    }
}
