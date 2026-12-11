<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BillController extends Controller
{
    public function index(Request $request)
    {
        $bills = Bill::with('student')
            ->when($request->status, fn($q, $status) => $q->where('status', $status))
            ->when($request->month, fn($q, $month) => $q->where('month', $month))
            ->when($request->year, fn($q, $year) => $q->where('year', $year))
            ->when($request->search, function ($q, $search) {
                $q->whereHas('student', function ($student) use ($search) {
                    $student->where('name', 'like', "%{$search}%")
                        ->orWhere('nis', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(20);

        return response()->json(['success' => true, 'data' => $bills]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|min:2020|max:2100',
            'amount' => 'required|numeric|min:1',
        ]);

        $students = Student::where('is_active', true)->get();

        $created = 0;
        $skipped = 0;

        foreach ($students as $student) {
            $bill = Bill::firstOrCreate(
                [
                    'student_id' => $student->id,
                    'month' => $data['month'],
                    'year' => $data['year'],
                ],
                [
                    'bill_number' => 'SPP-' . $data['year'] . '-' .
                        str_pad($data['month'], 2, '0', STR_PAD_LEFT) . '-' .
                        Str::upper(Str::random(8)),
                    'amount' => $data['amount'],
                    'status' => 'UNPAID',
                ]
            );

            $bill->wasRecentlyCreated ? $created++ : $skipped++;
        }

        return response()->json([
            'success' => true,
            'message' => 'Generate tagihan selesai',
            'data' => [
                'created' => $created,
                'skipped' => $skipped,
                'total_students' => $students->count(),
            ],
        ], 201);
    }

    public function show(Bill $bill)
    {
        return response()->json([
            'success' => true,
            'data' => $bill->load(['student', 'payments']),
        ]);
    }
}
