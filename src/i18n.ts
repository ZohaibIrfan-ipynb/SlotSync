// English and Urdu labels. Urdu covers navigation, Home, Profile and Settings (the Figma S18 Urdu screen);
// detailed scheduling screens stay in English for now (listed in the report, Section 7.3).
const en = {
  home: 'Home', groups: 'Groups', myWeek: 'My Week', profile: 'Profile',
  settings: 'Settings', appearance: 'Appearance', cbPalette: 'Colour-blind palette', cbSub: 'Blue–orange palette + counts',
  cbDefault: 'Default blue palette + counts',
  darkMode: 'Dark mode', language: 'Language', english: 'EN · English', urdu: 'UR · Urdu',
  notifications: 'Notifications', voteRequests: 'Vote requests', reminders: 'Meeting reminders',
  data: 'Data', deleteData: 'Delete my data', deleteHint: 'Deleting asks for confirmation first.',
  upcoming: 'Upcoming meeting', pendingVote: 'Pending vote', needInput: 'Groups needing input',
  meetingsVotes: 'Meetings & pending votes', meeting: 'Meeting', vote: 'Vote',
  noMeetings: 'No meetings scheduled.', browseGroups: 'Browse groups',
  offline: 'You’re offline.', offlineSub: 'Showing your last loaded activity.', reconnect: 'Reconnect',
  myGroups: 'My groups', help: 'Help & FAQ', logout: 'Log out', editName: 'edit name', saveName: 'Save name', name: 'Name',
  demo: 'Demo', simulateOffline: 'Simulate no connection', homeLayout: 'Home layout (A/B test)', resetDemo: 'Reset demo data',
  responded: 'responded', back: 'Back', bell: 'Notifications',
};
export type Key = keyof typeof en;

const ur: Partial<Record<Key, string>> = {
  home: 'ہوم', groups: 'گروپس', myWeek: 'میرا ہفتہ', profile: 'پروفائل',
  settings: 'ترتیبات', appearance: 'ظاہری شکل', cbPalette: 'رنگوں کی کمزوری کے لیے پیلیٹ', cbSub: 'نیلا اور نارنجی پیلیٹ، تعداد کے ساتھ',
  cbDefault: 'نیلا پیلیٹ، تعداد کے ساتھ',
  darkMode: 'ڈارک موڈ', language: 'زبان', english: 'انگریزی', urdu: 'اردو',
  notifications: 'اطلاعات', voteRequests: 'ووٹ کی درخواستیں', reminders: 'میٹنگ کی یاد دہانیاں',
  data: 'ڈیٹا', deleteData: 'میرا ڈیٹا حذف کریں', deleteHint: 'حذف کرنے سے پہلے تصدیق طلب کی جائے گی۔',
  upcoming: 'آنے والی میٹنگ', pendingVote: 'زیرِ التوا ووٹ', needInput: 'جن گروپس کو آپ کا جواب درکار ہے',
  meetingsVotes: 'میٹنگز اور زیرِ التوا ووٹ', meeting: 'میٹنگ', vote: 'ووٹ دیں',
  noMeetings: 'کوئی میٹنگ طے نہیں۔', browseGroups: 'گروپس دیکھیں',
  offline: 'آپ آف لائن ہیں۔', offlineSub: 'آخری بار لوڈ کی گئی سرگرمی دکھائی جا رہی ہے۔', reconnect: 'دوبارہ جوڑیں',
  myGroups: 'میرے گروپس', help: 'مدد اور سوالات', logout: 'لاگ آؤٹ', editName: 'نام بدلیں', saveName: 'نام محفوظ کریں', name: 'نام',
  demo: 'ڈیمو', simulateOffline: 'کنکشن بند کر کے دیکھیں', homeLayout: 'ہوم لے آؤٹ (A/B)', resetDemo: 'ڈیمو ڈیٹا دوبارہ شروع کریں',
  responded: 'نے جواب دیا', back: 'واپس', bell: 'اطلاعات',
};

export const dict = { en, ur } as Record<'en' | 'ur', Partial<Record<Key, string>>>;
