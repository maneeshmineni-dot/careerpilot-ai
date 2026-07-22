import { z } from 'zod';

export const startInterviewSchema = z.object({
  target_role: z.string(),
  interview_type: z.enum(['Technical', 'HR', 'Mixed']),
  topic: z.string(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  total_questions: z.number().min(1).max(20),
});

export const answerQuestionSchema = z.object({
  student_answer: z.string().min(1, "Answer cannot be empty"),
  experience_level: z.string(),
});
