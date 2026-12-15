// Deterministic mock AI: no external API key or network request is required.
export function createTaskPlan(title) {
  const cleanTitle = title.trim();
  return {
    description: `Work on ${cleanTitle}. Define the expected result, complete the important activities, and review the final outcome.`,
    steps: [
      `Understand the goal of ${cleanTitle}`,
      "List the resources and information required",
      "Divide the work into smaller activities",
      "Complete the activities one by one",
      "Review the result and make improvements"
    ]
  };
}