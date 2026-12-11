<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $students = Student::query()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('nis', 'like', "%{$search}%");
                });
            })
            ->when($request->class, fn($q, $class) => $q->where('class', $class))
            ->when($request->status, function ($q, $status) {
                $q->where('is_active', $status === 'active');
            })
            ->latest()
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $students,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nis' => 'required|string|max:50|unique:students,nis',
            'name' => 'required|string|max:255',
            'class' => 'required|string|max:50',
            'major' => 'nullable|string|max:100',
            'parent_name' => 'required|string|max:255',
            'parent_phone' => 'required|string|max:20',
        ]);

        $student = Student::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Siswa berhasil ditambahkan',
            'data' => $student,
        ], 201);
    }

    public function show(Student $student)
    {
        return response()->json([
            'success' => true,
            'data' => $student,
        ]);
    }

    public function update(Request $request, Student $student)
    {
        $validated = $request->validate([
            'nis' => 'sometimes|required|string|max:50|unique:students,nis,' . $student->id,
            'name' => 'sometimes|required|string|max:255',
            'class' => 'sometimes|required|string|max:50',
            'major' => 'nullable|string|max:100',
            'parent_name' => 'sometimes|required|string|max:255',
            'parent_phone' => 'sometimes|required|string|max:20',
            'is_active' => 'sometimes|boolean',
        ]);

        $student->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data siswa berhasil diperbarui',
            'data' => $student,
        ]);
    }

    public function destroy(Student $student)
    {
        if ($student->bills()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Siswa memiliki riwayat tagihan. Nonaktifkan saja.',
            ], 422);
        }

        $student->delete();

        return response()->json([
            'success' => true,
            'message' => 'Siswa berhasil dihapus',
        ]);
    }
}
