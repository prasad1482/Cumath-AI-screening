export interface AssessmentResult {
  communication_clarity: number;
  patience_empathy: number;
  ability_to_simplify: number;
  warmth_encouragement: number;
  english_fluency: number;
  overall_score: number;
  recommendation: 'Strong Yes' | 'Yes' | 'Maybe' | 'No';
  strengths: string;
  concerns: string;
  summary: string;
}

export function buildAssessmentPrompt(transcript: string, candidateName: string): string {
  return `You are an expert hiring assessor for Cuemath, a leading math tutoring company for children. Your role is to assess tutor candidates based on their interview transcript.

CANDIDATE: ${candidateName}

TRANSCRIPT:
${transcript}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ASSESSMENT TASK:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Carefully read the entire transcript. Based ONLY on what the candidate said, score them on each dimension from 1 (poor) to 5 (excellent).

DIMENSIONS:
1. communication_clarity — Does the candidate express ideas clearly and in a structured way? Do they avoid excessive filler words?
2. patience_empathy — How do they describe handling a struggling or frustrated student? Do they demonstrate genuine care?
3. ability_to_simplify — Was their explanation of fractions creative, accurate, and age-appropriate? Did they use analogies?
4. warmth_encouragement — Is their overall tone warm, encouraging, and suitable for working with children?
5. english_fluency — Is their English vocabulary, grammar, and sentence construction confident and clear?

SCORING GUIDE:
5 = Excellent — exceeds expectations with specific, insightful responses
4 = Good — solid response, mostly on-point
3 = Average — adequate but generic
2 = Below average — vague or lacking depth
1 = Poor — inappropriate or very weak response

RECOMMENDATION:
- "Strong Yes" if total score >= 23
- "Yes" if total score is 18-22
- "Maybe" if total score is 13-17
- "No" if total score <= 12

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RESPOND ONLY WITH THIS EXACT JSON (no other text):
{
  "communication_clarity": <1-5>,
  "patience_empathy": <1-5>,
  "ability_to_simplify": <1-5>,
  "warmth_encouragement": <1-5>,
  "english_fluency": <1-5>,
  "strengths": "2-3 specific positive observations, include brief direct quotes from the candidate",
  "concerns": "1-2 specific areas to watch, or state 'None identified' if all dimensions score 4+",
  "summary": "A 2-3 sentence narrative assessment of this candidate as a potential Cuemath tutor",
  "recommendation": "<Strong Yes|Yes|Maybe|No>"
}`;
}

export function parseAssessment(raw: string): AssessmentResult {
  const parsed = JSON.parse(raw);
  const scores = [
    parsed.communication_clarity,
    parsed.patience_empathy,
    parsed.ability_to_simplify,
    parsed.warmth_encouragement,
    parsed.english_fluency,
  ].map(Number);
  const total = scores.reduce((a, b) => a + b, 0);

  return {
    communication_clarity: scores[0],
    patience_empathy: scores[1],
    ability_to_simplify: scores[2],
    warmth_encouragement: scores[3],
    english_fluency: scores[4],
    overall_score: parseFloat((total / 5).toFixed(1)),
    recommendation: parsed.recommendation,
    strengths: parsed.strengths,
    concerns: parsed.concerns,
    summary: parsed.summary,
  };
}
