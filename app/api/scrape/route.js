import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// Your target job titles
const JOB_TITLES = [
  "java developer",
  "backend developer",
  "software engineer",
  "fullstack developer",
  "full stack developer",
  "java engineer",
];

// Your skills
const SKILLS = [
  "java",
  "spring boot",
  "springboot",
  "postgresql",
  "rest api",
  "restful",
  "mongodb",
  "docker",
  "ci/cd",
  "jenkins",
  "aws",
  "groovy",
  "react",
  "next.js",
  "nextjs",
  "microservices",
  "kubernetes",
];

// Fetch jobs from Jobtech API
async function fetchJobsFromAPI(searchQuery) {
  const url = `${process.env.JOBTECH_API_URL}?q=${encodeURIComponent(searchQuery)}&limit=100`;

  const response = await fetch(url);
  const data = await response.json();

  return data.hits || [];
}

// Check how well a job matches your skills
function matchJob(job) {
  const title = (job.headline || "").toLowerCase();
  const description = (job.description?.text || "").toLowerCase();
  const combined = title + " " + description;

  // Check if title matches your target roles
  const titleMatch = JOB_TITLES.some((t) => combined.includes(t));
  if (!titleMatch) return null;

  // Count how many skills match
  const matchedSkills = SKILLS.filter((skill) =>
    combined.includes(skill.toLowerCase()),
  );

  if (matchedSkills.length === 0) return null;

  // Strong match = 3 or more skills found
  // Partial match = 1 or 2 skills found
  const matchLevel = matchedSkills.length >= 3 ? "strong" : "partial";

  return {
    matchLevel,
    matchedSkills: matchedSkills.join(", "),
  };
}

// Save job to Supabase
async function saveJob(job, matchResult) {
  const jobData = {
    job_title: job.headline || "Unknown Title",
    company_name: job.employer?.name || "Unknown Company",
    job_url:
      job.application_details?.url ||
      `https://arbetsformedlingen.se/platsbanken/annonser/${job.id}`,
    city: job.workplace_address?.city
      ? job.workplace_address.city
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase()) //First letter to UpperCase
      : "Sweden",
    country: "Sweden",
    match_level: matchResult.matchLevel,
    matched_skills: matchResult.matchedSkills,
    status: "not_applied",
    posted_date: job.publication_date?.split("T")[0] || null,
    job_type: job.employment_type?.label || null,
    experience_required: job.experience_required ? "Yes" : "No",
    found_date: new Date().toISOString().split("T")[0],
  };

  // Check if job already exists
  const { data: existing } = await supabase
    .from("jobs")
    .select("id")
    .eq("job_url", jobData.job_url)
    .single();

  if (existing) return "already_exists";

  // Save new job
  const { error } = await supabase.from("jobs").insert(jobData);

  if (error) throw error;
  return "saved";
}

// Main function
export async function GET() {
  try {
    let totalFound = 0;
    let totalSaved = 0;
    let totalSkipped = 0;

    // Search for each job title
    for (const title of JOB_TITLES) {
      const jobs = await fetchJobsFromAPI(title);

      for (const job of jobs) {
        const matchResult = matchJob(job);

        if (!matchResult) {
          totalSkipped++;
          continue;
        }

        const result = await saveJob(job, matchResult);

        if (result === "saved") totalSaved++;
        if (result === "already_exists") totalSkipped++;

        totalFound++;
      }
    }

    return Response.json({
      success: true,
      message: "Jobs fetched and saved successfully!",
      summary: {
        total_matched: totalFound,
        new_jobs_saved: totalSaved,
        already_existed: totalSkipped,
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
