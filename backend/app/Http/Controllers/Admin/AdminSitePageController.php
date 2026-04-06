<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SitePage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminSitePageController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => SitePage::all()]);
    }

    public function show(SitePage $sitePage): JsonResponse
    {
        return response()->json(['data' => $sitePage]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'slug' => 'required|string|unique:site_pages,slug|max:100',
            'title' => 'required|array',
            'content' => 'required|array',
            'is_published' => 'boolean',
        ]);

        $page = SitePage::create($validated);

        return response()->json(['data' => $page], 201);
    }

    public function update(Request $request, SitePage $sitePage): JsonResponse
    {
        $validated = $request->validate([
            'slug' => "sometimes|string|unique:site_pages,slug,{$sitePage->id}|max:100",
            'title' => 'sometimes|array',
            'content' => 'sometimes|array',
            'is_published' => 'sometimes|boolean',
        ]);

        $sitePage->update($validated);

        return response()->json(['data' => $sitePage->fresh()]);
    }

    public function destroy(SitePage $sitePage): JsonResponse
    {
        $sitePage->delete();

        return response()->json(['message' => 'Page deleted.']);
    }
}
