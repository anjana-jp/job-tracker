import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

export async function GET() {
  try {
    // Try to fetch companies table
    const { data, error } = await supabase.from("companies").select("*");

    if (error) throw error;

    return Response.json({
      success: true,
      message: "Database connected successfully!",
      companies_count: data.length,
      companies: data,
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Database connection failed!",
        error: error.message,
      },
      { status: 500 },
    );
  }
}
