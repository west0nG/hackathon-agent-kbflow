import { createContext, useReducer, useCallback } from 'react'
import { usePipeline } from '../hooks/usePipeline'
import { buildArticle } from '../utils/pipeline'

export const AppContext = createContext(null)

const INITIAL_PUBLISHED = [
  {
    article_id: "KB-1709480000000",
    ticket_id: "NET-DNS-0201",
    resolver_name: "James Okafor",
    title: "Resolving Intermittent DNS Failures on Corporate Wi-Fi",
    problem_summary: "Devices connected to the corporate Wi-Fi network experience intermittent DNS resolution failures lasting 30–120 seconds. Issue is limited to internal DNS and does not affect devices on Ethernet.",
    symptoms: ["Websites fail to load with 'DNS_PROBE_FINISHED_NXDOMAIN'", "Issue resolves after 30–120 seconds without intervention", "Only affects Wi-Fi; wired connections unaffected"],
    root_cause: "The primary internal DNS server (10.0.1.10) was experiencing memory pressure due to a runaway zone transfer log, causing periodic query drops. Wi-Fi clients were not falling back to the secondary DNS server (10.0.1.11) correctly due to a misconfigured DHCP option 6.",
    resolution_steps: [
      { order: 1, instruction: "SSH into primary DNS server (10.0.1.10) as admin." },
      { order: 2, instruction: "Identify and truncate oversized zone transfer logs in /var/log/named/." },
      { order: 3, instruction: "In DHCP server, update Option 6 (DNS Servers) to list both 10.0.1.10 and 10.0.1.11." },
      { order: 4, instruction: "Push DHCP config update and verify clients receive both DNS entries via ipconfig /all." }
    ],
    affected_systems: ["Corporate Wi-Fi (all SSIDs)", "Internal DNS (BIND 9.16)", "DHCP Server"],
    tags: ["dns", "wifi", "dhcp", "network", "internal"],
    confidence: "high",
    kb_url: "https://confluence.example.com/kb/resolving-intermittent-dns-failures-corporate-wifi",
    published_at: 1709480000000,
  },
  {
    article_id: "KB-1709320000000",
    ticket_id: "AUTH-MFA-0156",
    resolver_name: "Priya Sharma",
    title: "Microsoft Authenticator Push Notifications Not Arriving on iOS 17",
    problem_summary: "Users who upgraded to iOS 17 stop receiving Microsoft Authenticator push notification MFA prompts. The Authenticator app is installed and notifications are enabled in iOS settings, but no push is delivered during sign-in.",
    symptoms: ["No push notification during Azure AD sign-in after iOS 17 upgrade", "Authenticator app shows no pending requests", "Workaround of using TOTP code works as fallback"],
    root_cause: "iOS 17 changed background app refresh handling for notification-heavy apps. Microsoft Authenticator requires explicit Background App Refresh permission, which iOS 17 resets to 'Off' for some apps during the upgrade.",
    resolution_steps: [
      { order: 1, instruction: "On the iPhone, go to Settings > General > Background App Refresh." },
      { order: 2, instruction: "Ensure Background App Refresh is set to 'Wi-Fi & Cellular Data' at the top level." },
      { order: 3, instruction: "Scroll to Microsoft Authenticator and enable Background App Refresh for it." },
      { order: 4, instruction: "Force-quit the Authenticator app and reopen it." },
      { order: 5, instruction: "Attempt a sign-in to trigger a push notification and confirm delivery." }
    ],
    affected_systems: ["iOS 17+", "Microsoft Authenticator", "Azure AD MFA"],
    tags: ["mfa", "authenticator", "ios", "azure-ad", "push-notifications"],
    confidence: "high",
    kb_url: "https://confluence.example.com/kb/microsoft-authenticator-push-ios-17",
    published_at: 1709320000000,
  }
]

const initialState = {
  pipeline: {
    activeJobs: [],
    history: [],
  },
  drafts: [],
  published: INITIAL_PUBLISHED,
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_JOB': {
      return {
        ...state,
        pipeline: {
          ...state.pipeline,
          activeJobs: [...state.pipeline.activeJobs, action.payload],
        }
      }
    }
    case 'UPDATE_JOB_STAGE': {
      const { job_id, stage, completed_at, error } = action.payload
      return {
        ...state,
        pipeline: {
          ...state.pipeline,
          activeJobs: state.pipeline.activeJobs.map(job =>
            job.job_id === job_id
              ? { ...job, stage, ...(completed_at ? { completed_at } : {}), ...(error ? { error } : {}) }
              : job
          ),
        }
      }
    }
    case 'MOVE_JOB_TO_HISTORY': {
      const { job_id } = action.payload
      const job = state.pipeline.activeJobs.find(j => j.job_id === job_id)
      if (!job) return state
      const history = [job, ...state.pipeline.history].slice(0, 20)
      return {
        ...state,
        pipeline: {
          activeJobs: state.pipeline.activeJobs.filter(j => j.job_id !== job_id),
          history,
        }
      }
    }
    case 'ADD_DRAFT': {
      // Avoid duplicate drafts for same ticket
      const exists = state.drafts.some(d => d.draft_id === action.payload.draft_id)
      if (exists) return state
      return { ...state, drafts: [...state.drafts, action.payload] }
    }
    case 'UPDATE_DRAFT_STATUS': {
      const { draft_id, status } = action.payload
      return {
        ...state,
        drafts: state.drafts.map(d => d.draft_id === draft_id ? { ...d, status } : d)
      }
    }
    case 'PUBLISH_DRAFT': {
      const { draft_id, article } = action.payload
      return {
        ...state,
        drafts: state.drafts.map(d => d.draft_id === draft_id ? { ...d, status: 'approved' } : d),
        published: [article, ...state.published],
      }
    }
    default:
      return state
  }
}

function AppProviderInner({ children, state, dispatch }) {
  const { runPipeline } = usePipeline(dispatch)

  const triggerTicket = useCallback((rawTicket) => {
    runPipeline(rawTicket)
  }, [runPipeline])

  const approveDraft = useCallback((draftId) => {
    const draft = state.drafts.find(d => d.draft_id === draftId)
    if (!draft) return
    const article = buildArticle(draft)
    dispatch({ type: 'PUBLISH_DRAFT', payload: { draft_id: draftId, article } })
  }, [state.drafts, dispatch])

  const editAndPublishDraft = useCallback((draftId, edits) => {
    const draft = state.drafts.find(d => d.draft_id === draftId)
    if (!draft) return
    const article = buildArticle(draft, edits)
    dispatch({ type: 'PUBLISH_DRAFT', payload: { draft_id: draftId, article } })
  }, [state.drafts, dispatch])

  const discardDraft = useCallback((draftId) => {
    dispatch({ type: 'UPDATE_DRAFT_STATUS', payload: { draft_id: draftId, status: 'discarded' } })
  }, [dispatch])

  const value = {
    ...state,
    dispatch,
    triggerTicket,
    approveDraft,
    editAndPublishDraft,
    discardDraft,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <AppProviderInner state={state} dispatch={dispatch}>
      {children}
    </AppProviderInner>
  )
}
