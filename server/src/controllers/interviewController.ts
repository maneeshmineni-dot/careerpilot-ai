import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { startInterviewSchema, answerQuestionSchema } from '../validation/schemas';
import { supabaseAdmin } from '../utils/supabase';
import { generateQuestion, evaluateAnswer, generateFinalReport, generateStudyPlan } from '../services/geminiService';

export const startInterview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const validatedData = startInterviewSchema.parse(req.body);

    // Create session in Supabase
    const { data: session, error } = await supabaseAdmin
      .from('interview_sessions')
      .insert({
        user_id: userId,
        target_role: validatedData.target_role,
        interview_type: validatedData.interview_type,
        topic: validatedData.topic,
        difficulty: validatedData.difficulty,
        total_questions: validatedData.total_questions,
        current_question_number: 1,
        status: 'in_progress',
        processing_status: 'generating_question'
      })
      .select('*')
      .single();

    if (error) throw error;

    // Trigger async question generation
    generateAndSaveQuestion(session.id, userId, session, []);

    res.json({ session_id: session.id });
  } catch (err: any) {
    if (err.errors) {
      return res.status(400).json({ error: 'Validation Error', details: err.errors });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to start interview' });
  }
};

const generateAndSaveQuestion = async (sessionId: string, userId: string, sessionContext: any, previousQuestions: string[]) => {
  try {
    const { data: profile } = await supabaseAdmin.from('profiles').select('experience_level, weak_technologies').eq('id', userId).single();
    
    const questionObj = await generateQuestion({
      target_role: sessionContext.target_role,
      interview_type: sessionContext.interview_type,
      topic: sessionContext.topic,
      difficulty: sessionContext.difficulty,
      experience_level: profile?.experience_level || 'Beginner',
      previous_questions: previousQuestions.join(', '),
      weak_areas: profile?.weak_technologies?.join(', ') || 'None'
    });

    const { data: qData, error } = await supabaseAdmin
      .from('interview_questions')
      .insert({
        session_id: sessionId,
        user_id: userId,
        question: questionObj.question,
        topic: questionObj.topic,
        difficulty: questionObj.difficulty,
        skill_tested: questionObj.skill_tested,
        expected_points: questionObj.expected_points,
        question_order: sessionContext.current_question_number
      })
      .select('*')
      .single();

    if (error) throw error;

    await supabaseAdmin
      .from('interview_sessions')
      .update({ processing_status: 'question_ready' })
      .eq('id', sessionId);
      
  } catch (err) {
    console.error('Error generating question:', err);
    await supabaseAdmin.from('interview_sessions').update({ processing_status: 'failed' }).eq('id', sessionId);
  }
};

export const submitAnswer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const sessionId = req.params.id;
    const validatedData = answerQuestionSchema.parse(req.body);

    // Verify session belongs to user
    const { data: session } = await supabaseAdmin.from('interview_sessions').select('*').eq('id', sessionId).eq('user_id', userId).single();
    if (!session) return res.status(404).json({ error: 'Session not found' });

    // Get current question
    const { data: question } = await supabaseAdmin.from('interview_questions').select('*').eq('session_id', sessionId).eq('question_order', session.current_question_number).single();
    if (!question) return res.status(404).json({ error: 'Question not found' });

    // Check if answer already exists
    const { data: existingAnswer } = await supabaseAdmin.from('interview_answers').select('id').eq('question_id', question.id).single();
    if (existingAnswer) return res.status(400).json({ error: 'Already answered this question' });

    await supabaseAdmin.from('interview_sessions').update({ processing_status: 'evaluating_answer' }).eq('id', sessionId);

    res.json({ message: 'Answer received, evaluating...' });

    // Process evaluation asynchronously
    processEvaluation(sessionId, userId, question, validatedData, session);

  } catch (err: any) {
    if (err.errors) return res.status(400).json({ error: 'Validation Error', details: err.errors });
    console.error(err);
    res.status(500).json({ error: 'Failed to submit answer' });
  }
};

