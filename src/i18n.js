import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      brand: { title: 'Rural Roads', tagline: 'for better tomorrow' },
      language: { label: 'Language', english: 'English', telugu: 'తెలుగు' },
      nav: {
        home: 'Home', complaints: 'Complaints', track: 'Track Complaint',
        submitted: 'Submitted Complaints', myComplaints: 'My Complaints',
        map: 'Map', about: 'About', contact: 'Contact',
        admin: 'Admin Dashboard', login: 'Login', registration: 'Registration',
        logout: 'Logout', toggle: 'Toggle navigation'
      },
      home: {
        title: 'Bridging Rural Roads for a Better Tomorrow',
        intro: 'Join our community service project to improve rural road infrastructure and connect communities',
        report: 'Report Road Issues', track: 'Track Your Complaint'
      },
      auth: {
        loginTitle: 'Login', registrationTitle: 'Register', name: 'Name',
        email: 'Email', password: 'Password', confirmPassword: 'Confirm Password',
        loginButton: 'Login', registerButton: 'Register',
        loginSuccess: 'Login successful.', loginFailed: 'Invalid email or password.',
        registrationSuccess: 'Registration successful.', registrationFailed: 'Registration failed.',
        userExists: 'An account with this email already exists.',
        passwordMismatch: 'Passwords do not match.'
      },
      complaints: {
        reportTitle: 'Report a Road Issue', roadLocation: 'Road location or landmark',
        district: 'District', mandal: 'Mandal', village: 'Village',
        description: 'Describe the issue', photo: 'Complaint photo',
        useMyLocation: 'Use my location', chooseOnMap: 'Click the map or drag the pin to select coordinates.',
        coordinatesOptional: 'Coordinates are optional. Select a point on the map or use your location.',
        coordinates: 'Coordinates', severity: 'Severity', submit: 'Submit Complaint',
        submitting: 'Submitting…', submitted: 'Complaint submitted successfully.',
        submitFailed: 'Unable to submit the complaint. Please try again.',
        submittedTitle: 'Submitted Complaints', myTitle: 'My Complaints',
        review: 'Review the status of complaints.', id: 'ID', status: 'Status',
        date: 'Date', votes: 'Votes', vote: 'I face this too',
        voted: 'You face this too', loginToVote: 'Log in to vote',
        voteRecorded: 'Your vote was recorded.',
        alreadyVoted: 'You have already voted for this complaint.',
        voteFailed: 'Unable to record your vote.',
        loading: 'Loading complaints…', empty: 'No complaints to show.',
        noMatches: 'No complaints match these filters.',
        loadFailed: 'Unable to load complaints.'
      },
      tracking: {
        title: 'Track Your Complaint', instructions: 'Enter your Complaint ID to check the status.',
        enterId: 'Enter Complaint ID', check: 'Check Status', details: 'Complaint Details',
        timeline: 'Status timeline', noHistory: 'No status history available.',
        historyFailed: 'Unable to load status history.',
        loadFailed: 'Unable to fetch this complaint.',
        district: 'District', mandal: 'Mandal', village: 'Village'
      },
      admin: {
        title: 'Admin Dashboard', intro: 'Search complaints, review reports, and record status updates.',
        priorityFormula: 'Priority score = severity base (Low 10, Medium 20, High 30) + votes.',
        statusChart: 'Complaints by status', villageChart: 'Complaints by village',
        noData: 'No data yet.', search: 'Search',
        searchPlaceholder: 'ID, location, description, name, or email',
        statusFilter: 'Status', all: 'All', loading: 'Loading complaints…',
        citizen: 'Citizen', unavailable: 'Unavailable', location: 'Location',
        details: 'Description', submitted: 'Submitted', severity: 'Severity',
        votes: 'Votes', priority: 'Priority score', region: 'Village / Mandal / District',
        complaintPhotoAlt: 'Complaint {{id}} attachment',
        notProvided: 'Not provided', coordinates: 'Coordinates', remark: 'Remark',
        remarkPlaceholder: 'Explain this status update', save: 'Save status',
        saving: 'Saving…', updated: 'Complaint status updated.',
        loadFailed: 'Unable to load the admin dashboard.',
        updateFailed: 'Unable to update complaint.'
      },
      map: {
        title: 'Complaint Map', intro: 'Complaints with saved coordinates are shown by current status.',
        legend: 'Complaint status legend', loading: 'Loading map…', empty: 'No complaints have map coordinates yet.',
        failed: 'Unable to load the complaint map.'
      },
      pages: {
        aboutTitle: 'About Rural Roads',
        aboutOne: 'The Rural Roads Initiative is dedicated to improving road connectivity in rural areas, ensuring that every village is well connected to essential services like schools, hospitals, and markets.',
        aboutTwo: 'Our mission is to bridge the gap between remote communities and urban centers by reporting, repairing, and maintaining rural roads through the active participation of citizens and local authorities.',
        aboutThree: 'Together, we aim to create a smoother, safer, and stronger path for rural development — empowering communities for a better tomorrow.',
        contactTitle: 'Contact Us', contactName: 'Your Name',
        contactEmail: 'Your Email', contactMessage: 'Your Message',
        sendMessage: 'Send Message'
      },
      statusNames: {
        Pending: 'Pending', Verified: 'Verified', Assigned: 'Assigned',
        'In Progress': 'In Progress', Resolved: 'Resolved', Rejected: 'Rejected'
      },
      severityNames: { Low: 'Low', Medium: 'Medium', High: 'High' },
      draft: {
        restored: 'Unsaved draft restored',
        clear: 'Clear Draft'
      },
      network: {
        offline: 'You are offline — your details are saved locally and can be submitted once internet returns'
      },
      scorecard: {
        title: 'Village Scorecard',
        intro: 'Review complaint and resolution progress by village.',
        village: 'Village Name',
        totalIssues: 'Total Issues',
        resolvedCount: 'Resolved Count',
        resolutionRate: 'Resolution Rate',
        averageDays: 'Average Days to Resolve',
        loading: 'Loading village scorecard…',
        empty: 'No village data available yet.',
        loadFailed: 'Unable to load the village scorecard.',
        unspecified: 'Unspecified',
        days: 'days',
        notAvailable: '—'
      },
      resolutionFeedback: {
        title: 'Rate this resolution',
        rating: 'Your rating',
        ratingChoice: '{{rating}} out of 5 stars',
        comment: 'Feedback',
        placeholder: 'Share a short comment about the resolution.',
        submit: 'Submit feedback',
        submitting: 'Submitting…',
        ratingRequired: 'Choose a star rating from 1 to 5.',
        commentRequired: 'Enter feedback up to 500 characters.',
        alreadySubmitted: 'Feedback has already been submitted for this complaint.',
        notAllowed: 'Only the complaint creator can rate this resolution.',
        failed: 'Unable to submit feedback.',
        eligibilityFailed: 'Unable to check feedback eligibility.',
        citizenRating: 'Citizen rating',
        citizenFeedback: 'Citizen feedback'
      },
      feedback: {
        locationUnavailable: 'Location access is not available in this browser.',
        locationFailed: 'Unable to get your location.',
        locationPermission: 'Allow location access or select a point on the map.',
        enterComplaintId: 'Please enter a Complaint ID.'
      }
    }
  },
  te: {
    translation: {
      brand: { title: 'గ్రామీణ రహదారులు', tagline: 'మంచి రేపటి కోసం' },
      language: { label: 'భాష', english: 'English', telugu: 'తెలుగు' },
      nav: {
        home: 'హోమ్', complaints: 'ఫిర్యాదులు', track: 'ఫిర్యాదు స్థితి',
        submitted: 'సమర్పించిన ఫిర్యాదులు', myComplaints: 'నా ఫిర్యాదులు',
        map: 'మ్యాప్', about: 'మా గురించి', contact: 'సంప్రదించండి',
        admin: 'అడ్మిన్ డాష్‌బోర్డ్', login: 'లాగిన్', registration: 'నమోదు',
        logout: 'లాగ్‌అవుట్', toggle: 'నావిగేషన్ మార్చు'
      },
      home: {
        title: 'మెరుగైన రేపటి కోసం గ్రామీణ రహదారులను కలుపుదాం',
        intro: 'గ్రామీణ రహదారి సదుపాయాలను మెరుగుపరచి సమాజాలను కలిపే మా సేవా కార్యక్రమంలో చేరండి',
        report: 'రోడ్డు సమస్యను నివేదించండి', track: 'మీ ఫిర్యాదును ట్రాక్ చేయండి'
      },
      auth: {
        loginTitle: 'లాగిన్', registrationTitle: 'నమోదు', name: 'పేరు',
        email: 'ఈమెయిల్', password: 'పాస్‌వర్డ్', confirmPassword: 'పాస్‌వర్డ్ నిర్ధారించండి',
        loginButton: 'లాగిన్', registerButton: 'నమోదు చేయండి',
        loginSuccess: 'లాగిన్ విజయవంతమైంది.', loginFailed: 'ఈమెయిల్ లేదా పాస్‌వర్డ్ తప్పు.',
        registrationSuccess: 'నమోదు విజయవంతమైంది.', registrationFailed: 'నమోదు విఫలమైంది.',
        userExists: 'ఈ ఈమెయిల్‌తో ఇప్పటికే ఖాతా ఉంది.',
        passwordMismatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు.'
      },
      complaints: {
        reportTitle: 'రోడ్డు సమస్యను నివేదించండి', roadLocation: 'రోడ్డు ప్రదేశం లేదా గుర్తు',
        district: 'జిల్లా', mandal: 'మండలం', village: 'గ్రామం',
        description: 'సమస్యను వివరించండి', photo: 'ఫిర్యాదు ఫోటో',
        useMyLocation: 'నా స్థానాన్ని ఉపయోగించండి', chooseOnMap: 'స్థానాన్ని ఎంచుకోవడానికి మ్యాప్‌పై క్లిక్ చేయండి లేదా పిన్‌ను లాగండి.',
        coordinatesOptional: 'కోఆర్డినేట్లు ఐచ్ఛికం. మ్యాప్‌లో స్థానం ఎంచుకోండి లేదా మీ స్థానాన్ని ఉపయోగించండి.',
        coordinates: 'కోఆర్డినేట్లు', severity: 'తీవ్రత', submit: 'ఫిర్యాదు సమర్పించండి',
        submitting: 'సమర్పిస్తోంది…', submitted: 'ఫిర్యాదు విజయవంతంగా సమర్పించబడింది.',
        submitFailed: 'ఫిర్యాదును సమర్పించలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
        submittedTitle: 'సమర్పించిన ఫిర్యాదులు', myTitle: 'నా ఫిర్యాదులు',
        review: 'ఫిర్యాదుల స్థితిని చూడండి.', id: 'ఐడి', status: 'స్థితి',
        date: 'తేదీ', votes: 'ఓట్లు', vote: 'నాకూ ఈ సమస్య ఉంది',
        voted: 'మీకు కూడా ఈ సమస్య ఉంది', loginToVote: 'ఓటు వేయడానికి లాగిన్ చేయండి',
        voteRecorded: 'మీ ఓటు నమోదు చేయబడింది.',
        alreadyVoted: 'ఈ ఫిర్యాదుకు మీరు ఇప్పటికే ఓటు వేశారు.',
        voteFailed: 'మీ ఓటును నమోదు చేయలేకపోయాం.',
        loading: 'ఫిర్యాదులు లోడ్ అవుతున్నాయి…', empty: 'చూపించడానికి ఫిర్యాదులు లేవు.',
        noMatches: 'ఈ ఎంపికలకు సరిపడే ఫిర్యాదులు లేవు.',
        loadFailed: 'ఫిర్యాదులను లోడ్ చేయలేకపోయాం.'
      },
      tracking: {
        title: 'మీ ఫిర్యాదును ట్రాక్ చేయండి', instructions: 'స్థితిని తెలుసుకోవడానికి ఫిర్యాదు ఐడిని నమోదు చేయండి.',
        enterId: 'ఫిర్యాదు ఐడి నమోదు చేయండి', check: 'స్థితి చూడండి', details: 'ఫిర్యాదు వివరాలు',
        timeline: 'స్థితి చరిత్ర', noHistory: 'స్థితి చరిత్ర అందుబాటులో లేదు.',
        historyFailed: 'స్థితి చరిత్రను లోడ్ చేయలేకపోయాం.',
        loadFailed: 'ఈ ఫిర్యాదును పొందలేకపోయాం.',
        district: 'జిల్లా', mandal: 'మండలం', village: 'గ్రామం'
      },
      admin: {
        title: 'అడ్మిన్ డాష్‌బోర్డ్', intro: 'ఫిర్యాదులను వెతికి, పరిశీలించి, స్థితి మార్పులను నమోదు చేయండి.',
        priorityFormula: 'ప్రాధాన్యత స్కోరు = తీవ్రత ఆధారం (తక్కువ 10, మధ్యస్థం 20, ఎక్కువ 30) + ఓట్లు.',
        statusChart: 'స్థితి వారీ ఫిర్యాదులు', villageChart: 'గ్రామం వారీ ఫిర్యాదులు',
        noData: 'ఇంకా డేటా లేదు.', search: 'వెతకండి',
        searchPlaceholder: 'ఐడి, ప్రదేశం, వివరణ, పేరు లేదా ఈమెయిల్',
        statusFilter: 'స్థితి', all: 'అన్నీ', loading: 'ఫిర్యాదులు లోడ్ అవుతున్నాయి…',
        citizen: 'పౌరుడు', unavailable: 'అందుబాటులో లేదు', location: 'ప్రదేశం',
        details: 'వివరణ', submitted: 'సమర్పించిన తేదీ', severity: 'తీవ్రత',
        votes: 'ఓట్లు', priority: 'ప్రాధాన్యత స్కోరు', region: 'గ్రామం / మండలం / జిల్లా',
        complaintPhotoAlt: 'ఫిర్యాదు {{id}} జతచేసిన చిత్రం',
        notProvided: 'ఇవ్వలేదు', coordinates: 'కోఆర్డినేట్లు', remark: 'వ్యాఖ్య',
        remarkPlaceholder: 'ఈ స్థితి మార్పుకు కారణం రాయండి', save: 'స్థితిని సేవ్ చేయండి',
        saving: 'సేవ్ అవుతోంది…', updated: 'ఫిర్యాదు స్థితి నవీకరించబడింది.',
        loadFailed: 'అడ్మిన్ డాష్‌బోర్డ్‌ను లోడ్ చేయలేకపోయాం.',
        updateFailed: 'ఫిర్యాదును నవీకరించలేకపోయాం.'
      },
      map: {
        title: 'ఫిర్యాదుల మ్యాప్', intro: 'సేవ్ చేసిన కోఆర్డినేట్లు ఉన్న ఫిర్యాదులు ప్రస్తుత స్థితి రంగుతో కనిపిస్తాయి.',
        legend: 'ఫిర్యాదు స్థితుల సూచిక', loading: 'మ్యాప్ లోడ్ అవుతోంది…', empty: 'ఇంకా మ్యాప్ కోఆర్డినేట్లు ఉన్న ఫిర్యాదులు లేవు.',
        failed: 'ఫిర్యాదుల మ్యాప్‌ను లోడ్ చేయలేకపోయాం.'
      },
      pages: {
        aboutTitle: 'గ్రామీణ రహదారుల గురించి',
        aboutOne: 'గ్రామీణ ప్రాంతాల్లో రహదారి అనుసంధానాన్ని మెరుగుపరచి, ప్రతి గ్రామాన్ని పాఠశాలలు, ఆసుపత్రులు, మార్కెట్లు వంటి సేవలకు కలపడం గ్రామీణ రహదారుల కార్యక్రమం లక్ష్యం.',
        aboutTwo: 'పౌరులు మరియు స్థానిక అధికారుల భాగస్వామ్యంతో రహదారి సమస్యలను నివేదించి, మరమ్మతులు చేసి, నిర్వహించడం ద్వారా మారుమూల గ్రామాలను పట్టణాలతో కలపడం మా లక్ష్యం.',
        aboutThree: 'గ్రామీణ అభివృద్ధికి సురక్షితమైన, మెరుగైన మార్గాన్ని కలిపి నిర్మిద్దాం — మంచి రేపటి కోసం సమాజాలను శక్తివంతం చేద్దాం.',
        contactTitle: 'మమ్మల్ని సంప్రదించండి', contactName: 'మీ పేరు',
        contactEmail: 'మీ ఈమెయిల్', contactMessage: 'మీ సందేశం',
        sendMessage: 'సందేశం పంపండి'
      },
      statusNames: {
        Pending: 'పెండింగ్', Verified: 'ధృవీకరించబడింది', Assigned: 'కేటాయించబడింది',
        'In Progress': 'పనిలో ఉంది', Resolved: 'పరిష్కరించబడింది', Rejected: 'తిరస్కరించబడింది'
      },
      severityNames: { Low: 'తక్కువ', Medium: 'మధ్యస్థం', High: 'ఎక్కువ' },
      draft: {
        restored: 'సేవ్ చేయని ముసాయిదా పునరుద్ధరించబడింది',
        clear: 'ముసాయిదా తొలగించండి'
      },
      network: {
        offline: 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు — మీ వివరాలు స్థానికంగా సేవ్ అవుతాయి. ఇంటర్నెట్ తిరిగి వచ్చిన తర్వాత సమర్పించవచ్చు'
      },
      scorecard: {
        title: 'గ్రామాల పనితీరు వివరాలు',
        intro: 'గ్రామాల వారీగా ఫిర్యాదులు మరియు పరిష్కార పురోగతిని చూడండి.',
        village: 'గ్రామం పేరు',
        totalIssues: 'మొత్తం సమస్యలు',
        resolvedCount: 'పరిష్కరించినవి',
        resolutionRate: 'పరిష్కార శాతం',
        averageDays: 'పరిష్కారానికి సగటు రోజులు',
        loading: 'గ్రామాల వివరాలు లోడ్ అవుతున్నాయి…',
        empty: 'ఇంకా గ్రామాల సమాచారం అందుబాటులో లేదు.',
        loadFailed: 'గ్రామాల వివరాలను లోడ్ చేయలేకపోయాం.',
        unspecified: 'పేర్కొనలేదు',
        days: 'రోజులు',
        notAvailable: '—'
      },
      resolutionFeedback: {
        title: 'ఈ పరిష్కారాన్ని రేట్ చేయండి',
        rating: 'మీ రేటింగ్',
        ratingChoice: '5లో {{rating}} నక్షత్రాలు',
        comment: 'అభిప్రాయం',
        placeholder: 'పరిష్కారం గురించి చిన్న అభిప్రాయం రాయండి.',
        submit: 'అభిప్రాయం సమర్పించండి',
        submitting: 'సమర్పిస్తోంది…',
        ratingRequired: '1 నుంచి 5 నక్షత్రాల రేటింగ్ ఎంచుకోండి.',
        commentRequired: '500 అక్షరాల్లోపు అభిప్రాయం రాయండి.',
        alreadySubmitted: 'ఈ ఫిర్యాదుకు అభిప్రాయం ఇప్పటికే సమర్పించబడింది.',
        notAllowed: 'ఫిర్యాదు చేసిన పౌరుడు మాత్రమే ఈ పరిష్కారాన్ని రేట్ చేయగలరు.',
        failed: 'అభిప్రాయాన్ని సమర్పించలేకపోయాం.',
        eligibilityFailed: 'అభిప్రాయ అర్హతను తనిఖీ చేయలేకపోయాం.',
        citizenRating: 'పౌరుడి రేటింగ్',
        citizenFeedback: 'పౌరుడి అభిప్రాయం'
      },
      feedback: {
        locationUnavailable: 'ఈ బ్రౌజర్‌లో స్థాన సేవ అందుబాటులో లేదు.',
        locationFailed: 'మీ స్థానాన్ని పొందలేకపోయాం.',
        locationPermission: 'స్థాన అనుమతి ఇవ్వండి లేదా మ్యాప్‌లో ఒక బిందువును ఎంచుకోండి.',
        enterComplaintId: 'దయచేసి ఫిర్యాదు ఐడిని నమోదు చేయండి.'
      }
    }
  }
};

function getInitialLanguage() {
  try {
    return localStorage.getItem('language') === 'te' ? 'te' : 'en';
  } catch {
    return 'en';
  }
}

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});

export default i18n;
