export const mockDraftTemplates = {
  vpn_network: {
    title: "VPN Split-Tunnel Fix for Windows 11 Remote Users (Cisco AnyConnect)",
    problem_summary: "After upgrading to Windows 11 22H2, Cisco AnyConnect VPN connects successfully but internal resources become unreachable. The upgrade silently removes the Cisco TAP network adapter required for split-tunnel routing.",
    symptoms: [
      "VPN shows 'Connected' but internal sites (SharePoint, Jira, internal DNS) are unreachable",
      "TAP adapter (tap0901) missing from Device Manager after OS upgrade",
      "External internet traffic works normally while on VPN"
    ],
    root_cause: "Windows 11 22H2 removes legacy TAP adapters during the upgrade process. Cisco AnyConnect 4.9.x and earlier ship with the tap0901 adapter, which is not reinstalled by default post-upgrade.",
    resolution_steps: [
      { order: 1, instruction: "Uninstall Cisco AnyConnect completely via Settings > Apps > Installed apps." },
      { order: 2, instruction: "Download Cisco AnyConnect 4.10.08029 from the internal software portal at software.company.com." },
      { order: 3, instruction: "Right-click the installer and select 'Run as Administrator'." },
      { order: 4, instruction: "Complete the installation wizard with default settings." },
      { order: 5, instruction: "Reboot the machine." },
      { order: 6, instruction: "Reconnect to VPN and verify internal resources are accessible." }
    ],
    affected_systems: ["Windows 11 22H2+", "Cisco AnyConnect 4.9.x and earlier"],
    tags: ["vpn", "windows-11", "cisco-anyconnect", "network", "tap-adapter"],
    confidence: "high"
  },
  auth_sso: {
    title: "Fixing Okta SSO Redirect Loop on Salesforce in Chrome 122+",
    problem_summary: "Users on Chrome 122 and later are caught in an infinite redirect loop when accessing Salesforce via Okta SSO. Authentication succeeds on the Okta side, but Salesforce rejects the SAML assertion due to a SameSite cookie policy enforcement change introduced in Chrome 122.",
    symptoms: [
      "Login page redirects to Okta, authenticates, returns to Salesforce login — infinite loop",
      "Issue only affects Chrome 122+; Firefox and Edge work correctly",
      "Okta logs show successful authentication (HTTP 200) with no errors"
    ],
    root_cause: "Chrome 122 enforces SameSite=Lax for cookies without an explicit SameSite attribute. Salesforce's session cookie lacks this attribute, causing it to be blocked during the cross-site SAML POST redirect from Okta back to Salesforce.",
    resolution_steps: [
      { order: 1, instruction: "In Salesforce, navigate to Setup > Security > Session Settings." },
      { order: 2, instruction: "Enable the option 'Use POST requests for cross-site SAML initiations'." },
      { order: 3, instruction: "Click Save." },
      { order: 4, instruction: "Ask affected users to clear browser cookies and attempt login again." }
    ],
    affected_systems: ["Salesforce (all editions)", "Chrome 122+", "Okta SSO"],
    tags: ["sso", "okta", "salesforce", "saml", "chrome", "cookies"],
    confidence: "high"
  },
  hardware: {
    title: "Dell Thunderbolt Dock Monitors Not Waking After Laptop Sleep",
    problem_summary: "External monitors connected via a Dell WD22TB4 Thunderbolt dock fail to receive signal after the host laptop resumes from sleep. The Thunderbolt controller enters deep sleep and does not re-enumerate displays on wake.",
    symptoms: [
      "Monitors display 'No Signal' after laptop wakes from sleep",
      "Unplugging and re-plugging Thunderbolt cable temporarily restores display",
      "Issue is consistent — occurs on every sleep/wake cycle"
    ],
    root_cause: "Intel Thunderbolt Controller power management is configured to power off the device during idle/sleep states. On resume, the TB controller does not reinitialize in time for the OS display enumeration pass, leaving monitors undetected.",
    resolution_steps: [
      { order: 1, instruction: "Open Device Manager (Win + X > Device Manager)." },
      { order: 2, instruction: "Expand 'System devices' and locate 'Intel Thunderbolt Controller'." },
      { order: 3, instruction: "Right-click > Properties > Power Management tab." },
      { order: 4, instruction: "Uncheck 'Allow the computer to turn off this device to save power'. Click OK." },
      { order: 5, instruction: "Update Dell Display Manager to version 2.2.0.40 or later from Dell's support site." },
      { order: 6, instruction: "Test by putting laptop to sleep and waking — monitors should activate automatically." }
    ],
    affected_systems: ["Dell WD22TB4 Thunderbolt Dock", "Intel Thunderbolt Controller", "Windows 10/11"],
    tags: ["hardware", "thunderbolt", "dock", "monitors", "sleep", "dell", "device-manager"],
    confidence: "medium"
  },
  software_install: {
    title: "Microsoft Teams Microphone Silent After Windows Update KB5035942",
    problem_summary: "The March 2024 Windows cumulative update KB5035942 modifies audio subsystem registry keys, causing Microsoft Teams to stop transmitting microphone audio on calls. The microphone appears active in Teams settings but remote participants cannot hear the user.",
    symptoms: [
      "Microphone indicator active in Teams but participants report no audio",
      "Microphone works correctly in Zoom, Windows Voice Recorder, and other apps",
      "Issue began immediately after installing Windows update KB5035942 (March 12, 2024)"
    ],
    root_cause: "KB5035942 modifies audio pipeline registry values that Teams relies on for exclusive microphone access mode. The update is documented by Microsoft as a known issue under tracking ID TM738241.",
    resolution_steps: [
      { order: 1, instruction: "In Microsoft Teams, open Settings (Ctrl+,) > Devices." },
      { order: 2, instruction: "Under Microphone, switch to a different microphone and back to reset the audio pipeline." },
      { order: 3, instruction: "If step 2 does not resolve: Close Teams completely (right-click system tray > Quit)." },
      { order: 4, instruction: "Navigate to C:\\Users\\[username]\\AppData\\Roaming\\Microsoft\\Teams." },
      { order: 5, instruction: "Delete the 'Cache' folder." },
      { order: 6, instruction: "Restart Microsoft Teams and test microphone on a test call." }
    ],
    affected_systems: ["Microsoft Teams (Win32)", "Windows 10/11 with KB5035942"],
    tags: ["teams", "microsoft", "audio", "microphone", "windows-update", "kb5035942"],
    confidence: "high"
  },
  access_permissions: {
    title: "Granting SharePoint Access After Department Restructure",
    problem_summary: "When departments are restructured and new Azure AD groups are created, SharePoint folders with unique permissions (broken inheritance) are not automatically updated to include the new groups. Users in the new department receive 'Access Denied' until permissions are manually corrected.",
    symptoms: [
      "Users from newly created department groups receive 'Access Denied' on existing SharePoint folders",
      "Legacy team members retain access without issue",
      "SharePoint Admin shows folder has unique permissions (broken inheritance)"
    ],
    root_cause: "The affected SharePoint folder had broken permission inheritance configured. The new department's Azure AD group was not added to the folder's unique permission set during the restructure. NOTE: Permanent fix (updating AD group bindings) is tracked in follow-up ticket PERM-SHARE-0442.",
    resolution_steps: [
      { order: 1, instruction: "In SharePoint Admin Center, navigate to the affected site > Site Permissions." },
      { order: 2, instruction: "Identify the SharePoint group that has Contribute or higher access to the target folder." },
      { order: 3, instruction: "Add the affected users to that SharePoint group as a short-term measure." },
      { order: 4, instruction: "Raise a follow-up IT Ops task to add the new department's AD group to the folder with Contribute permissions during the next maintenance window." }
    ],
    affected_systems: ["SharePoint Online", "Azure Active Directory"],
    tags: ["sharepoint", "permissions", "access-denied", "azure-ad", "department-restructure"],
    confidence: "low"
  }
}
