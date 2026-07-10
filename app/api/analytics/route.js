import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

export async function GET() {
  try {
    // 1. Total counts
    const { count: total } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true });

    const { count: strong } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("match_level", "strong");

    const { count: partial } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("match_level", "partial");

    // 2. By status
    const { data: statusData } = await supabase.from("jobs").select("status");

    const by_status = statusData.reduce((acc, job) => {
      acc[job.status] = (acc[job.status] || 0) + 1;
      return acc;
    }, {});

    // 3. Top 10 cities
    const { data: cityData } = await supabase.from("jobs").select("city");

    const by_city = Object.entries(
      cityData.reduce((acc, job) => {
        if (job.city) acc[job.city] = (acc[job.city] || 0) + 1;
        return acc;
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([city, count]) => ({ city, count }));

    // 4. Top 10 companies
    const { data: companyData } = await supabase
      .from("jobs")
      .select("company_name");

    const by_company = Object.entries(
      companyData.reduce((acc, job) => {
        if (job.company_name)
          acc[job.company_name] = (acc[job.company_name] || 0) + 1;
        return acc;
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([company, count]) => ({ company, count }));

    // 5. Jobs expiring in 7 days
    const today = new Date();
    const next7days = new Date();
    next7days.setDate(today.getDate() + 7);

    const { data: expiring } = await supabase
      .from("jobs")
      .select("id, job_title, company_name, city, deadline, status")
      .gte("deadline", today.toISOString().split("T")[0])
      .lte("deadline", next7days.toISOString().split("T")[0])
      .neq("status", "applied")
      .neq("status", "skipped")
      .order("deadline", { ascending: true });

    // 6. Jobs by job type
    const { data: typeData } = await supabase.from("jobs").select("job_type");

    const by_job_type = Object.entries(
      typeData.reduce((acc, job) => {
        const type = job.job_type || "Unknown";
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({ type, count }));

    // 7. Remote vs onsite
    const { data: remoteData } = await supabase.from("jobs").select("remote");

    const by_remote = Object.entries(
      remoteData.reduce((acc, job) => {
        const type = job.remote || "Not Specified";
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({ type, count }));

    return Response.json({
      success: true,
      summary: { total, strong, partial },
      by_status,
      by_city,
      by_company,
      expiring_soon: expiring || [],
      by_job_type,
      by_remote,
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
