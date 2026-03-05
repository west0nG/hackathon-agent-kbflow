export const mockTickets = [
  {
    ticket_id: "WIN-11-0482",
    title: "VPN Split-Tunnel Not Working on Windows 11",
    description: "User reports that after upgrading to Windows 11 22H2, Cisco AnyConnect connects successfully but internal resources (SharePoint, Jira, internal DNS) are unreachable. External sites work fine. Issue started immediately after OS update.",
    thread: [
      { author: "priya.sharma", body: "Checked event logs — Cisco TAP adapter (tap0901) missing from Device Manager after the update. Windows 11 22H2 removes legacy TAP adapters during upgrade.", timestamp: 1709558400000 },
      { author: "priya.sharma", body: "Resolution: (1) Uninstall Cisco AnyConnect completely via Programs & Features. (2) Download AnyConnect 4.10.08029 from the internal software portal. (3) Run installer as Administrator. (4) Reboot. (5) Reconnect VPN — TAP adapter now present, split-tunnel routes restored.", timestamp: 1709560200000 },
      { author: "priya.sharma", body: "Confirmed working. User can reach internal.company.com and SharePoint. Closing ticket.", timestamp: 1709562000000 }
    ],
    resolver_id: "priya.sharma",
    tags: ["vpn", "windows-11", "cisco-anyconnect", "network", "tap-adapter"],
    resolved_at: 1709562000000,
    category: "vpn_network"
  },
  {
    ticket_id: "SSO-OKTA-0291",
    title: "Okta SSO Redirect Loop on Salesforce",
    description: "Three users in the Sales org report being stuck in an infinite redirect loop when accessing Salesforce via Okta SSO. Login page loads, redirects to Okta, authenticates, redirects back to Salesforce login, repeat. Affects only users on Chrome 122. Firefox works fine.",
    thread: [
      { author: "james.okafor", body: "Reproduced on my machine with Chrome 122. Checked Okta logs — authentication is succeeding (200 response), but Salesforce is rejecting the SAML assertion. Suspect SameSite cookie policy change in Chrome 122.", timestamp: 1709472000000 },
      { author: "james.okafor", body: "Root cause: Chrome 122 enforces SameSite=Lax by default for cookies. Salesforce's session cookie is set without SameSite attribute, causing it to be blocked on cross-site POST (the SAML POST from Okta). Salesforce is aware — KB article SF-88102.", timestamp: 1709474400000 },
      { author: "james.okafor", body: "Workaround applied: In Salesforce Setup > Session Settings, enabled 'Use POST requests for cross-site SAML initiations'. Deployed. All three users confirmed working. Permanent fix is on Salesforce's roadmap for Spring '24 release.", timestamp: 1709476800000 }
    ],
    resolver_id: "james.okafor",
    tags: ["sso", "okta", "salesforce", "saml", "chrome", "cookies"],
    resolved_at: 1709476800000,
    category: "auth_sso"
  },
  {
    ticket_id: "HW-DOCK-0178",
    title: "Dual Monitors Not Detected via USB-C Dock After Laptop Sleep",
    description: "User's Dell WD22TB4 Thunderbolt dock stops sending signal to both external monitors after the laptop resumes from sleep. Monitors show 'No Signal'. Unplugging and re-plugging the Thunderbolt cable temporarily fixes it but the issue recurs every sleep cycle.",
    thread: [
      { author: "sofia.reyes", body: "Tested with a different Thunderbolt cable — same behavior. Updated Dell Dock Firmware from 01.00.21.00 to 01.00.24.00 using Dell Docking Station Firmware Update Utility. Did not resolve issue.", timestamp: 1709386000000 },
      { author: "sofia.reyes", body: "Found root cause: Intel Thunderbolt software power management was putting the TB controller into deep sleep. On resume, monitors weren't being re-enumerated. Fix: In Device Manager, under Intel Thunderbolt Controller properties > Power Management, unchecked 'Allow the computer to turn off this device to save power'.", timestamp: 1709389600000 },
      { author: "sofia.reyes", body: "User tested through 5 sleep/wake cycles — monitors wake correctly every time. Also updated Dell Display Manager to 2.2.0.40 to prevent display config reset on wake. Resolving.", timestamp: 1709392000000 }
    ],
    resolver_id: "sofia.reyes",
    tags: ["hardware", "thunderbolt", "dock", "monitors", "sleep", "dell"],
    resolved_at: 1709392000000,
    category: "hardware"
  },
  {
    ticket_id: "SW-TEAMS-0395",
    title: "Microsoft Teams Microphone Not Working After March Update",
    description: "Multiple users (7 confirmed) report that their microphone stopped working in Teams calls after the March 12 Windows update (KB5035942). Microphone works in other apps (Zoom, system recorder). Teams shows microphone as active but other participants cannot hear them.",
    thread: [
      { author: "tom.chen", body: "Confirmed on 3 machines. Rolled back KB5035942 on one test machine — microphone works again. The update modifies audio subsystem registry keys. This is a known issue per Microsoft's release health dashboard (TM738241).", timestamp: 1709300000000 },
      { author: "tom.chen", body: "Microsoft's suggested workaround: (1) Open Teams, go to Settings > Devices. (2) Under Microphone, switch to a different mic and back (forces audio pipeline reset). If that doesn't work: (3) Navigate to C:\\Users\\[username]\\AppData\\Roaming\\Microsoft\\Teams, delete the 'Cache' folder. (4) Restart Teams.", timestamp: 1709302400000 },
      { author: "tom.chen", body: "Deployed via MDM script to all 7 affected users. Cache clear + Teams restart resolved all cases. Microsoft permanent fix expected in April cumulative update. Documenting for future recurrence.", timestamp: 1709305600000 }
    ],
    resolver_id: "tom.chen",
    tags: ["teams", "microsoft", "audio", "microphone", "windows-update", "mdm"],
    resolved_at: 1709305600000,
    category: "software_install"
  },
  {
    ticket_id: "PERM-SHARE-0441",
    title: "SharePoint Marketing Folder Access Denied After Department Restructure",
    description: "Five users from the newly formed Growth Marketing team cannot access the /sites/Marketing/Shared Documents/Campaigns folder. They receive 'Access Denied' when navigating directly. The folder exists and is accessible to legacy Marketing team members. Department restructure occurred last week.",
    thread: [
      { author: "anika.patel", body: "Checked folder permissions in SharePoint Admin. The Campaigns folder has unique permissions (broken inheritance) set up 2 years ago. The 'Marketing-All' SharePoint group was not updated when the Growth Marketing team was created in Azure AD — the new team has a separate group 'GrowthMarketing-All'.", timestamp: 1709215000000 },
      { author: "anika.patel", body: "Resolution applied: (1) In SharePoint Admin, navigated to site > Site Permissions. (2) Located 'Marketing-All' group. (3) Added the 5 Growth Marketing users directly to 'Marketing-All' group as a short-term fix. Long-term: IT Ops to update the Campaigns folder to use AD group 'GrowthMarketing-All' with Contribute permissions.", timestamp: 1709218600000 },
      { author: "anika.patel", body: "All 5 users confirmed access. Raised follow-up task PERM-SHARE-0442 for IT Ops to implement the AD group permission alignment next maintenance window. Closing this ticket.", timestamp: 1709220000000 }
    ],
    resolver_id: "anika.patel",
    tags: ["sharepoint", "permissions", "access-denied", "azure-ad", "restructure"],
    resolved_at: 1709220000000,
    category: "access_permissions"
  }
]