const processEvaluation = async (sessionId: string, userId: string, question: any, answerData: any, session: any) => {
  try {
    const evaluation = await evaluateAnswer({
      question: question.question,
      expected_points: question.expected_points.join(', '),
      student_answer: answerData.student_answer,
      experience_level: answerData.experience_level
    });

    await supabaseAdmin.from('interview_answers').insert({
      question_id: question.id,
      session_id: sessionId,
      user_id: userId,
      student_answer: answerData.student_answer,
      score: evaluation.score,
      result: evaluation.result,
      correct_points: evaluation.correct_points,
      missing_points: evaluation.missing_points,
      incorrect_points: evaluation.incorrect_points,
      technical_feedback: evaluation.technical_feedback,
      communication_feedback: evaluation.communication_feedback,
      improved_answer: evaluation.improved_answer,
      follow_up_question: evaluation.follow_up_question,
      recommended_topic: evaluation.recommended_topic
    });

    if (session.current_question_number < session.total_questions) {
      await supabaseAdmin.from('interview_sessions').update({ 
        current_question_number: session.current_question_number + 1,
        processing_status: 'generating_question' 
      }).eq('id', sessionId);

      // Fetch previous questions
      const { data: prevQs } = await supabaseAdmin.from('interview_questions').select('question').eq('session_id', sessionId);
      const prevQTexts = prevQs?.map(q => q.question) || [];

      // Generate next question
      generateAndSaveQuestion(sessionId, userId, { ...session, current_question_number: session.current_question_number + 1 }, prevQTexts);
    } else {
      await supabaseAdmin.from('interview_sessions').update({ processing_status: 'saving_result' }).eq('id', sessionId);
    }
  } catch (err) {
    console.error('Error processing evaluation:', err);
    await supabaseAdmin.from('interview_sessions').update({ processing_status: 'failed' }).eq('id', sessionId);
  }
};

export const getInterviewDetails = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const sessionId = req.params.id;

    const { data: session } = await supabaseAdmin.from('interview_sessions').select('*').eq('id', sessionId).eq('user_id', userId).single();
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const { data: questions } = await supabaseAdmin.from('interview_questions').select('*').eq('session_id', sessionId).order('question_order', { ascending: true });
    const { data: answers } = await supabaseAdmin.from('interview_answers').select('*').eq('session_id', sessionId);

    // Hide expected points from frontend if not answered
    const sanitizedQuestions = questions?.map(q => {
      const answered = answers?.find(a => a.question_id === q.id);
      if (!answered) {
        return { ...q, expected_points: [] }; // Hide expected points
      }
      return q;
    });

    res.json({ session, questions: sanitizedQuestions, answers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch interview details' });
  }
};

export const completeInterview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const sessionId = req.params.id;

    // Verify session
    const { data: session } = await supabaseAdmin.from('interview_sessions').select('*').eq('id', sessionId).eq('user_id', userId).single();
    if (!session) return res.status(404).json({ error: 'Session not found' });

    if (session.status === 'completed') return res.status(400).json({ error: 'Interview already completed' });

    res.json({ message: 'Final report generation started' });

    // Generate final report asynchronously
    processFinalReport(sessionId, userId, session);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to complete interview' });
  }
};

const processFinalReport = async (sessionId: string, userId: string, session: any) => {
  try {
    const { data: answers } = await supabaseAdmin.from('interview_answers').select('score, result, recommended_topic, technical_feedback').eq('session_id', sessionId);
    
    const finalReport = await generateFinalReport({
      target_role: session.target_role,
      interview_type: session.interview_type,
      difficulty: session.difficulty,
      interview_results: answers
    });

    await supabaseAdmin.from('interview_sessions').update({
      status: 'completed',
      processing_status: 'completed',
      overall_score: finalReport.overall_score,
      performance_level: finalReport.performance_level,
      technical_summary: finalReport.technical_summary,
      communication_summary: finalReport.communication_summary,
      strong_areas: finalReport.strong_areas,
      weak_areas: finalReport.weak_areas,
      topics_to_revise: finalReport.topics_to_revise,
      next_difficulty: finalReport.next_difficulty,
      final_message: finalReport.final_message,
      completed_at: new Date().toISOString()
    }).eq('id', sessionId);

  } catch (err) {
    console.error('Error generating final report:', err);
    await supabaseAdmin.from('interview_sessions').update({ processing_status: 'failed' }).eq('id', sessionId);
  }
};
