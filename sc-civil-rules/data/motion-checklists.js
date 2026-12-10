window.SC_DATA=window.SC_DATA||{};window.SC_DATA["motion-checklists.json"]={
  "version": 1,
  "venue": {
    "county": "Greenville",
    "court": "Court of Common Pleas",
    "circuit": "Thirteenth Judicial Circuit"
  },
  "sharedItemGroups": {
    "caption": [
      {
        "id": "plaintiff",
        "label": "Plaintiff name as it should appear on the caption",
        "kind": "short",
        "caseField": "plaintiff",
        "required": true,
        "section": "caption"
      },
      {
        "id": "defendant",
        "label": "Defendant name as it should appear on the caption",
        "kind": "short",
        "caseField": "defendant",
        "required": true,
        "section": "caption"
      },
      {
        "id": "caseNumber",
        "label": "Civil action number (for example 2024-CP-23-01234)",
        "kind": "short",
        "caseField": "caseNumber",
        "required": true,
        "section": "caption"
      },
      {
        "id": "movingParty",
        "label": "Moving party name",
        "kind": "short",
        "caseField": "movingParty",
        "required": true,
        "section": "caption"
      },
      {
        "id": "opposingParty",
        "label": "Opposing party name",
        "kind": "short",
        "caseField": "opposingParty",
        "required": true,
        "section": "caption"
      }
    ],
    "counsel": [
      {
        "id": "counselName",
        "label": "Moving counsel name",
        "kind": "short",
        "caseField": "counselName",
        "required": true,
        "section": "counsel"
      },
      {
        "id": "counselBarNumber",
        "label": "Moving counsel South Carolina Bar number",
        "kind": "short",
        "caseField": "counselBarNumber",
        "required": true,
        "section": "counsel"
      },
      {
        "id": "counselAddress",
        "label": "Moving counsel mailing address",
        "kind": "short",
        "caseField": "counselAddress",
        "required": true,
        "section": "counsel"
      },
      {
        "id": "counselEmail",
        "label": "Moving counsel email",
        "kind": "short",
        "caseField": "counselEmail",
        "required": true,
        "section": "counsel"
      },
      {
        "id": "counselPhone",
        "label": "Moving counsel phone",
        "kind": "short",
        "caseField": "counselPhone",
        "required": true,
        "section": "counsel"
      },
      {
        "id": "opposingCounselName",
        "label": "Opposing counsel name (or opposing party if unrepresented)",
        "kind": "short",
        "caseField": "opposingCounselName",
        "required": true,
        "section": "counsel"
      }
    ],
    "certificateOfService": [
      {
        "id": "servedPersons",
        "label": "Who will be served with this motion",
        "kind": "short",
        "caseField": "servedPersons",
        "required": true,
        "section": "certificate",
        "paragraphTemplate": "I certify that I served this motion on {{servedPersons}}."
      },
      {
        "id": "serviceMethod",
        "label": "How it will be served (e-file, email, mail, or hand delivery)",
        "kind": "short",
        "caseField": "serviceMethod",
        "required": true,
        "section": "certificate"
      },
      {
        "id": "certificateOfServiceDate",
        "label": "Certificate of service date (YYYY-MM-DD)",
        "kind": "date",
        "caseField": "certificateOfServiceDate",
        "required": true,
        "section": "certificate"
      }
    ]
  },
  "motionTypes": [
    {
      "id": "compel",
      "label": "Compel",
      "titleTemplate": "MOTION TO COMPEL",
      "rules": [
        "Rule 37, SCRCP",
        "Rule 11, SCRCP",
        "Thirteenth Circuit memorandum, Motions to Compel (approved Feb. 13, 2026)"
      ],
      "itemGroupRefs": ["caption", "counsel", "certificateOfService"],
      "deadlines": [
        {
          "id": "file",
          "label": "When the motion must be filed",
          "fromField": "discoveryResponseDueDate",
          "days": 0,
          "countMethod": "calendar"
        },
        {
          "id": "serve",
          "label": "When it must be served",
          "fromField": "discoveryResponseDueDate",
          "days": 0,
          "countMethod": "calendar",
          "sameAs": "file"
        },
        {
          "id": "reply",
          "label": "When a reply is due if the other side opposes",
          "fromField": "oppositionServedDate",
          "days": 5,
          "countMethod": "under7"
        }
      ],
      "items": [
        {
          "id": "discoveryVehicle",
          "label": "What discovery is at issue (interrogatories, production, admissions, or deposition)",
          "kind": "short",
          "caseField": "discoveryVehicle",
          "required": true,
          "section": "body",
          "paragraphTemplate": "On {{discoveryServedDate}}, {{movingParty}} served {{discoveryVehicle}} on {{opposingParty}}."
        },
        {
          "id": "discoveryServedDate",
          "label": "Date the discovery was served (YYYY-MM-DD)",
          "kind": "date",
          "caseField": "discoveryServedDate",
          "required": true,
          "section": "body"
        },
        {
          "id": "discoveryResponseDueDate",
          "label": "Date the discovery response was due (YYYY-MM-DD)",
          "kind": "date",
          "caseField": "discoveryResponseDueDate",
          "required": true,
          "section": "body",
          "paragraphTemplate": "The time to respond ran on {{discoveryResponseDueDate}}. {{opposingParty}} has not provided complete responses."
        },
        {
          "id": "oralConferenceHeld",
          "label": "Did moving counsel confer orally or in person with opposing counsel in a good-faith effort to resolve this dispute",
          "kind": "yesno",
          "caseField": "oralConferenceHeld",
          "required": true,
          "section": "body",
          "readyWhen": { "equals": true },
          "paragraphWhenTrue": "Counsel for {{movingParty}} conferred orally or in person with opposing counsel in a good-faith effort to resolve this matter, as required by Rule 11, SCRCP, and as this Circuit requests for Motions to Compel.",
          "paragraphWhenFalse": "Counsel has not conferred orally or in person with opposing counsel. Under the Thirteenth Circuit memorandum on Motions to Compel, this motion is not ready to file."
        },
        {
          "id": "conferenceDate",
          "label": "Date of that oral or in-person conference (YYYY-MM-DD)",
          "kind": "date",
          "caseField": "conferenceDate",
          "required": true,
          "section": "body",
          "paragraphTemplate": "That conference took place on {{conferenceDate}}."
        },
        {
          "id": "conferenceResult",
          "label": "What remained unresolved after the conference",
          "kind": "short",
          "caseField": "conferenceResult",
          "required": true,
          "section": "body",
          "paragraphTemplate": "The conference did not resolve the following: {{conferenceResult}}."
        },
        {
          "id": "requestedRelief",
          "label": "What the Court should order the other side to do",
          "kind": "short",
          "caseField": "requestedRelief",
          "required": true,
          "section": "body",
          "paragraphTemplate": "{{movingParty}} asks the Court to compel {{opposingParty}} to {{requestedRelief}}."
        },
        {
          "id": "notSeekingDayOfHearingResolution",
          "label": "Confirm: this motion does not ask the Court to resolve the dispute for the first time on the hearing date without a prior oral conference",
          "kind": "yesno",
          "caseField": "notSeekingDayOfHearingResolution",
          "required": true,
          "section": "body",
          "readyWhen": { "equals": true },
          "paragraphWhenTrue": "This motion does not ask the Court to take up a discovery dispute for the first time on the day of the hearing. Counsel conferred before filing.",
          "paragraphWhenFalse": "This motion would ask the Court to take up the dispute without the Circuit's requested prior oral conference. It is not ready to file."
        }
      ]
    },
    {
      "id": "rule-59e-52b",
      "label": "Rule 59(e) / 52(b)",
      "titleTemplate": "MOTION TO ALTER OR AMEND UNDER RULE 59(e) AND RULE 52(b)",
      "rules": [
        "Rule 59(e), SCRCP",
        "Rule 52(b), SCRCP",
        "Rule 59(g), SCRCP",
        "Thirteenth Circuit memorandum, Motion to Reconsider under Rule 59(e) (approved Feb. 13, 2026)"
      ],
      "itemGroupRefs": ["caption", "counsel", "certificateOfService"],
      "deadlines": [
        {
          "id": "file",
          "label": "When the motion must be filed",
          "fromField": "orderReceivedDate",
          "days": 10,
          "countMethod": "calendar"
        },
        {
          "id": "serve",
          "label": "When it must be served",
          "fromField": "orderReceivedDate",
          "days": 10,
          "countMethod": "calendar",
          "sameAs": "file"
        },
        {
          "id": "reply",
          "label": "When a reply is due if the other side opposes",
          "fromField": "oppositionServedDate",
          "days": 5,
          "countMethod": "under7"
        }
      ],
      "items": [
        {
          "id": "orderTitle",
          "label": "Title or date of the order or judgment to alter or amend",
          "kind": "short",
          "caseField": "orderTitle",
          "required": true,
          "section": "body",
          "paragraphTemplate": "{{movingParty}} moves under Rule 59(e), SCRCP, to alter or amend {{orderTitle}}."
        },
        {
          "id": "orderReceivedDate",
          "label": "Date of receipt of the entry of the order (YYYY-MM-DD)",
          "kind": "date",
          "caseField": "orderReceivedDate",
          "required": true,
          "section": "body",
          "paragraphTemplate": "{{movingParty}} received entry of that order on {{orderReceivedDate}}. This motion is filed within ten days of that receipt."
        },
        {
          "id": "grounds59e",
          "label": "Short statement of the ground (not a drafted argument)",
          "kind": "short",
          "caseField": "grounds59e",
          "required": true,
          "section": "body",
          "paragraphTemplate": "The ground for this motion is: {{grounds59e}}."
        },
        {
          "id": "alsoRule52b",
          "label": "Also seek amended or additional findings under Rule 52(b)",
          "kind": "yesno",
          "caseField": "alsoRule52b",
          "required": true,
          "section": "body",
          "paragraphWhenTrue": "{{movingParty}} also moves under Rule 52(b), SCRCP, for amended or additional findings.",
          "paragraphWhenFalse": "This motion is made under Rule 59(e), SCRCP, and does not also invoke Rule 52(b)."
        },
        {
          "id": "copyToJudgeEmailed",
          "label": "Will a copy be emailed to the judge's law clerk as the Greenville memo directs for Rule 59(g)",
          "kind": "yesno",
          "caseField": "copyToJudgeEmailed",
          "required": true,
          "section": "body",
          "readyWhen": { "equals": true },
          "paragraphWhenTrue": "A copy of this motion will be provided to the Judge by email to the Judge's law clerk, as Rule 59(g), SCRCP, and the Thirteenth Circuit memorandum require.",
          "paragraphWhenFalse": "A copy has not been arranged for the Judge's law clerk. Under the Thirteenth Circuit memorandum, that copy should be emailed before this motion is treated as complete."
        },
        {
          "id": "judgeLawClerkEmail",
          "label": "Judge's law clerk email",
          "kind": "short",
          "caseField": "judgeLawClerkEmail",
          "required": true,
          "section": "body"
        }
      ]
    },
    {
      "id": "leave-to-amend",
      "label": "Leave to amend",
      "titleTemplate": "MOTION FOR LEAVE TO AMEND",
      "rules": ["Rule 15, SCRCP", "Rule 11, SCRCP"],
      "itemGroupRefs": ["caption", "counsel", "certificateOfService"],
      "deadlines": [
        {
          "id": "file",
          "label": "When the motion must be filed",
          "fromField": "certificateOfServiceDate",
          "days": 0,
          "countMethod": "calendar"
        },
        {
          "id": "serve",
          "label": "When it must be served",
          "fromField": "certificateOfServiceDate",
          "days": 0,
          "countMethod": "calendar",
          "sameAs": "file"
        },
        {
          "id": "reply",
          "label": "When a reply is due if the other side opposes",
          "fromField": "oppositionServedDate",
          "days": 5,
          "countMethod": "under7"
        }
      ],
      "items": [
        {
          "id": "pleadingToAmend",
          "label": "Which pleading will be amended (complaint, answer, or other)",
          "kind": "short",
          "caseField": "pleadingToAmend",
          "required": true,
          "section": "body",
          "paragraphTemplate": "{{movingParty}} moves under Rule 15, SCRCP, for leave to amend the {{pleadingToAmend}}."
        },
        {
          "id": "amendmentDescription",
          "label": "Short description of the amendment (facts to add or drop, not drafted paragraphs)",
          "kind": "short",
          "caseField": "amendmentDescription",
          "required": true,
          "section": "body",
          "paragraphTemplate": "The proposed amendment is: {{amendmentDescription}}."
        },
        {
          "id": "priorAmendmentsCount",
          "label": "How many times this pleading has already been amended",
          "kind": "short",
          "caseField": "priorAmendmentsCount",
          "required": true,
          "section": "body",
          "paragraphTemplate": "This pleading has been amended {{priorAmendmentsCount}} time(s) before this motion."
        },
        {
          "id": "consultedOpposing",
          "label": "Did moving counsel communicate with opposing counsel and attempt in good faith to resolve the request for leave",
          "kind": "yesno",
          "caseField": "consultedOpposing",
          "required": true,
          "section": "body",
          "readyWhen": { "equals": true },
          "paragraphWhenTrue": "Counsel for {{movingParty}} communicated with opposing counsel and attempted in good faith to resolve this request, as Rule 11, SCRCP, requires for motions.",
          "paragraphWhenFalse": "Counsel has not yet attempted in good faith to resolve this request with opposing counsel. This motion is not ready to file."
        }
      ]
    },
    {
      "id": "continuance",
      "label": "Continuance / remove from roster",
      "titleTemplate": "MOTION FOR CONTINUANCE AND TO REMOVE THE CASE FROM THE TRIAL ROSTER",
      "rules": [
        "Rule 40(i), SCRCP",
        "Thirteenth Circuit memorandum, Continuance Requests (approved Feb. 13, 2026)"
      ],
      "itemGroupRefs": ["caption", "counsel", "certificateOfService"],
      "deadlines": [
        {
          "id": "file",
          "label": "When the motion must be filed",
          "fromField": "trialRosterPublishedDate",
          "days": 0,
          "countMethod": "calendar"
        },
        {
          "id": "serve",
          "label": "When it must be served",
          "fromField": "trialRosterPublishedDate",
          "days": 0,
          "countMethod": "calendar",
          "sameAs": "file"
        },
        {
          "id": "reply",
          "label": "When a reply is due if the other side opposes",
          "fromField": "oppositionServedDate",
          "days": 5,
          "countMethod": "under7"
        }
      ],
      "items": [
        {
          "id": "rosterType",
          "label": "Which roster (jury trial, non-jury trial, or motions)",
          "kind": "short",
          "caseField": "rosterType",
          "required": true,
          "section": "body",
          "paragraphTemplate": "This case appears on the {{rosterType}} roster."
        },
        {
          "id": "trialRosterPublishedDate",
          "label": "Date the trial roster was published (YYYY-MM-DD), if published",
          "kind": "date",
          "caseField": "trialRosterPublishedDate",
          "required": true,
          "section": "body",
          "paragraphTemplate": "The roster was published on {{trialRosterPublishedDate}}."
        },
        {
          "id": "hearingDate",
          "label": "Date currently set (YYYY-MM-DD), if known",
          "kind": "date",
          "caseField": "hearingDate",
          "required": false,
          "section": "body",
          "paragraphTemplate": "The matter is presently set for {{hearingDate}}."
        },
        {
          "id": "continuanceBasis",
          "label": "Basis for the continuance (short facts, not a drafted argument)",
          "kind": "short",
          "caseField": "continuanceBasis",
          "required": true,
          "section": "body",
          "paragraphTemplate": "The basis for this request, stated in compliance with Rule 40(i), SCRCP, is: {{continuanceBasis}}."
        },
        {
          "id": "consultedOpposing",
          "label": "Did moving counsel consult the opposing parties before this motion",
          "kind": "yesno",
          "caseField": "consultedOpposing",
          "required": true,
          "section": "body",
          "readyWhen": { "equals": true },
          "paragraphWhenTrue": "Counsel consulted the opposing parties before filing this motion, as the Thirteenth Circuit memorandum on Continuance Requests requires once a trial has been published on a roster.",
          "paragraphWhenFalse": "Counsel has not consulted the opposing parties. The Thirteenth Circuit memorandum requires that consultation before a continuance motion on a published trial roster."
        },
        {
          "id": "copyToCajAndCoordinator",
          "label": "Will a copy be provided to the Chief Administrative Judge for Common Pleas and the Jury/Non-Jury Trial Coordinator",
          "kind": "yesno",
          "caseField": "copyToCajAndCoordinator",
          "required": true,
          "section": "body",
          "readyWhen": { "equals": true },
          "paragraphWhenTrue": "A copy of this motion will be provided to the Chief Administrative Judge for Common Pleas and the Jury/Non-Jury Trial Coordinator.",
          "paragraphWhenFalse": "Copies have not been arranged for the Chief Administrative Judge and the Trial Coordinator. The Thirteenth Circuit memorandum requires those copies."
        }
      ]
    },
    {
      "id": "protective-redaction",
      "label": "Protective / redaction",
      "titleTemplate": "MOTION FOR A PROTECTIVE ORDER AND FOR LEAVE TO FILE REDACTED MATERIALS",
      "rules": [
        "Rule 26(c), SCRCP",
        "Rule 41.2, SCRCP",
        "Rule 11, SCRCP"
      ],
      "itemGroupRefs": ["caption", "counsel", "certificateOfService"],
      "deadlines": [
        {
          "id": "file",
          "label": "When the motion must be filed",
          "fromField": "certificateOfServiceDate",
          "days": 0,
          "countMethod": "calendar"
        },
        {
          "id": "serve",
          "label": "When it must be served",
          "fromField": "certificateOfServiceDate",
          "days": 0,
          "countMethod": "calendar",
          "sameAs": "file"
        },
        {
          "id": "reply",
          "label": "When a reply is due if the other side opposes",
          "fromField": "oppositionServedDate",
          "days": 5,
          "countMethod": "under7"
        }
      ],
      "items": [
        {
          "id": "documentsAtIssue",
          "label": "Which documents or discovery are at issue",
          "kind": "short",
          "caseField": "documentsAtIssue",
          "required": true,
          "section": "body",
          "paragraphTemplate": "{{movingParty}} moves under Rule 26(c), SCRCP, for a protective order covering {{documentsAtIssue}}."
        },
        {
          "id": "identifiersToRedact",
          "label": "Which personal identifiers or sensitive facts must be redacted (Rule 41.2)",
          "kind": "short",
          "caseField": "identifiersToRedact",
          "required": true,
          "section": "body",
          "paragraphTemplate": "Under Rule 41.2, SCRCP, {{movingParty}} asks leave to redact {{identifiersToRedact}} from the public file."
        },
        {
          "id": "sealingVsRedaction",
          "label": "Is the request limited to redaction of identifiers, rather than sealing the entire file",
          "kind": "yesno",
          "caseField": "sealingVsRedaction",
          "required": true,
          "section": "body",
          "paragraphWhenTrue": "This motion does not ask the Court to seal the entire court file. It asks only for redaction of the identifiers named above and protection of the listed materials.",
          "paragraphWhenFalse": "{{movingParty}} also asks that the listed materials be filed under protection rather than placed on the public docket in full."
        },
        {
          "id": "consultedOpposing",
          "label": "Did moving counsel communicate with opposing counsel and attempt in good faith to resolve the protective request",
          "kind": "yesno",
          "caseField": "consultedOpposing",
          "required": true,
          "section": "body",
          "readyWhen": { "equals": true },
          "paragraphWhenTrue": "Counsel for {{movingParty}} communicated with opposing counsel and attempted in good faith to resolve this request, as Rule 11, SCRCP, requires.",
          "paragraphWhenFalse": "Counsel has not yet attempted in good faith to resolve this request with opposing counsel. This motion is not ready to file."
        }
      ]
    }
  ]
};
