import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const match_level = searchParams.get("match_level");
    const status = searchParams.get("status");
    const city = searchParams.get("city");
    const search = searchParams.get("search");

    // Pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    // Sort
    const sort_by = searchParams.get("sort_by") || "created_at";
    const sort_order = searchParams.get("sort_order") || "desc";

    let query = supabase
      .from("jobs")
      .select("*", { count: "exact" })
      .order(sort_by, { ascending: sort_order === "asc", nullsFirst: false })
      .range(from, to);

    if (match_level) query = query.eq("match_level", match_level);
    if (status) query = query.eq("status", status);
    if (city) query = query.eq("city", city);
    if (search) query = query.ilike("job_title", `%${search}%`);

    const { data, error, count } = await query;
    if (error) throw error;

    return Response.json({
      success: true,
      jobs: data,
      pagination: {
        total: count,
        page: page,
        limit: limit,
        total_pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, status, notes, applied_date } = body;

    const { error } = await supabase
      .from("jobs")
      .update({ status, notes, applied_date })
      .eq("id", id);

    if (error) throw error;

    return Response.json({
      success: true,
      message: "Job updated successfully!",
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    );
  }
}
