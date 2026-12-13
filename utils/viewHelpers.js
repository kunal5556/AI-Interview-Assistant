const scoreSummaries = {
  good: "Strong performance",
  fair: "Decent, with room to improve",
  low: "Needs more practice"
};

const getScoreLevel = (score) => {
  if (score >= 75) {
    return "good";
  }
  if (score >= 50) {
    return "fair";
  }
  return "low";
};

const getScoreSummary = (score) => scoreSummaries[getScoreLevel(score)];

const formatDate = (date) => {
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
};

module.exports = { getScoreLevel, getScoreSummary, formatDate };
