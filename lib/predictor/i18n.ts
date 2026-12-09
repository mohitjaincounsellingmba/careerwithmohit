export type SupportedLocale = "en" | "hi";

export interface PredictorTranslations {
  appName: string;
  tagline: string;
  stepOf: (current: number, total: number) => string;
  back: string;
  next: string;
  viewResults: string;
  progressSaved: string;
  resetWizard: string;
  shortlistLabel: string;
  compareLabel: string;
  installApp: string;
  steps: {
    academics: { title: string; subtitle: string };
    exams: { title: string; subtitle: string };
    workEx: { title: string; subtitle: string };
    specialisation: { title: string; subtitle: string };
    placement: { title: string; subtitle: string };
    preferences: { title: string; subtitle: string };
    results: { title: string; subtitle: string };
  };
  disclaimer: string;
}

export const PREDICTOR_TRANSLATIONS: Record<
  SupportedLocale,
  PredictorTranslations
> = {
  en: {
    appName: "MBA/PGDM College Predictor",
    tagline: "Personalised B-School shortlisting across India",
    stepOf: (c, t) => `Step ${c} of ${t}`,
    back: "Back",
    next: "Next",
    viewResults: "Predict My Colleges",
    progressSaved: "Progress auto-saved",
    resetWizard: "Start Fresh",
    shortlistLabel: "Shortlist",
    compareLabel: "Compare",
    installApp: "Install App",
    steps: {
      academics: {
        title: "Academic Profile",
        subtitle: "Enter your 10th, 12th, and graduation marks to check college eligibility.",
      },
      exams: {
        title: "Entrance Exams",
        subtitle: "Select the exams you have taken or plan to appear for.",
      },
      workEx: {
        title: "Work Experience",
        subtitle: "Full-time work experience after graduation helps in profile-based shortlists.",
      },
      specialisation: {
        title: "Specialisation",
        subtitle: "Pick the MBA/PGDM domains that align with your career goals.",
      },
      placement: {
        title: "Placement Expectation",
        subtitle: "Set your minimum desired average CTC package (LPA).",
      },
      preferences: {
        title: "Location & Budget Preferences",
        subtitle: "Filter by preferred cities/states, fees budget, college type, and program.",
      },
      results: {
        title: "Your Predicted Colleges",
        subtitle: "Grouped city-wise and ranked by your personalised match score.",
      },
    },
    disclaimer:
      "Predictions are indicative and based on previous-year cut-offs and publicly available data. Please verify with the official college website.",
  },
  hi: {
    appName: "MBA/PGDM कॉलेज प्रिडिक्टर",
    tagline: "भारत के सर्वश्रेष्ठ B-Schools की व्यक्तिगत सूची",
    stepOf: (c, t) => `चरण ${c} / ${t}`,
    back: "पिछला",
    next: "आगे बढ़ें",
    viewResults: "कॉलेज सूची देखें",
    progressSaved: "प्रगति स्वतः सहेजी गई",
    resetWizard: "नया शुरू करें",
    shortlistLabel: "शॉर्टलिस्ट",
    compareLabel: "तुलना",
    installApp: "ऐप इंस्टॉल करें",
    steps: {
      academics: {
        title: "शैक्षणिक प्रोफ़ाइल",
        subtitle: "पात्रता जांचने के लिए 10वीं, 12वीं और स्नातक के अंक दर्ज करें।",
      },
      exams: {
        title: "प्रवेश परीक्षाएं",
        subtitle: "वे परीक्षाएं चुनें जो आपने दी हैं या देने वाले हैं।",
      },
      workEx: {
        title: "कार्य अनुभव",
        subtitle: "स्नातक के बाद का पूर्णकालिक कार्य अनुभव चुनें।",
      },
      specialisation: {
        title: "विशेषज्ञता (Specialisation)",
        subtitle: "अपने करियर लक्ष्य के अनुसार MBA/PGDM विषय चुनें।",
      },
      placement: {
        title: "प्लेसमेंट अपेक्षा",
        subtitle: "अपना न्यूनतम अपेक्षित औसत पैकेज (LPA) चुनें।",
      },
      preferences: {
        title: "शहर और बजट प्राथमिकताएं",
        subtitle: "पसंदीदा शहर/राज्य, फीस बजट, कॉलेज और प्रोग्राम प्रकार चुनें।",
      },
      results: {
        title: "आपके संभावित कॉलेज",
        subtitle: "शहर-वार वर्गीकृत और मैच स्कोर के अनुसार रैंक किए गए।",
      },
    },
    disclaimer:
      "Predictions are indicative and based on previous-year cut-offs and publicly available data. Please verify with the official college website.",
  },
};
