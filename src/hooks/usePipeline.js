import { useCallback } from 'react'
import { normalizeTicket, generateDraft } from '../utils/pipeline'

export function usePipeline(dispatch) {
  const runPipeline = useCallback(async (rawTicket) => {
    const jobId = `job-${rawTicket.ticket_id}`

    // Create job
    dispatch({
      type: 'ADD_JOB',
      payload: {
        job_id: jobId,
        ticket_id: rawTicket.ticket_id,
        ticket_title: rawTicket.title,
        stage: 'monitoring',
        started_at: Date.now(),
      }
    })

    // Normalize ticket (Monitor stage) — 800ms
    const normalized = normalizeTicket(rawTicket)

    // Insufficient content check
    if (normalized.word_count < 50) {
      dispatch({
        type: 'UPDATE_JOB_STAGE',
        payload: { job_id: jobId, stage: 'insufficient_content', error: 'Ticket thread has insufficient content (fewer than 50 words).' }
      })
      dispatch({ type: 'MOVE_JOB_TO_HISTORY', payload: { job_id: jobId } })
      return
    }

    await delay(800)
    dispatch({ type: 'UPDATE_JOB_STAGE', payload: { job_id: jobId, stage: 'drafting' } })

    // Generate draft (Draft Generator) — 2500ms
    const draft = generateDraft(normalized)
    await delay(2500)

    dispatch({ type: 'ADD_DRAFT', payload: draft })
    dispatch({ type: 'UPDATE_JOB_STAGE', payload: { job_id: jobId, stage: 'routing' } })

    // Routing dispatch — 600ms
    await delay(600)
    dispatch({ type: 'UPDATE_JOB_STAGE', payload: { job_id: jobId, stage: 'complete', completed_at: Date.now() } })
    dispatch({ type: 'MOVE_JOB_TO_HISTORY', payload: { job_id: jobId } })
  }, [dispatch])

  return { runPipeline }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
