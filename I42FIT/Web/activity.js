'use strict';

const labels = {
  ar: {
    privacyPolicy: 'سياسة الخصوصية',
    exportRoute: 'مشاركة النشاط', routeShareTitle: 'معاينة المشاركة', routeShareClose: 'إغلاق', routeCardMode: 'بطاقة المسار',
    routePhotoMode: 'اختر صورة', routeSaveImage: 'مشاركة الصورة', routeSaveDownload: 'تنزيل الصورة', routePhotoFailed: 'تعذّر فتح الصورة. جرّب صورة أخرى.',
    routeSavePhotos: 'حفظ في الصور', routePhotoSaved: 'تم حفظ الصورة في تطبيق الصور.', routePhotoAccess: 'اسمح لـ I42FIT بإضافة الصور من إعدادات الآيفون ثم أعد المحاولة.',
    routePhotoLoading: 'جارٍ تجهيز الصورة…', routeNoGPS: 'لا يوجد مسار GPS لهذه الجلسة', routeSpeed: 'متوسط السرعة', routeSpeedUnit: 'كم/س', routeWeight: 'وزنك (كجم) لحساب الحرق التقديري',
    routeDistance: 'المسافة المقطوعة', routePace: 'متوسط الوتيرة', routeCalories: 'السعرات النشطة',
    routeBurnRate: 'متوسط معدل الحرق', routeCalorieUnit: 'سعرة', routeRateUnit: 'سعرة / ساعة',
    routeEstimated: 'السعرات ومعدل الحرق تقدير على أساس نوع النشاط والوزن.',
    routeNoWeight: 'أضف وزنك لحساب السعرات ومعدل الحرق.',
    routeNoDuration: 'المدة غير متاحة لحساب معدل الحرق.',
    routeImportedCalories: 'السعرات من ملف النشاط المستورد.',
    routeExportFailed: 'تعذّر تصدير الصورة. جرّب مرة أخرى.',
    activityIntro: 'سجّل نشاطك وتابع خطواتك ومسافتك.',
    activityDescription: 'وصف النشاط (اختياري)', descriptionPlaceholder: 'مثل مسار التمرين أو ملاحظاتك',

    settings: 'الإعدادات', preferences: 'المظهر واللغة', language: 'اللغة', importHelp: 'استورد مسار GPX أو TCX من تطبيق ساعتك.',
    healthUnavailable: 'يتوفر ربط صحتي في تطبيق I42FIT على الآيفون.',
    healthManage: 'إدارة الربط', healthTodayCalories: 'السعرات النشطة اليوم', kcalUnit: 'سعرة',
    healthCaloriesMissing: 'لا توجد سعرات نشطة متاحة لليوم. راجع إذن قراءة الطاقة النشطة لـ I42FIT في تطبيق صحتي.',
    appleHealth: 'صحتي (Apple Health)', healthConnect: 'ربط تطبيق صحتي', healthDisconnect: 'إيقاف المزامنة',
    healthHelp: 'اعرض خطواتك وسعراتك من صحتي، واحفظ جلساتك فيها.',
    healthOff: 'المزامنة متوقفة.', healthRequesting: 'بانتظار اختيار أذونات صحتي…',
    healthOn: 'المزامنة مفعّلة.', healthTodaySteps: 'خطوات اليوم',
    healthWorkoutDenied: 'فعّل إذن كتابة التمارين لـ I42FIT من تطبيق صحتي.',
    healthRequestFailed: 'تعذّر طلب الوصول إلى صحتي.',
    healthExported: 'تم حفظ آخر تمرين في صحتي.',
    healthExportPartial: 'تم حفظ التمرين في صحتي، لكن تعذّر حفظ المسافة أو المسار.',
    healthExportFailed: 'تعذّرت مزامنة التمرين مع صحتي. راجع سجل النشاط في I42FIT.',

    padel: 'بادل', strength: 'حديد', theme: 'الوضع', light: 'نهاري', dark: 'ليلي', offline: 'بدون إنترنت',
    useGPS: 'تسجيل المسار والمسافة بالـGPS', trackingNoGPS: 'الجلسة جارية. تسجيل المسافة والمسار متوقف.',
    distanceChart: 'المسافة مع الوقت', distanceEmpty: 'يظهر المخطط بعد تسجيل مسافة بالـGPS.', distanceHelp: 'حرّك المؤشر لعرض نقطة المسافة على الخريطة.',

    workouts: 'التمارين', nutrition: 'التغذية', home: 'الرئيسية', navigation: 'التنقل الرئيسي',
    googleEndpoint: 'افتح نقطة نهاية المسار في خرائط Google',
    pace: 'دقيقة / كم', speed: 'كم / ساعة', heartLive: 'النبض (نبضة/د)', heartAverage: 'متوسط النبض',
    heartMax: 'أقصى نبض', cadence: 'خطوة / دقيقة', splits: 'تقسيمات الكيلومتر', splitTime: 'زمن كل كم',
    sessionSummary: 'ملخص النشاط', sensorHelp: 'شغّل بث النبض في جهازك ثم ابحث عنه هنا.',
    sensorReady: 'جاهز للبحث عن ساعة أو حساس.', sensorStarting: 'جارٍ تهيئة Bluetooth…',
    sensorScanning: 'جارٍ البحث عن الأجهزة القريبة…', sensorChoose: 'اختر الجهاز الذي تريد ربطه.',
    sensorConnecting: 'جارٍ ربط الجهاز…', sensorConnected: 'متصل', sensorDisconnected: 'انقطع اتصال الجهاز.',
    sensorNone: 'لم يُعثر على جهاز متوافق. فعّل البث من الساعة أو الحساس وأعد البحث.',
    sensorFailed: 'تعذّر ربط الجهاز أو قراءة بياناته.', sensorOff: 'شغّل Bluetooth في الآيفون.',
    sensorDenied: 'اسمح لـ I42FIT باستخدام Bluetooth من الإعدادات.', sensorUnsupported: 'Bluetooth LE غير متاح على هذا الجهاز.',
    sensorUnnamed: 'حساس Bluetooth', searchWatch: 'البحث عن ساعة أو حساس',

    nativeReady: 'يستمر تسجيل النشاط عند قفل الشاشة. ارجع إلى الصفحة لإنهاء الجلسة.',
    nativeTracking: 'يجري تسجيل النشاط، بما في ذلك أثناء قفل الشاشة.',
    nativeSaving: 'جارٍ استرداد خطوات الجلسة وحفظها…',
    nativeInterrupted: 'استُعيد الجزء المحفوظ من جلسة انقطع تسجيلها.',
    nativeSaveFailed: 'تعذّر حفظ بيانات الجلسة على الجهاز.',
    nativeSteps: 'الخطوات من عدّاد الحركة في الآيفون.',
    nativeLocationDenied: 'اسمح لـ I42FIT باستخدام الموقع أثناء استخدام التطبيق من إعدادات الآيفون.',

    activity: 'النشاط', session: 'جلسة النشاط', type: 'نوع النشاط', walk: 'مشي', run: 'جري', hike: 'تنزّه', bike: 'دراجة',
    steps: 'الخطوات', km: 'كيلومتر', elapsed: 'المدة', start: 'ابدأ التسجيل', stop: 'إنهاء وحفظ',
    ready: 'أبقِ صفحة النشاط مفتوحة والشاشة قيد التشغيل أثناء التسجيل.',
    route: 'خريطة المسار', mapEmpty: 'ابدأ التسجيل لعرض مسارك هنا.', mapAlt: 'رسم المسار',
    mapFallback: 'تعذّر تحميل خريطة الشوارع. رسم المسار متاح.',
    watch: 'الساعة الذكية', watchHelp: 'Apple Watch تتزامن تلقائياً عبر صحتي.',
    import: 'استيراد مسار', connect: 'ربط Bluetooth', disconnect: 'فصل الجهاز', watchSteps: 'خطوات الساعة (اختياري)',
    manageRecords: 'السجلات', swipeToRemove: 'اسحب التمرين أو الوجبة لليسار لإزالتها.', removeRecord: 'إزالة السجل', removeRecordPrompt: 'إزالة هذا السجل من I42FIT؟', calorieUnit: 'سعرة', recordRemoved: 'تمت إزالة السجل.', recordChanged: 'تغيّرت السجلات. اختر السجل مرة أخرى.', recordRemoveFailed: 'تعذّرت إزالة السجل.',
    quickAdd: 'إضافة', historyMeals: 'الوجبات', allEntries: 'كل السجلات', editHistoryRecord: 'تعديل', repeatHistoryMeal: 'أضف لليوم',
    editHistoryWorkout: 'تعديل التمرين', editHistoryMeal: 'تعديل الوجبة', editHistoryActivity: 'تعديل النشاط', historyWeight: 'الوزن (كجم)', historySets: 'المجموعات',
    historyReps: 'التكرارات', historyAmount: 'الكمية (غ)', historyGramUnit: 'غ', historyKgUnit: 'كجم',
    saveHistoryChanges: 'حفظ التعديل', historyUpdated: 'تم حفظ التعديل.', historyMealRepeated: 'أُضيفت الوجبة إلى سجل اليوم.',
    historySaveFailed: 'تعذّر حفظ التغيير.', undoRecord: 'تراجع', recordRestored: 'تم استرجاع السجل.', dismissHistoryNotice: 'إغلاق الإشعار',
    calorieCalculator: 'حاسبة السعرات', editCalorieProfile: 'تعديل بياناتي', bgTitle: 'خلفية التطبيق', bgHelp: 'صورة، GIF أو فيديو', bgPick: 'اختيار', bgChange: 'تغيير', bgRemove: 'إزالة', bgDim: 'التعتيم', bgGlass: 'شفافية القوائم', bgTune: 'ضبط الخلفية', bgMotion: 'تحريك الصور', bgSaving: 'جارٍ الحفظ…', bgSaved: 'تم.', bgRemoved: 'أُزيلت.', bgTooBig: 'الملف أكبر من 150 ميغابايت.', bgBadType: 'اختر صورة أو فيديو.', bgFailed: 'تعذّر الحفظ.', bgPhoto: 'صورة', bgVideo: 'فيديو', bgGif: 'GIF متحرك', manualCalories: 'تعديل السعرات يدوياً', manualCaloriesHint: 'اترك أي خانة فارغة ونحسبها لك تلقائياً.', manualInvalid: 'أدخل سعرات بين 800 و10000، وتأكد أن الماكروز لا تتجاوزها.', calorieWeight: 'الوزن (كجم)', calorieHeight: 'الطول (سم)', calorieAge: 'العمر',
    calorieSex: 'الجنس', calorieMale: 'ذكر', calorieFemale: 'أنثى', calorieGoal: 'الهدف',
    calorieActivity: 'مستوى النشاط', actSedentary: 'خامل (بدون رياضة)', actLight: 'خفيف (1–3 أيام)', actModerate: 'متوسط (3–5 أيام)', actHigh: 'عالٍ (6–7 أيام)', actAthlete: 'رياضي (مرتين يومياً)',
    calorieCut: 'خسارة دهون', calorieMaintain: 'ثبات', calorieBulk: 'بناء عضل', calculateCalories: 'احسب',
    calorieTarget: 'السعرات الحرارية', calorieProtein: 'البروتين (غ)', calorieCarbs: 'الكربوهيدرات (غ)', calorieFat: 'الدهون (غ)',
    calorieInvalid: 'الهدف المحسوب غير مناسب لهذه المدخلات. استشر مختصاً.', calorieSaveFailed: 'تعذّر حفظ هدف السعرات على هذا الجهاز.',
    saveImport: 'حفظ النشاط المستورد', cancel: 'إلغاء', save: 'حفظ', history: 'سجل النشاط', daily: 'السجل اليومي', log: 'السجل', dailyKind: 'نوع السجل', dailyAll: 'كل التمارين', gymKind: 'تمارين النادي', dailyNone: 'لا توجد سجلات من هذا النوع.', dailyEmpty: 'تظهر هنا أيامك مع التمارين والمعدات والخطوات والسعرات.', dailyWorkouts: 'التمارين', dailyEquip: 'المعدات', dailyKcalOut: 'سعرات نشطة من صحتي', dailyKcalIn: 'سعرات مأكولة', today: 'اليوم', historyEmpty: 'ستظهر الجلسات المحفوظة هنا.',
    gpsWaiting: 'جارٍ تحديد الموقع… أبقِ الصفحة مفتوحة.', gpsWeak: 'بانتظار إشارة GPS أدقّ…',
    gpsDenied: 'إذن الموقع غير متاح. يمكنك متابعة عدّ الخطوات إذا كان حساس الحركة متاحًا.',
    gpsUnavailable: 'تعذّر تحديد الموقع حاليًا.', tracking: 'يجري تسجيل المسار. أبقِ الصفحة مفتوحة.',
    motion: 'الخطوات تقديرية من حركة الهاتف.', watchEstimate: 'الخطوات تقديرية باستخدام وتيرة جهاز Bluetooth.',
    watchEntered: 'الخطوات التي أدخلتها من الساعة.', noSteps: 'بيانات الخطوات غير متاحة.', bikeSteps: 'يُقاس مسار الدراجة ومدته.',
    saved: 'تم حفظ النشاط على هذا الجهاز.', saveFailed: 'تعذّر حفظ النشاط على هذا الجهاز. يبقى معروضًا إلى أن تغلق الصفحة.',
    invalidFile: 'تعذّرت قراءة الملف. اختر ملف GPX أو TCX صالحًا يتضمن نقاط مسار أو مسافة.',
    fileLarge: 'ملف المسار كبير. الحد الأقصى 10 ميغابايت.',
    importReady: 'المسار جاهز للمراجعة. اختر نوع النشاط ثم احفظه.',
    bluetoothUnavailable: 'هذا المتصفح لا يدعم الربط المباشر.',
    connecting: 'اختر جهازًا يبثّ وتيرة الخطوات عبر Bluetooth RSC.',
    connected: 'الجهاز متصل. ابدأ جلسة مشي أو جري لتقدير الخطوات من وتيرته.',
    disconnected: 'انقطع الاتصال بالجهاز.', connectionFailed: 'لم يكتمل الاتصال. تأكد من تشغيل بثّ Bluetooth RSC على الجهاز.',
    trackLimit: 'تم بلوغ حد نقاط المسار. احفظ الجلسة وابدأ جلسة جديدة لمتابعة رسم المسار.',
  },
  en: {
    privacyPolicy: 'Privacy Policy',
    exportRoute: 'Share activity', routeShareTitle: 'Share preview', routeShareClose: 'Close', routeCardMode: 'Route card',
    routePhotoMode: 'Choose photo', routeSaveImage: 'Share image', routeSaveDownload: 'Download image', routePhotoFailed: 'Could not open the photo. Try another image.',
    routeSavePhotos: 'Save to Photos', routePhotoSaved: 'Image saved to Photos.', routePhotoAccess: 'Allow I42FIT to add photos in iPhone Settings, then try again.',
    routePhotoLoading: 'Preparing photo…', routeNoGPS: 'No GPS route for this activity', routeSpeed: 'Average speed', routeSpeedUnit: 'km/h', routeWeight: 'Your weight (kg) for estimated burn',
    routeDistance: 'Distance covered', routePace: 'Average pace', routeCalories: 'Active calories',
    routeBurnRate: 'Average burn rate', routeCalorieUnit: 'kcal', routeRateUnit: 'kcal / hour',
    routeEstimated: 'Calories and burn rate are estimated from activity type and weight.',
    routeNoWeight: 'Enter your weight to estimate calories and burn rate.',
    routeNoDuration: 'Burn rate needs the activity duration.',
    routeImportedCalories: 'Calories come from the imported activity file.',
    routeExportFailed: 'Could not export the image. Try again.',
    activityIntro: 'Record your activity and track steps and distance.',
    activityDescription: 'Activity description (optional)', descriptionPlaceholder: 'For example, your route or workout notes',

    settings: 'Settings', preferences: 'Appearance and language', language: 'Language', importHelp: 'Import a GPX or TCX route from your watch app.',
    healthUnavailable: 'Connect Apple Health in the I42FIT iPhone app.',
    healthManage: 'Manage connection', healthTodayCalories: 'Today’s active calories', kcalUnit: 'kcal',
    healthCaloriesMissing: 'No active calories are available today. Check I42FIT’s Active Energy read permission in the Health app.',
    appleHealth: 'Apple Health', healthConnect: 'Connect Apple Health', healthDisconnect: 'Turn off syncing',
    healthHelp: 'See your steps and calories from Apple Health, and save your sessions there.',
    healthOff: 'Syncing is off.', healthRequesting: 'Waiting for your Apple Health permissions…',
    healthOn: 'Syncing is on.', healthTodaySteps: 'Today’s steps',
    healthWorkoutDenied: 'Allow I42FIT to write workouts in the Health app.',
    healthRequestFailed: 'Could not request Apple Health access.',
    healthExported: 'Your last workout was saved to Apple Health.',
    healthExportPartial: 'The workout was saved to Apple Health, but its distance or route could not be saved.',
    healthExportFailed: 'Could not sync the workout to Apple Health. Check your I42FIT activity history.',

    padel: 'Padel', strength: 'Strength training', theme: 'Theme', light: 'Light', dark: 'Dark', offline: 'Offline',
    useGPS: 'Record route and distance with GPS', trackingNoGPS: 'Session in progress. Distance and route recording are off.',
    distanceChart: 'Distance over time', distanceEmpty: 'The chart appears after recording GPS distance.', distanceHelp: 'Move the slider to show that point on the map.',

    workouts: 'Workouts', nutrition: 'Nutrition', home: 'Home', navigation: 'Main navigation',
    googleEndpoint: 'Open route endpoint in Google Maps',
    pace: 'Min / km', speed: 'Km / h', heartLive: 'Heart rate (bpm)', heartAverage: 'Avg. heart rate',
    heartMax: 'Peak heart rate', cadence: 'Steps / min', splits: 'Kilometer splits', splitTime: 'Time per km',
    sessionSummary: 'Activity summary', sensorHelp: 'Turn on heart-rate broadcasting on your device, then scan here.',
    sensorReady: 'Ready to scan for a watch or sensor.', sensorStarting: 'Starting Bluetooth…',
    sensorScanning: 'Searching for nearby devices…', sensorChoose: 'Select the device to connect.',
    sensorConnecting: 'Connecting…', sensorConnected: 'Connected', sensorDisconnected: 'Device disconnected.',
    sensorNone: 'No compatible device found. Enable broadcasting on the watch or sensor, then try again.',
    sensorFailed: 'Could not connect or read sensor data.', sensorOff: 'Turn on Bluetooth on your iPhone.',
    sensorDenied: 'Allow I42FIT to use Bluetooth in Settings.', sensorUnsupported: 'Bluetooth LE is unavailable on this device.',
    sensorUnnamed: 'Bluetooth sensor', searchWatch: 'Find a watch or sensor',

    nativeReady: 'Recording continues when the screen locks. Return here to finish the session.',
    nativeTracking: 'Recording continues while the screen is locked.',
    nativeSaving: 'Retrieving and saving session steps…',
    nativeInterrupted: 'Recovered the saved portion of an interrupted workout.',
    nativeSaveFailed: 'Could not save session data on this device.',
    nativeSteps: 'Steps come from the iPhone pedometer.',
    nativeLocationDenied: 'Allow I42FIT to access location while using the app in iPhone Settings.',

    activity: 'Activity', session: 'Activity session', type: 'Activity type', walk: 'Walk', run: 'Run', hike: 'Hike', bike: 'Cycle',
    steps: 'Steps', km: 'Kilometers', elapsed: 'Duration', start: 'Start recording', stop: 'Finish and save',
    ready: 'Keep this page open and your screen awake while recording.',
    route: 'Route map', mapEmpty: 'Start recording to see your route here.', mapAlt: 'Route preview',
    mapFallback: 'The street map could not load. Your route is still visible.',
    watch: 'Smartwatch', watchHelp: 'Apple Watch syncs automatically through Apple Health.',
    import: 'Import route', connect: 'Pair via Bluetooth', disconnect: 'Disconnect', watchSteps: 'Watch steps (optional)',
    manageRecords: 'Entries', swipeToRemove: 'Swipe a workout or meal left to remove it.', removeRecord: 'Remove entry', removeRecordPrompt: 'Remove this entry from I42FIT?', calorieUnit: 'kcal', recordRemoved: 'Entry removed.', recordChanged: 'The entries changed. Select the entry again.', recordRemoveFailed: 'The entry could not be removed.',
    quickAdd: 'Add', historyMeals: 'Meals', allEntries: 'All entries', editHistoryRecord: 'Edit', repeatHistoryMeal: 'Add to today',
    editHistoryWorkout: 'Edit workout', editHistoryMeal: 'Edit meal', editHistoryActivity: 'Edit activity', historyWeight: 'Weight (kg)', historySets: 'Sets',
    historyReps: 'Reps', historyAmount: 'Amount (g)', historyGramUnit: 'g', historyKgUnit: 'kg',
    saveHistoryChanges: 'Save changes', historyUpdated: 'Changes saved.', historyMealRepeated: 'Meal added to today’s log.',
    historySaveFailed: 'The change could not be saved.', undoRecord: 'Undo', recordRestored: 'Entry restored.', dismissHistoryNotice: 'Dismiss message',
    calorieCalculator: 'Calorie calculator', editCalorieProfile: 'Edit my profile', bgTitle: 'App background', bgHelp: 'Photo, GIF or video', bgPick: 'Choose', bgChange: 'Change', bgRemove: 'Remove', bgDim: 'Dim', bgGlass: 'Menu transparency', bgTune: 'Adjust background', bgMotion: 'Animate photos', bgSaving: 'Saving…', bgSaved: 'Done.', bgRemoved: 'Removed.', bgTooBig: 'File is over 150 MB.', bgBadType: 'Pick a photo or video.', bgFailed: 'Could not save.', bgPhoto: 'Photo', bgVideo: 'Video', bgGif: 'Animated GIF', manualCalories: 'Edit calories manually', manualCaloriesHint: 'Leave any field empty and we will fill it in for you.', manualInvalid: 'Enter calories between 800 and 10000, and keep the macros within them.', calorieWeight: 'Weight (kg)', calorieHeight: 'Height (cm)', calorieAge: 'Age',
    calorieSex: 'Sex', calorieMale: 'Male', calorieFemale: 'Female', calorieGoal: 'Goal',
    calorieActivity: 'Activity level', actSedentary: 'Sedentary (no exercise)', actLight: 'Light (1–3 days)', actModerate: 'Moderate (3–5 days)', actHigh: 'High (6–7 days)', actAthlete: 'Athlete (twice daily)',
    calorieCut: 'Lose fat', calorieMaintain: 'Maintain', calorieBulk: 'Build muscle', calculateCalories: 'Calculate',
    calorieTarget: 'Calories', calorieProtein: 'Protein (g)', calorieCarbs: 'Carbs (g)', calorieFat: 'Fat (g)',
    calorieInvalid: 'The calculated target is unsuitable for these inputs. Consult a professional.', calorieSaveFailed: 'The calorie target could not be saved on this device.',
    saveImport: 'Save imported activity', cancel: 'Cancel', save: 'Save', history: 'Activity history', daily: 'History', log: 'History', dailyKind: 'Entry type', dailyAll: 'All exercises', gymKind: 'Gym exercises', dailyNone: 'No entries of this type.', dailyEmpty: 'Your days with workouts, equipment, steps, and calories will appear here.', dailyWorkouts: 'Workouts', dailyEquip: 'Equipment', dailyKcalOut: 'Active calories from Health', dailyKcalIn: 'Calories eaten', today: 'Today', historyEmpty: 'Saved sessions will appear here.',
    gpsWaiting: 'Finding your location… Keep this page open.', gpsWeak: 'Waiting for a stronger GPS signal…',
    gpsDenied: 'Location permission is unavailable. Step counting can continue if motion sensing is available.',
    gpsUnavailable: 'Location is currently unavailable.', tracking: 'Recording your route. Keep this page open.',
    motion: 'Steps are estimated from phone motion.', watchEstimate: 'Steps are estimated using Bluetooth cadence.',
    watchEntered: 'Steps entered from your watch.', noSteps: 'Step data is unavailable.', bikeSteps: 'Cycling records the route and duration.',
    saved: 'Activity saved on this device.', saveFailed: 'Could not save on this device. The activity stays visible until you close this page.',
    invalidFile: 'Could not read the file. Choose a valid GPX or TCX file with route points or distance.',
    fileLarge: 'The route file exceeds the 10 MB limit.',
    importReady: 'Review the route, choose an activity type, then save it.',
    bluetoothUnavailable: 'Direct pairing is unavailable in this browser.',
    connecting: 'Choose a device broadcasting Bluetooth RSC cadence.',
    connected: 'Device connected. Start a walk or run to estimate steps from its cadence.',
    disconnected: 'Device disconnected.', connectionFailed: 'Pairing did not finish. Check that the device is broadcasting Bluetooth RSC.',
    trackLimit: 'Route point limit reached. Save and start a new session to continue mapping.',
  },
};

const $ = id => document.getElementById(id);
const nativeTracker = window.webkit?.messageHandlers?.i42Workout;
const healthSummaries = [...document.querySelectorAll('[data-health-metrics]')];
for (const summary of healthSummaries) {
  summary.append($('health-metrics-template').content.cloneNode(true));
}
let nativeSaving = false;
let nativeSensorState = {};
let nativeHealthState = {};
const storageKey = 'i42-activity-sessions';
const maxPoints = 6000;
const kindOptions = [...$('kind').querySelectorAll('input[type="radio"]')];
const activityKinds = kindOptions.map(option => option.value);
const chosenKind = () => kindOptions.find(option => option.checked).value;
function selectKind(kind) {
  const option = kindOptions.find(choice => choice.value === kind);
  if (option) option.checked = true;
}
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
let lang = read('lang', 'ar') === 'en' ? 'en' : 'ar';
const t = key => labels[lang][key];
let formatNumber;
let formatKm;
let formatDate;
const themePreference = matchMedia('(prefers-color-scheme: dark)');
const theme = read('theme', null);
if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;

function paintTheme() {
  const active = document.documentElement.dataset.theme || (themePreference.matches ? 'dark' : 'light');
  document.querySelectorAll('#themeSeg button').forEach(button => {
    const selected = button.dataset.themeSet === active;
    button.classList.toggle('on', selected);
    button.setAttribute('aria-pressed', selected);
  });
}

function updatePageTitle() {
  const view = document.body.dataset.view;
  document.title = t(view === 'log' || view === 'settings' ? view : 'activity') + ' | I42FIT';
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  formatNumber = new Intl.NumberFormat(lang);
  formatKm = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  formatDate = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' });
  updatePageTitle();
  renderCalorieTarget();
  $('privacy-policy').href = 'privacy.html#settings-' + lang;
  document.querySelectorAll('[data-label], [data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.label ?? element.dataset.i18n);
  });
  document.querySelectorAll('[data-placeholder]').forEach(element => {
    element.placeholder = t(element.dataset.placeholder);
  });
  $('app-navigation').setAttribute('aria-label', t('navigation'));
  $('settingsLink')?.setAttribute('aria-label', t('settings'));
  $('route-preview').setAttribute('aria-label', t('mapAlt'));
  $('distance-scrubber').setAttribute('aria-label', t('distanceChart'));
  document.querySelectorAll('#themeSeg button').forEach(button => {
    button.title = t(button.dataset.themeSet);
    button.setAttribute('aria-label', button.title);
  });
  document.querySelectorAll('#langSeg button').forEach(button => {
    const selected = button.dataset.lang === lang;
    button.classList.toggle('on', selected);
    button.setAttribute('aria-pressed', selected);
  });
}

function storePreference(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
const calorieForm = $('calorie-form');
const ACTIVITY_LEVELS = ['1.2', '1.375', '1.55', '1.725', '1.9'];
const calorieTargets = document.querySelector('.calorie-targets');
const calorieOutputs = [...calorieTargets.querySelectorAll('[data-calorie-target]')];
let calorieError = '';

function renderCalorieTarget() {
  const target = read('target', null);
  calorieTargets.hidden = !calorieOutputs.some(output => Number.isFinite(target?.[output.dataset.calorieTarget]));
  for (const output of calorieOutputs) {
    const value = target?.[output.dataset.calorieTarget];
    output.textContent = Number.isFinite(value) ? formatNumber.format(value) : '—';
  }
  $('calorie-error').textContent = calorieError ? t(calorieError) : '';
}

function setCalorieProfileEditing(editing) {
  const profile = read('profile', null);
  if (profile) {
    for (const key of ['w', 'h', 'a', 'g', 'goal']) {
      calorieForm.elements.namedItem(key).value = profile[key];
    }
    // Profiles saved before the activity selector existed used the moderate level.
    calorieForm.elements.namedItem('act').value = ACTIVITY_LEVELS.includes(String(profile.act)) ? String(profile.act) : '1.55';
  } else if (!editing) {
    calorieForm.reset();
  }
  calorieForm.hidden = Boolean(profile) && !editing;
  $('edit-calorie-profile').hidden = !profile || editing;
  $('cancel-calorie-profile').hidden = !profile || !editing;
  calorieError = '';
  renderCalorieTarget();
}

calorieForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!calorieForm.reportValidity()) return;
  const profile = Object.fromEntries(new FormData(calorieForm));
  const {w, h, a, g, goal, act} = profile;
  if (!['m', 'f'].includes(g) || !['-400', '0', '300'].includes(goal) || !ACTIVITY_LEVELS.includes(act)) return;
  const bmr = 10 * w + 6.25 * h - 5 * a + (g === 'm' ? 5 : -161);
  const kcal = Math.round(bmr * Number(act) + Number(goal));
  const pro = Math.round(w * 2);
  const fat = Math.round(kcal * .25 / 9);
  const carb = Math.max(0, Math.round((kcal - pro * 4 - fat * 9) / 4));
  if (kcal < 1200 || pro * 4 + fat * 9 > kcal) {
    calorieError = 'calorieInvalid';
    renderCalorieTarget();
    return;
  }
  try {
    const previousTarget = localStorage.getItem('target');
    localStorage.setItem('target', JSON.stringify({kcal, pro, carb, fat}));
    try {
      localStorage.setItem('profile', JSON.stringify(profile));
    } catch (error) {
      if (previousTarget === null) localStorage.removeItem('target');
      else localStorage.setItem('target', previousTarget);
      throw error;
    }
  } catch {
    calorieError = 'calorieSaveFailed';
    renderCalorieTarget();
    return;
  }
  setCalorieProfileEditing(false);
});
$('edit-calorie-profile').onclick = () => {
  setCalorieProfileEditing(true);
  calorieForm.elements.namedItem('w').focus();
};
$('cancel-calorie-profile').onclick = () => setCalorieProfileEditing(false);

// ===== App background (photo, GIF or video from the library) =====
let bgPreviewUrl = null;
let bgStatusKey = '';
let bgTuneOpen = false;
async function renderBackgroundSettings() {
  const bg = window.I42Background;
  if (!bg) return;
  const record = await bg.current();
  const settings = bg.settings();
  const preview = $('bg-preview');
  if (bgPreviewUrl) URL.revokeObjectURL(bgPreviewUrl);
  bgPreviewUrl = null;
  preview.replaceChildren();
  preview.hidden = !record;
  if (!record) bgTuneOpen = false;
  $('bg-options').hidden = !record || !bgTuneOpen;
  $('bg-tune').hidden = !record;
  $('bg-tune').setAttribute('aria-expanded', String(bgTuneOpen));
  $('bg-tune').setAttribute('aria-label', t('bgTune'));
  $('bg-remove').hidden = !record;
  $('bg-remove').setAttribute('aria-label', t('bgRemove'));
  document.querySelector('.bg-pick span').textContent = t(record ? 'bgChange' : 'bgPick');
  $('bg-dim').value = String(Math.round(settings.dim * 100));
  $('bg-glass').value = String(Math.round(settings.glass * 100));
  showBackgroundValues();
  $('bg-motion').checked = settings.motion;
  $('bg-status').textContent = bgStatusKey ? t(bgStatusKey) : '';
  if (!record) return;
  bgPreviewUrl = URL.createObjectURL(record.blob);
  const media = document.createElement(record.kind === 'video' ? 'video' : 'img');
  if (record.kind === 'video') Object.assign(media, {muted: true, loop: true, autoplay: true, playsInline: true});
  media.src = bgPreviewUrl;
  preview.append(media);
}
function showBackgroundValues() {
  $('bg-dim-value').textContent = $('bg-dim').value + '%';
  $('bg-glass-value').textContent = $('bg-glass').value + '%';
}
$('bg-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file || !window.I42Background) return;
  bgStatusKey = 'bgSaving';
  $('bg-status').textContent = t(bgStatusKey);
  try {
    await window.I42Background.set(file);
    bgStatusKey = 'bgSaved';
  } catch (error) {
    bgStatusKey = error.message === 'size' ? 'bgTooBig' : error.message === 'type' ? 'bgBadType' : 'bgFailed';
  }
  renderBackgroundSettings();
});
$('bg-tune').onclick = () => {
  bgTuneOpen = !bgTuneOpen;
  $('bg-options').hidden = !bgTuneOpen;
  $('bg-tune').setAttribute('aria-expanded', String(bgTuneOpen));
};
$('bg-remove').onclick = async () => {
  await window.I42Background?.clear();
  bgStatusKey = 'bgRemoved';
  renderBackgroundSettings();
};
$('bg-dim').addEventListener('input', event => { window.I42Background?.update({dim: Number(event.target.value) / 100}); showBackgroundValues(); });
$('bg-glass').addEventListener('input', event => { window.I42Background?.update({glass: Number(event.target.value) / 100}); showBackgroundValues(); });
$('bg-motion').addEventListener('change', event => window.I42Background?.update({motion: event.target.checked}));

// Manual target: the user types the calories (and optionally macros) directly.
const manualForm = $('manual-calorie-form');
const manualToggle = $('manual-calorie-toggle');
function setManualCalorieOpen(open) {
  manualForm.hidden = !open;
  manualToggle.hidden = open;
  manualToggle.setAttribute('aria-expanded', String(open));
  $('manual-calorie-error').textContent = '';
  if (!open) return;
  touchedMacros.clear();
  const target = read('target', null);
  for (const key of ['kcal', 'pro', 'carb', 'fat']) {
    manualForm.elements.namedItem(key).value = Number.isFinite(target?.[key]) ? target[key] : '';
  }
  manualForm.elements.namedItem('kcal').focus();
}
// Macros the user has not typed in follow the calories: cleared, with the suggested value as placeholder.
const touchedMacros = new Set();
function suggestMacros(kcal) {
  const weight = Number(read('profile', null)?.w);
  const pro = Math.round(weight > 0 ? weight * 2 : kcal * .3 / 4);
  const fat = Math.round(kcal * .25 / 9);
  return {pro, fat, carb: Math.max(0, Math.round((kcal - pro * 4 - fat * 9) / 4))};
}
for (const key of ['pro', 'carb', 'fat']) {
  manualForm.elements.namedItem(key).addEventListener('input', () => touchedMacros.add(key));
}
manualForm.elements.namedItem('kcal').addEventListener('input', event => {
  const kcal = Number(event.target.value);
  const suggested = kcal >= 800 ? suggestMacros(kcal) : null;
  for (const key of ['pro', 'carb', 'fat']) {
    if (touchedMacros.has(key)) continue;
    const input = manualForm.elements.namedItem(key);
    input.value = '';
    input.placeholder = suggested ? String(suggested[key]) : '';
  }
});
manualToggle.onclick = () => setManualCalorieOpen(true);
$('cancel-manual-calorie').onclick = () => setManualCalorieOpen(false);
manualForm.addEventListener('submit', event => {
  event.preventDefault();
  const field = key => manualForm.elements.namedItem(key).value.trim();
  const kcal = Math.round(Number(field('kcal')));
  const given = key => field(key) === '' ? null : Math.round(Number(field(key)));
  let pro = given('pro'), fat = given('fat'), carb = given('carb');
  // Fill empty fields with the calculator's split: 2 g/kg protein (or 30% of calories), 25% fat, carbs the rest.
  const suggested = suggestMacros(kcal);
  if (pro === null) pro = suggested.pro;
  if (fat === null) fat = suggested.fat;
  if (carb === null) carb = Math.max(0, Math.round((kcal - pro * 4 - fat * 9) / 4));
  if (!Number.isFinite(kcal) || kcal < 800 || kcal > 10000 || [pro, carb, fat].some(v => !Number.isFinite(v) || v < 0 || v > 1000)
      || pro * 4 + carb * 4 + fat * 9 > kcal * 1.15) {
    $('manual-calorie-error').textContent = t('manualInvalid');
    return;
  }
  try {
    localStorage.setItem('target', JSON.stringify({kcal, pro, carb, fat}));
  } catch {
    $('manual-calorie-error').textContent = t('calorieSaveFailed');
    return;
  }
  setManualCalorieOpen(false);
  renderCalorieTarget();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) setCalorieProfileEditing(false);
});
window.addEventListener('storage', event => {
  if (event.key === 'target' || event.key === 'profile') setCalorieProfileEditing(false);
});

applyLanguage();
paintTheme();
setCalorieProfileEditing(false);
renderBackgroundSettings();

let current = null;
let pendingImport = null;
let selected = null;
let watchDevice = null;
let watchMeasurement = null;
let cadenceSample = null;
let timer = null;
let fixId = null;
let lastFix = null;
let lastSignal = null;
let pointCount = 0;
let motionSample = null;
let map = null;
let mapLayer = null;
let mapLibrary = null;
let mapFailed = false;
let chartSession = null;
let chartIndex = null;
let chartSamples = [];
let chartMarker = null;

function distanceBetween(a, b) {
  const rad = Math.PI / 180;
  const lat = (b[0] - a[0]) * rad;
  const lon = (b[1] - a[1]) * rad;
  const h = Math.sin(lat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(lon / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}

function validPoint(point) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) &&
    Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180;
}

function savedSessions() {
  const saved = read(storageKey, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(s => s && typeof s.id === 'string' && activityKinds.includes(s.kind) &&
    Number.isFinite(s.started) && Math.abs(s.started) <= 8.64e15 &&
    Number.isFinite(s.seconds) && s.seconds >= 0 && Number.isFinite(s.meters) && s.meters >= 0 &&
    (s.steps === null || Number.isFinite(s.steps) && s.steps >= 0) &&
    Array.isArray(s.paths) && s.paths.every(path => Array.isArray(path) && path.every(validPoint)));
}

function elapsed(seconds) {
  const minutes = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
  const remainder = String(Math.floor(seconds) % 60).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  return hours ? hours + ':' + minutes + ':' + remainder : minutes + ':' + remainder;
}

function showStats(session) {
  $('steps').textContent = session?.steps == null ? '—' : formatNumber.format(Math.round(session.steps));
  $('distance').textContent = formatKm.format((session?.meters ?? 0) / 1000);
  const seconds = current ? (Date.now() - current.started) / 1000 : session?.seconds ?? 0;
  $('elapsed').textContent = elapsed(Math.max(0, seconds));
  const km = (session?.meters ?? 0) / 1000;
  const cycling = session?.kind === 'bike' || !session && chosenKind() === 'bike';
  $('pace-label').textContent = t(cycling ? 'speed' : 'pace');
  $('pace').textContent = km >= .02 && seconds > 0
    ? (cycling ? formatKm.format(km * 3600 / seconds) : elapsed(seconds / km)) : '—';

  const rate = current
    ? (Date.now() - (current.heartRateAt ?? 0) <= 15000 ? current.heartRate : null)
    : session?.averageHeartRate;
  $('heart').textContent = Number.isFinite(rate) ? formatNumber.format(rate) : '—';
  $('heart-label').textContent = t(current || !session ? 'heartLive' : 'heartAverage');
  $('cadence').textContent = current && Number.isFinite(nativeSensorState.cadence) &&
    Date.now() - (nativeSensorState.cadenceAt ?? 0) <= 15000 ? formatNumber.format(nativeSensorState.cadence) : '—';
  $('source').hidden = !session;
  if (session) {
    const peak = !current && Number.isFinite(session.maxHeartRate)
      ? ' · ' + t('heartMax') + ' ' + formatNumber.format(session.maxHeartRate) : '';
    $('source').textContent = t(labels[lang][session.source] ? session.source : 'noSteps') + peak;
  }
}

function renderSplits(session) {
  const times = Array.isArray(session?.splits)
    ? session.splits.filter(seconds => Number.isFinite(seconds) && seconds >= 0).slice(0, 500) : [];
  $('split-section').hidden = !times.length;
  const longest = Math.max(1, ...times);
  $('splits').replaceChildren(...times.map((seconds, i) => {
    const row = document.createElement('li');
    const lap = document.createElement('span');
    lap.textContent = formatNumber.format(i + 1);
    const bar = document.createElement('span');
    bar.className = 'split-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.style.inlineSize = Math.max(5, seconds / longest * 100) + '%';
    const time = document.createElement('strong');
    time.textContent = elapsed(seconds);
    row.append(lap, bar, time);
    return row;
  }));
}

function renderDistance(session) {
  if (chartSession !== session?.id) {
    chartSession = session?.id;
    chartIndex = null;
  }
  chartSamples = Array.isArray(session?.distanceSamples)
    ? session.distanceSamples.filter(sample => Array.isArray(sample) && sample.length === 4 &&
        sample.every(Number.isFinite) && sample[0] >= 0 && sample[1] >= 0 && validPoint(sample.slice(2)))
    : [];
  const hasDistance = chartSamples.length >= 2 && chartSamples.at(-1)[1] > 0;
  $('distance-data').hidden = !hasDistance;
  $('distance-empty').hidden = hasDistance;
  if (!hasDistance) {
    $('distance-sample').textContent = '';
    return;
  }
  const scrubber = $('distance-scrubber');
  scrubber.max = String(chartSamples.length - 1);
  scrubber.value = String(Math.min(chartIndex ?? chartSamples.length - 1, chartSamples.length - 1));
  drawDistanceChart();
}

function drawDistanceChart() {
  if ($('distance-data').hidden) return;
  const sample = chartSamples[Number($('distance-scrubber').value)];
  if (!sample) return;
  const caption = elapsed(sample[0]) + ' · ' + formatKm.format(sample[1] / 1000) + ' ' + t('km');
  $('distance-sample').textContent = caption;
  $('distance-scrubber').setAttribute('aria-valuetext', caption);

  const canvas = $('distance-chart');
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  if (!width || !height) return;
  const scale = Math.min(devicePixelRatio || 1, 3);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim();
  const [endSeconds, endMeters] = chartSamples.at(-1);
  const left = 12;
  const baseline = height - 12;
  const x = seconds => left + seconds / Math.max(1, endSeconds) * (width - left * 2);
  const y = meters => baseline - meters / Math.max(1, endMeters) * (height - 24);
  ctx.scale(scale, scale);
  ctx.strokeStyle = styles.getPropertyValue('--line').trim();
  [0, .5, 1].forEach(tick => {
    ctx.beginPath();
    ctx.moveTo(left, y(endMeters * tick));
    ctx.lineTo(width - left, y(endMeters * tick));
    ctx.stroke();
  });
  const line = new Path2D();
  line.moveTo(left, baseline);
  chartSamples.forEach(([seconds, meters]) => line.lineTo(x(seconds), y(meters)));
  if (endSeconds > 0 && endMeters > 0) {
    const area = new Path2D(line);
    area.lineTo(x(endSeconds), baseline);
    area.closePath();
    const gradient = ctx.createLinearGradient(0, 0, 0, baseline);
    gradient.addColorStop(0, accent);
    gradient.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha = .23;
    ctx.fillStyle = gradient;
    ctx.fill(area);
    ctx.restore();
  }
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = accent;
  ctx.stroke(line);
  ctx.beginPath();
  ctx.arc(x(sample[0]), y(sample[1]), 5, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
}

function syncChartMarker() {
  const place = chartIndex === null ? null : chartSamples[chartIndex]?.slice(2);
  if (!map) return;
  if (!place) {
    chartMarker?.remove();
    chartMarker = null;
    return;
  }
  if (chartMarker) chartMarker.setLatLng(place);
  else chartMarker = L.circleMarker(place, {
    radius: 8, color: '#fff', weight: 2, fillColor: '#c65017', fillOpacity: 1,
  }).addTo(map);
  chartMarker.bringToFront();
}

function drawPreview(paths) {
  const canvas = $('route-preview');
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  if (!width || !height) return;
  const scale = Math.min(devicePixelRatio || 1, 3);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const project = drawRoutePath(ctx, paths, width, height, color, 4);
  const place = chartIndex === null ? null : chartSamples[chartIndex]?.slice(2);
  if (place) {
    ctx.beginPath();
    ctx.arc(...project(place), 7, 0, Math.PI * 2);
    ctx.fillStyle = '#c65017';
    ctx.fill();
  }
}

function drawRoutePath(ctx, paths, width, height, color, lineWidth) {
  const origin = paths.find(path => path.length)[0];
  const centerLatitude = Math.max(.01, Math.cos(origin[0] * Math.PI / 180));
  const coordinates = ([lat, lon]) => [
    (((lon - origin[1]) + 540) % 360 - 180) * centerLatitude, origin[0] - lat,
  ];
  const projected = paths.filter(path => path.length).map(path => path.map(coordinates));
  const flat = projected.flat();
  const xs = flat.map(point => point[0]);
  const ys = flat.map(point => point[1]);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const fit = Math.min((width - 40) / Math.max(maxX - minX, .00001), (height - 40) / Math.max(maxY - minY, .00001));
  const project = ([x, y]) => [width / 2 + (x - (minX + maxX) / 2) * fit, height / 2 + (y - (minY + maxY) / 2) * fit];
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = ctx.lineCap = 'round';
  projected.forEach(path => {
    ctx.beginPath();
    path.forEach((point, index) => index ? ctx.lineTo(...project(point)) : ctx.moveTo(...project(point)));
    ctx.stroke();
    const [x, y] = project(path.at(-1));
    ctx.beginPath();
    ctx.arc(x, y, lineWidth + 1, 0, Math.PI * 2);
    ctx.fill();
  });
  return point => project(coordinates(point));
}

function loadMap() {
  if (mapLibrary) return mapLibrary;
  const base = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = base + '.css';
  css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
  css.crossOrigin = 'anonymous';
  const js = document.createElement('script');
  js.src = base + '.js';
  js.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
  js.crossOrigin = 'anonymous';
  const loaded = element => new Promise((resolve, reject) => {
    element.onload = resolve;
    element.onerror = reject;
    document.head.append(element);
  });
  mapLibrary = Promise.all([loaded(css), loaded(js)]).then(() => {
    $('map').hidden = false;
    map = L.map('map', { scrollWheelZoom: false });
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });
    mapLayer = L.layerGroup().addTo(map);
    tiles.on('tileerror', () => {
      $('map-status').textContent = t('mapFallback');
      $('map-status').hidden = false;
    });
    tiles.on('tileload', () => { $('map-status').hidden = true; });
    renderRoute();
    tiles.addTo(map);
  }).catch(() => {
    mapFailed = true;
    map?.remove();
    map = null;
    renderRoute();
  });
  return mapLibrary;
}

function renderRoute() {
  const session = current ?? pendingImport ?? selected;
  const paths = session?.paths ?? [];
  const points = paths.flat();
  const mapLink = $('google-endpoint');
  const endpoint = points.at(-1);
  mapLink.hidden = !endpoint || Boolean(current);
  if (!mapLink.hidden) {
    const url = new URL('https://www.google.com/maps/search/');
    url.searchParams.set('api', '1');
    url.searchParams.set('query', endpoint.join(','));
    mapLink.href = url.href;
  }
  const distance = $('map-distance');
  distance.hidden = !points.length;
  distance.textContent = t('routeDistance') + ' · ' + formatKm.format((session?.meters ?? 0) / 1000) + ' ' + t('km');
  $('map-empty').hidden = Boolean(points.length);
  $('map').hidden = !map || !points.length;
  $('route-preview').hidden = Boolean(map) || !points.length;
  if (!points.length) {
    syncChartMarker();
    $('map-status').hidden = true;
    return;
  }
  if (!map) {
    drawPreview(paths);
    if (mapFailed) {
      $('map-status').textContent = t('mapFallback');
      $('map-status').hidden = false;
    } else {
      loadMap();
    }
    return;
  }
  map.invalidateSize();
  mapLayer.clearLayers();
  L.polyline(paths, { color: '#087cb9', weight: 5 }).addTo(mapLayer);
  if (points.length > 1) L.circleMarker(points[0], { radius: 5, color: '#fff', fillColor: '#137c5c', fillOpacity: 1 }).addTo(mapLayer);
  L.circleMarker(points.at(-1), { radius: 6, color: '#fff', fillColor: '#086ba8', fillOpacity: 1 }).addTo(mapLayer);
  if (points.length === 1) map.setView(points[0], 16);
  else map.fitBounds(points, { maxZoom: 17, padding: [22, 22] });
  syncChartMarker();
}

const dayKey = time => { const d = new Date(time); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };

const historyRemove = $('history-remove');
const historyEdit = $('history-edit');
const historyEditForm = $('history-edit-form');
const workoutFields = $('history-workout-fields');
const foodFields = $('history-food-fields');
const activityFields = $('history-activity-fields');
const historyActivityKind = historyEditForm.elements.namedItem('kind');
const historyActivityDescription = historyEditForm.elements.namedItem('description');
const historyGrams = $('history-food-grams');
const historyUndo = $('history-undo');
let recordToRemove = null;
let historyDraft = null;
let removedHistoryRecord = null;
let historyMessageTimer;

function showHistoryMessage(key) {
  clearTimeout(historyMessageTimer);
  $('history-status').textContent = key ? t(key) : '';
  $('history-feedback').hidden = !key;
  historyUndo.hidden = !removedHistoryRecord;
  if (key && !removedHistoryRecord) historyMessageTimer = setTimeout(() => showHistoryMessage(''), 4500);
}

function findHistoryRecord(record) {
  const entries = read(record.key, []);
  if (!Array.isArray(entries)) return null;
  const index = record.id === undefined
    ? JSON.stringify(entries) === record.snapshot ? record.index : -1
    : entries.findIndex(item => item?.id === record.id);
  return index >= 0 && index < entries.length ? {entries, index, item: entries[index]} : null;
}

function focusHistoryDay(date) {
  if (document.body.dataset.view !== 'log') {
    $('history-title').focus({preventScroll: true});
    return;
  }
  const day = [...$('daily').children].find(item => item.dataset.date === date);
  (day?.querySelector('summary') ?? $('daily-kind')).focus({preventScroll: true});
}

function requestRecordRemoval(record) {
  if (historyRemove.open) return;
  recordToRemove = record;
  historyRemove.returnValue = '';
  $('history-remove-description').textContent = t('removeRecordPrompt') + ' ' + record.label;
  historyRemove.showModal();
}

historyRemove.addEventListener('close', () => {
  const record = recordToRemove;
  recordToRemove = null;
  if (!record || historyRemove.returnValue !== 'remove') return;
  const found = findHistoryRecord(record);
  let message = 'recordChanged';
  if (found) {
    const {entries, index, item} = found;
    try {
      entries.splice(index, 1);
      localStorage.setItem(record.key, JSON.stringify(entries));
      removedHistoryRecord = {key: record.key, id: record.id, index, item, date: record.date};
      if (record.key === storageKey && selected?.id === record.id) {
        selected = null;
        $('tracking-status').textContent = '';
      }
      message = 'recordRemoved';
    } catch {
      message = 'recordRemoveFailed';
    }
  }
  showHistoryMessage(message);
  updateView();
  focusHistoryDay(record.date);
});

historyUndo.onclick = () => {
  const record = removedHistoryRecord;
  if (!record) return;
  try {
    const entries = read(record.key, []);
    if (!Array.isArray(entries)) throw Error('Invalid history');
    if (record.id === undefined || !entries.some(entry => entry?.id === record.id)) {
      entries.splice(Math.min(record.index, entries.length), 0, record.item);
      localStorage.setItem(record.key, JSON.stringify(entries));
    }
  } catch {
    showHistoryMessage('historySaveFailed');
    return;
  }
  removedHistoryRecord = null;
  showHistoryMessage('recordRestored');
  updateView();
  focusHistoryDay(record.date);
};
$('history-dismiss').onclick = () => {
  removedHistoryRecord = null;
  showHistoryMessage('');
  focusHistoryDay();
};

function adjustedHistoryFood(item, grams) {
  const scale = grams / Number(item.g);
  const nutrition = Object.fromEntries(['kcal', 'pro', 'carb', 'fat'].map(key => [key, Number(item[key]) * scale]));
  return Object.values(nutrition).every(value => Number.isFinite(value) && value >= 0)
    ? {...item, g: grams, ...nutrition} : null;
}

function previewHistoryFood() {
  const food = historyGrams.validity.valid && historyDraft
    ? adjustedHistoryFood(historyDraft.item, historyGrams.valueAsNumber) : null;
  $('history-food-preview').textContent = food ? formatNumber.format(Math.round(food.kcal)) + ' ' + t('calorieUnit') : '';
}

function openHistoryEditor(record, repeat = false) {
  const found = findHistoryRecord(record);
  if (!found) {
    showHistoryMessage('recordChanged');
    renderHistory();
    return;
  }
  const {item} = found;
  const workout = record.key === 'exercises';
  const activity = record.key === storageKey;
  historyDraft = {record, item, workout, activity, repeat};
  workoutFields.disabled = workoutFields.hidden = !workout;
  foodFields.disabled = foodFields.hidden = workout || activity;
  activityFields.disabled = activityFields.hidden = !activity;
  if (activity) {
    historyActivityKind.replaceChildren(...activityKinds.map(kind => new Option(t(kind), kind)));
    historyActivityKind.value = item.kind;
    historyActivityDescription.value = item.description ?? '';
  } else if (workout) {
    for (const key of ['weight', 'sets', 'reps']) historyEditForm.elements.namedItem(key).value = item[key] ?? '';
  } else {
    historyGrams.value = item.g;
    previewHistoryFood();
  }
  const title = activity ? 'editHistoryActivity'
    : workout ? 'editHistoryWorkout' : repeat ? 'repeatHistoryMeal' : 'editHistoryMeal';
  $('history-edit-title').textContent = t(title);
  $('history-edit-entry').textContent = record.label;
  $('history-edit-save').textContent = t(repeat ? 'repeatHistoryMeal' : 'saveHistoryChanges');
  $('history-edit-error').textContent = '';
  historyEdit.showModal();
}

historyGrams.addEventListener('input', previewHistoryFood);
$('history-edit-cancel').onclick = () => historyEdit.close();
historyEdit.addEventListener('close', () => { historyDraft = null; });
historyEditForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!historyDraft || !historyEditForm.reportValidity()) return;
  const {record, workout, activity, repeat} = historyDraft;
  const found = findHistoryRecord(record);
  if (!found) {
    $('history-edit-error').textContent = t('recordChanged');
    renderHistory();
    return;
  }
  const {entries, index, item} = found;
  let changed;
  if (activity) {
    const kind = historyActivityKind.value;
    if (activityKinds.includes(kind)) changed = {...item, kind, description: historyActivityDescription.value.trim().slice(0, 280)};
  } else if (workout) {
    changed = {...item, ...Object.fromEntries(new FormData(historyEditForm))};
  } else {
    changed = adjustedHistoryFood(item, historyGrams.valueAsNumber);
  }
  if (!changed) {
    $('history-edit-error').textContent = t('historySaveFailed');
    return;
  }
  try {
    if (repeat) {
      const key = 'log-' + dayKey(Date.now());
      const todayEntries = key === record.key ? entries : read(key, []);
      if (!Array.isArray(todayEntries)) throw Error('Invalid history');
      const {mealId, ...entry} = changed;
      localStorage.setItem(key, JSON.stringify([entry, ...todayEntries]));
    } else {
      entries[index] = changed;
      localStorage.setItem(record.key, JSON.stringify(entries));
    }
  } catch {
    $('history-edit-error').textContent = t('historySaveFailed');
    return;
  }
  historyEdit.close();
  showHistoryMessage(repeat ? 'historyMealRepeated' : 'historyUpdated');
  if (activity) {
    if (selected?.id === record.id) {
      selected = changed;
      if (!current && !pendingImport) selectKind(changed.kind);
    }
    updateView();
  } else {
    renderDaily();
  }
  focusHistoryDay(record.date);
});

function activityHistoryRecord(session) {
  return {
    key: storageKey, id: session.id, kind: session.kind, date: dayKey(session.started),
    label: t(session.kind) + ' · ' + formatKm.format(session.meters / 1000) + ' ' + t('km'),
    detail: session.description,
  };
}

function historyAction(record, key, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = t(key);
  button.setAttribute('aria-label', t(key) + ' · ' + record.label);
  button.onclick = () => handler(record);
  if (key === 'removeRecord') button.className = 'history-remove-button';
  return button;
}

function renderDaily() {
  const dayStates = new Map([...$('daily').querySelectorAll('details')]
    .map(details => [details.parentElement.dataset.date, details.open]));
  const days = new Map();
  const day = key => {
    if (!days.has(key)) days.set(key, { kinds: new Set(), workouts: 0, steps: 0, kcalOut: null, kcalIn: 0, records: [] });
    return days.get(key);
  };
  for (const session of savedSessions()) {
    const date = dayKey(session.started);
    const entry = day(date);
    entry.kinds.add(session.kind);
    entry.workouts++;
    entry.records.push(activityHistoryRecord(session));
    entry.steps += session.steps ?? 0;
  }
  const exercises = read('exercises', []);
  if (Array.isArray(exercises)) {
    const snapshot = JSON.stringify(exercises);
    exercises.forEach((e, index) => {
      if (!e || typeof e.date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(e.date)) return;
      const entry = day(e.date);
      const name = e.ar && e.en ? (lang === 'ar' ? e.ar : e.en) : String(e.name);
      const label = name + ' · ' + formatNumber.format(+e.sets) + ' × ' + formatNumber.format(+e.reps);
      entry.kinds.add('gym');
      entry.workouts++;
      const detail = [e.weight !== '' && e.weight != null ? formatNumber.format(Number(e.weight)) + ' ' + t('historyKgUnit') : '',
        e.equip ? String(e.equipLabel?.[lang] ?? e.equip) : ''].filter(Boolean).join(' · ');
      entry.records.push({key: 'exercises', index, snapshot, kind: 'gym', date: e.date, label, detail});
    });
  }
  for (const h of nativeHealthState.days ?? []) {
    const entry = day(h.date);
    if (Number.isFinite(h.steps)) entry.steps = Math.max(entry.steps, h.steps);
    if (Number.isFinite(h.kcal)) entry.kcalOut = h.kcal;
  }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!/^log-\d{4}-\d\d-\d\d$/.test(key)) continue;
      const food = read(key, []);
      if (!Array.isArray(food) || !food.length) continue;
      const snapshot = JSON.stringify(food);
      const date = key.slice(4);
      food.forEach((item, index) => {
        if (!item || typeof item.name !== 'string') return;
        const entry = day(date);
        const kcal = Number(item.kcal) || 0;
        entry.kinds.add('food');
        entry.kcalIn += kcal;
        const label = item.name + ' · ' + formatNumber.format(Math.round(kcal)) + ' ' + t('calorieUnit');
        const editable = Number.isFinite(Number(item.g)) && Number(item.g) > 0 &&
          ['kcal', 'pro', 'carb', 'fat'].every(nutrient => Number.isFinite(Number(item[nutrient])) && Number(item[nutrient]) >= 0);
        const detail = editable ? formatNumber.format(Number(item.g)) + ' ' + t('historyGramUnit') : '';
        entry.records.push({key, index, snapshot, kind: 'food', date, label, detail, editable});
      });
    }
  } catch {}
  const todayKey = dayKey(Date.now());
  const dayFormat = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' });
  const picker = $('daily-kind');
  const choice = picker.value || 'all';
  picker.replaceChildren(...['all', 'food', 'gym', ...activityKinds].map(value => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value === 'all' ? t('allEntries') : value === 'food' ? t('historyMeals') : value === 'gym' ? t('gymKind') : t(value);
    return option;
  }));
  picker.value = choice;
  const sorted = [...days.entries()].filter(([, d]) => choice === 'all' || d.kinds.has(choice))
    .sort(([a], [b]) => b.localeCompare(a)).slice(0, 30);
  $('daily-empty').hidden = Boolean(sorted.length);
  $('daily-empty').textContent = t(choice === 'all' || !days.size ? 'dailyEmpty' : 'dailyNone');
  $('daily').replaceChildren(...sorted.map(([key, d]) => {
    const li = document.createElement('li');
    li.dataset.date = key;
    const title = document.createElement('strong');
    const [y, m, dd] = key.split('-').map(Number);
    title.textContent = key === todayKey ? t('today') : dayFormat.format(new Date(y, m - 1, dd));
    const stats = document.createElement('div');
    stats.className = 'daily-stats';
    const stat = (label, value, icon) => {
      const span = document.createElement('span');
      if (icon) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const use = document.createElementNS(svg.namespaceURI, 'use');
        svg.setAttribute('class', 'activity-icon');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        use.setAttribute('href', '#activity-icon-' + icon);
        svg.append(use);
        span.append(svg);
      }
      const b = document.createElement('b');
      b.textContent = value;
      span.append(b, label);
      return span;
    };
    stats.append(
      stat(t('dailyWorkouts'), formatNumber.format(d.workouts)),
      stat(t('steps'), d.steps ? formatNumber.format(d.steps) : '—', 'steps'),
      stat(t('dailyKcalOut'), d.kcalOut == null ? '—' : formatNumber.format(d.kcalOut), 'calories'),
      stat(t('dailyKcalIn'), d.kcalIn ? formatNumber.format(Math.round(d.kcalIn)) : '—')
    );
    li.append(title, stats);
    const records = choice === 'all' ? d.records : d.records.filter(record => record.kind === choice);
    if (records.length) {
      const details = document.createElement('details');
      details.open = dayStates.get(key) ?? key === todayKey;
      const summary = document.createElement('summary');
      summary.textContent = t('manageRecords') + ' · ' + formatNumber.format(records.length);
      details.append(summary);
      if (records.some(record => record.id === undefined)) {
        const hint = document.createElement('p');
        hint.className = 'hint history-swipe-hint';
        hint.textContent = t('swipeToRemove');
        details.append(hint);
      }
      const list = document.createElement('ul');
      for (const record of records) {
        const row = document.createElement('li');
        const name = document.createElement('div');
        name.className = 'history-entry-name';
        const label = document.createElement('span');
        label.textContent = record.label;
        name.append(label);
        if (record.detail) {
          const detail = document.createElement('small');
          detail.textContent = record.detail;
          name.append(detail);
        }
        const actions = document.createElement('div');
        actions.className = 'history-entry-actions';
        if (record.key === storageKey || record.key === 'exercises' || record.editable) {
          actions.append(historyAction(record, 'editHistoryRecord', openHistoryEditor));
        }
        if (record.editable) actions.append(historyAction(record, 'repeatHistoryMeal', entry => openHistoryEditor(entry, true)));
        actions.append(historyAction(record, 'removeRecord', requestRecordRemoval));
        const content = document.createElement('div');
        content.className = 'history-entry-content';
        content.append(name, actions);
        row.append(content);
        if (record.id === undefined) {
          row.className = 'history-entry-swipe';
          const reveal = document.createElement('span');
          reveal.className = 'history-swipe-action';
          reveal.textContent = t('removeRecord');
          reveal.setAttribute('aria-hidden', 'true');
          row.prepend(reveal);
          enableLeftSwipe(row, () => requestRecordRemoval(record));
        }
        list.append(row);
      }
      details.append(list);
      li.append(details);
    }
    return li;
  }));
}

$('daily-kind').onchange = () => renderDaily();
function validRouteWeight(value) {
  const kg = Number(value);
  return Number.isFinite(kg) && kg >= 25 && kg <= 350;
}

function routeExportStats(session, weight, seconds = session.seconds) {
  const km = session.meters / 1000;
  const hours = seconds / 3600;
  // Reference intensities from the 2024 Adult Compendium. Tennis doubles is a proxy for padel.
  const met = { walk: 3.8, run: 7.5, hike: 6, bike: 6.8, padel: 4.5, strength: 3.5 }[session.kind];
  const imported = Number.isFinite(session.importedCalories) && session.importedCalories >= 0;
  const estimatedRate = hours > 0 && validRouteWeight(weight) && met ? (met - 1) * Number(weight) : null;
  const calories = imported ? session.importedCalories : estimatedRate == null ? null : estimatedRate * hours;
  const rate = hours > 0 && calories != null ? calories / hours : null;
  return {
    km,
    duration: elapsed(Math.max(0, seconds)),
    pace: km >= .02 && hours > 0 ? elapsed(seconds / km) : null,
    speed: km >= .02 && hours > 0 ? km / hours : null,
    calories,
    rate,
    source: imported ? 'routeImportedCalories' : calories != null ? 'routeEstimated'
      : hours > 0 ? 'routeNoWeight' : 'routeNoDuration',
  };
}

function drawActivityShareCard(canvas, session, stats, photo) {
  const width = 1080;
  const height = photo ? 1920 : 1350;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rtl = lang === 'ar';
  const ink = '#eef6ff';
  const muted = '#b9cee6';
  const mint = '#63efba';
  const anchor = rtl ? width - 72 : 72;

  function text(value, x, y, size, color, weight, maxWidth) {
    ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.direction = rtl ? 'rtl' : 'ltr';
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(value, x, y, maxWidth);
  }
  function fillBox(x, y, w, h, radius, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  ctx.fillStyle = '#101b2e';
  ctx.fillRect(0, 0, width, height);
  if (photo) {
    const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
    const w = photo.naturalWidth * scale;
    const h = photo.naturalHeight * scale;
    ctx.drawImage(photo, (width - w) / 2, (height - h) / 2, w, h);
    const shade = ctx.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, 'rgba(5, 13, 26, .78)');
    shade.addColorStop(.32, 'rgba(5, 13, 26, 0)');
    shade.addColorStop(.74, 'rgba(5, 13, 26, .36)');
    shade.addColorStop(1, 'rgba(5, 13, 26, .88)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
  }

  text('I42FIT', anchor, 116, 42, mint, 800, 936);
  text(t(session.kind), anchor, 195, 72, ink, 800, 936);
  text(formatDate.format(session.started), anchor, 251, 30, ink, 500, 936);

  const panelTop = photo ? 1050 : 300;
  const plotHeight = photo ? 300 : 468;
  const plotWidth = 936;
  const plotX = 72;
  const hasRoute = session.paths.some(path => path.length > 1);
  if (photo) fillBox(40, panelTop - 30, 1000, 807, 48, 'rgba(11, 25, 45, .88)');
  fillBox(plotX, panelTop, plotWidth, plotHeight, 32, photo ? 'rgba(27,49,72,.56)' : '#1b304d');
  if (hasRoute) {
    ctx.save();
    ctx.translate(plotX + 28, panelTop + 24);
    const project = drawRoutePath(ctx, session.paths, plotWidth - 56, plotHeight - 48, mint, 11);
    const origin = session.paths.find(path => path.length)[0];
    ctx.beginPath();
    ctx.arc(...project(origin), 12, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.restore();
  } else {
    text(t('routeNoGPS'), rtl ? plotX + plotWidth - 28 : plotX + 28, panelTop + plotHeight / 2 + 11, 34, muted, 600, plotWidth - 56);
  }

  const withUnit = (value, unit) => value == null ? '—' : formatNumber.format(Math.round(value)) + ' ' + t(unit);
  const cycling = session.kind === 'bike';
  const metrics = [
    ['routeDistance', formatKm.format(stats.km) + ' ' + t('km')],
    ['elapsed', stats.duration],
    cycling
      ? ['routeSpeed', stats.speed == null ? '—' : formatKm.format(stats.speed) + ' ' + t('routeSpeedUnit')]
      : ['routePace', stats.pace ? stats.pace + ' ' + t('pace') : '—'],
    ['steps', session.steps == null ? '—' : formatNumber.format(Math.round(session.steps))],
    ['routeCalories', withUnit(stats.calories, 'routeCalorieUnit')],
    ['routeBurnRate', withUnit(stats.rate, 'routeRateUnit')],
  ];
  const metricsTop = panelTop + plotHeight + 30;
  metrics.forEach(([label, value], index) => {
    const column = rtl ? 1 - index % 2 : index % 2;
    const x = 72 + column * 478;
    const y = metricsTop + Math.floor(index / 2) * 136;
    fillBox(x, y, 458, 120, 20, photo ? 'rgba(36, 61, 89, .78)' : '#213752');
    const edge = rtl ? x + 434 : x + 24;
    text(t(label), edge, y + 38, 27, muted, 600, 410);
    text(value, edge, y + 91, 43, ink, 800, 410);
  });
  text(t(stats.source), anchor, metricsTop + 433, 25, muted, 500, 936);
}

const routeShare = $('route-share');
const shareCanvas = $('route-share-preview');
const shareButton = $('share-route-image');
const downloadButton = $('download-route-image');
const savePhotosButton = $('save-route-photos');
shareButton.hidden = !nativeTracker && typeof navigator.share !== 'function';
downloadButton.hidden = Boolean(nativeTracker);
savePhotosButton.hidden = !nativeTracker;
let routeSaveSequence = 0;
let pendingRouteSave = null;
function setRouteExportBusy(busy) {
  shareButton.disabled = downloadButton.disabled = busy;
  savePhotosButton.disabled = busy || pendingRouteSave !== null;
}
let shareSession = null;
let sharePhoto = null;
let photoRequest = 0;

function routeShareStatus(message) {
  $('export-status').textContent = message ? t(message) : '';
  $('export-status').hidden = !message;
}

function renderRouteShare() {
  const profileWeight = read('profile', null)?.w;
  $('route-weight-label').hidden = Number.isFinite(shareSession.importedCalories) || validRouteWeight(profileWeight);
  const weight = validRouteWeight(profileWeight) ? profileWeight : $('route-weight').valueAsNumber;
  drawActivityShareCard(shareCanvas, shareSession, routeExportStats(shareSession, weight), sharePhoto);
  const cardMode = !sharePhoto;
  $('route-share-card').classList.toggle('on', cardMode);
  $('route-share-card').setAttribute('aria-pressed', String(cardMode));
  setRouteExportBusy(false);
}

$('export-route').onclick = () => {
  if (!selected || current || pendingImport) return;
  shareSession = selected;
  sharePhoto = null;
  $('route-photo').value = '';
  $('route-weight').value = '';
  routeShareStatus('');
  renderRouteShare();
  routeShare.showModal();
};
$('route-share-card').onclick = () => {
  photoRequest++;
  sharePhoto = null;
  $('route-photo').value = '';
  routeShareStatus('');
  renderRouteShare();
};
$('route-weight').oninput = () => {
  if (!shareButton.disabled) renderRouteShare();
};
routeShare.addEventListener('close', () => {
  photoRequest++;
  pendingRouteSave = null;
  shareSession = sharePhoto = null;
  $('route-photo').value = '';
});
$('route-photo').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file || !routeShare.open) return;
  const request = ++photoRequest;
  let url;
  setRouteExportBusy(true);
  routeShareStatus('routePhotoLoading');
  try {
    url = URL.createObjectURL(file);
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    if (request !== photoRequest || !routeShare.open) return;
    sharePhoto = image;
    renderRouteShare();
    routeShareStatus('');
  } catch {
    if (request !== photoRequest || !routeShare.open) return;
    setRouteExportBusy(false);
    routeShareStatus('routePhotoFailed');
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
};

async function exportRouteImage(destination) {
  if (!shareSession || shareButton.disabled || (destination === 'photos' && savePhotosButton.disabled)) return;
  routeShareStatus('');
  try {
    const format = sharePhoto ? 'jpeg' : 'png';
    let image = shareCanvas.toDataURL('image/' + format, .88);
    if (nativeTracker && image.length > 2_900_000) image = shareCanvas.toDataURL('image/jpeg', .68);
    const payload = image.split(',')[1];
    if (!payload || (nativeTracker && payload.length > 2_900_000)) throw Error('Export exceeds the supported size');
    if (nativeTracker) {
      if (destination === 'photos') {
        const id = String(++routeSaveSequence);
        nativeTracker.postMessage({action:'saveRoutePhoto', id, image:payload});
        pendingRouteSave = id;
        savePhotosButton.disabled = true;
      } else {
        nativeTracker.postMessage({action:'shareRoute', image:payload});
      }
      return;
    }
    const name = 'I42FIT-' + dayKey(shareSession.started) + (sharePhoto ? '-story.jpg' : '-activity.png');
    const file = new File([Uint8Array.from(atob(payload), character => character.charCodeAt(0))], name, {type:'image/' + format});
    if (destination === 'share' && navigator.canShare?.({files:[file]})) {
      await navigator.share({files:[file]});
      return;
    }
    const link = document.createElement('a');
    const url = URL.createObjectURL(file);
    link.href = url;
    link.download = name;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  } catch (error) {
    if (error.name !== 'AbortError') routeShareStatus('routeExportFailed');
  }
}
shareButton.onclick = () => exportRouteImage('share');
downloadButton.onclick = () => exportRouteImage('download');
savePhotosButton.onclick = () => exportRouteImage('photos');
window.i42RoutePhotoResult = ({id, status}) => {
  if (id !== pendingRouteSave) return;
  pendingRouteSave = null;
  savePhotosButton.disabled = shareButton.disabled;
  if (routeShare.open) routeShareStatus(status);
};

function renderHistory() {
  renderDaily();
  const sessions = savedSessions();
  $('history-empty').hidden = Boolean(sessions.length);
  $('sessions').replaceChildren(...sessions.map(session => {
    const record = activityHistoryRecord(session);
    const li = document.createElement('li');
    li.className = 'session-row';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'session-summary';
    button.disabled = Boolean(current || pendingImport);
    if (selected?.id === session.id) button.setAttribute('aria-current', 'true');
    const name = document.createElement('strong');
    name.textContent = record.label;
    const date = document.createElement('small');
    date.textContent = formatDate.format(session.started);
    button.append(name, date);
    if (typeof session.description === 'string' && session.description) {
      const description = document.createElement('small');
      description.className = 'saved-description';
      description.textContent = session.description;
      button.append(description);
    }
    button.onclick = () => {
      selected = session;
      selectKind(session.kind);
      updateView();
      $('session-summary').focus();
    };
    const actions = document.createElement('div');
    actions.className = 'history-entry-actions';
    actions.append(historyAction(record, 'editHistoryRecord', openHistoryEditor), historyAction(record, 'removeRecord', requestRecordRemoval));
    li.append(button, actions);
    return li;
  }));
}

function save(session, statusId) {
  selected = session;
  $('activity-description').value = '';
  let persisted = false;
  try {
    const sessions = [session, ...savedSessions().filter(s => s.id !== session.id)];
    localStorage.setItem(storageKey, JSON.stringify(sessions));
    $(statusId).textContent = t('saved');
    persisted = true;
  } catch {
    $(statusId).textContent = t('saveFailed');
  }
  updateView();
  return persisted;
}

function updateView() {
  if (current || selected) $('session-card').open = true;
  $('session-label').textContent = t(selected && !current && !pendingImport ? 'sessionSummary' : 'session');
  $('start').hidden = Boolean(current);
  if (current) selectKind(current.kind);
  $('start').disabled = Boolean(pendingImport);
  $('stop').hidden = !current;
  $('stop').disabled = nativeSaving;
  $('export-route').hidden = !selected || Boolean(current || pendingImport);
  $('kind').disabled = Boolean(current);
  $('use-gps').disabled = Boolean(current);
  const session = current ?? pendingImport ?? selected;
  const description = $('activity-description');
  description.readOnly = Boolean(current);
  if (current) description.value = current.description ?? '';
  $('saved-description').textContent = !current && !pendingImport && typeof selected?.description === 'string'
    ? selected.description : '';
  $('saved-description').hidden = !$('saved-description').textContent;
  showStats(session);
  renderSplits(session);
  renderDistance(session);
  renderRoute();
  renderHistory();
}

function recordPosition(session, position) {
  if (current !== session) return;
  const { latitude, longitude, accuracy } = position.coords;
  if (!validPoint([latitude, longitude]) || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 35) {
    $('tracking-status').textContent = t('gpsWeak');
    return;
  }
  if (pointCount >= maxPoints) {
    $('tracking-status').textContent = t('trackLimit');
    return;
  }
  const point = [Number(latitude.toFixed(6)), Number(longitude.toFixed(6))];
  const deltaTime = lastFix ? (position.timestamp - lastFix.time) / 1000 : 0;
  if (!Number.isFinite(position.timestamp) || (lastSignal !== null && position.timestamp <= lastSignal)) return;
  const gap = lastSignal === null || (position.timestamp - lastSignal) / 1000 > 60;
  lastSignal = position.timestamp;
  if (gap) {
    session.paths.push([point]);
  } else {
    const meters = distanceBetween(lastFix.point, point);
    const jitterLimit = Math.max(4, Math.min(16, (accuracy + lastFix.accuracy) * .45));
    if (meters < jitterLimit || meters / deltaTime > (session.kind === 'bike' ? 45 : 16)) return;
    session.paths.at(-1).push(point);
    session.meters += meters;
  }
  session.distanceSamples.push([Math.max(0, Math.round((position.timestamp - session.started) / 1000)),
    Math.round(session.meters), ...point]);
  lastFix = { point, accuracy, time: position.timestamp };
  pointCount++;
  $('tracking-status').textContent = t('tracking');
  showStats(session);
  renderDistance(session);
  renderRoute();
}

function processMotion(event) {
  if (!current || current.kind === 'bike' || current.source === 'watchEstimate') return;
  const a = event.accelerationIncludingGravity;
  if (!a || ![a.x, a.y, a.z].every(Number.isFinite)) return;
  const magnitude = Math.hypot(a.x, a.y, a.z);
  const now = performance.now();
  if (!motionSample) motionSample = { baseline: magnitude, above: false, stepTime: now - 400 };
  motionSample.baseline += (magnitude - motionSample.baseline) * .12;
  const delta = magnitude - motionSample.baseline;
  if (delta > 1.65 && !motionSample.above) {
    motionSample.above = true;
    if (now - motionSample.stepTime >= (current.kind === 'run' ? 235 : 300)) {
      current.steps = (current.steps ?? 0) + 1;
      motionSample.stepTime = now;
    }
  }
  if (delta < .45) motionSample.above = false;
  current.steps ??= 0;
  current.source = 'motion';
}

async function enableMotion(session) {
  if (session.kind === 'bike' || !window.DeviceMotionEvent) return;
  try {
    if (typeof DeviceMotionEvent.requestPermission === 'function' &&
      await DeviceMotionEvent.requestPermission() !== 'granted') return;
    if (current === session) window.addEventListener('devicemotion', processMotion);
  } catch {
    // GPS recording can continue independently.
  }
}

function startTracking() {
  if (current || pendingImport) return;
  const kind = chosenKind();
  const useGPS = $('use-gps').checked;
  const description = $('activity-description').value.trim().slice(0, 280);
  if (nativeTracker) {
    nativeTracker.postMessage({ action: 'start', kind, gps: useGPS ? 'on' : 'off', description });
    return;
  }
  current = { id: crypto.randomUUID(), started: Date.now(), seconds: 0, kind, meters: 0, steps: null, paths: [], distanceSamples: [], description,
    source: kind === 'bike' ? 'bikeSteps' : 'noSteps' };
  const session = current;
  pointCount = 0;
  lastFix = lastSignal = motionSample = cadenceSample = null;
  enableMotion(session);
  $('tracking-status').textContent = t(useGPS ? 'gpsWaiting' : 'trackingNoGPS');
  if (useGPS && navigator.geolocation) {
    fixId = navigator.geolocation.watchPosition(position => recordPosition(session, position), error => {
      if (current === session) $('tracking-status').textContent = t(error.code === 1 ? 'gpsDenied' : 'gpsUnavailable');
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  } else if (useGPS) {
    $('tracking-status').textContent = t('gpsUnavailable');
  }
  timer = setInterval(() => showStats(current), 500);
  updateView();
  $('stop').focus({ preventScroll: true });
}

function finishTracking() {
  if (!current) return;
  if (nativeTracker) {
    nativeTracker.postMessage({ action: 'stop' });
    return;
  }
  const session = current;
  current = null;
  if (fixId !== null) navigator.geolocation.clearWatch(fixId);
  fixId = null;
  clearInterval(timer);
  window.removeEventListener('devicemotion', processMotion);
  session.seconds = Math.max(0, (Date.now() - session.started) / 1000);
  if (session.steps !== null) session.steps = Math.round(session.steps);
  save(session, 'tracking-status');
  if (!document.hidden) $('start').focus({ preventScroll: true });
}

const descendants = (element, name) => Array.from(element.getElementsByTagNameNS('*', name));
const childText = (element, name) => Array.from(element.children).find(child => child.localName === name)?.textContent.trim();

function parseRoute(xml) {
  const root = new DOMParser().parseFromString(xml, 'application/xml').documentElement;
  const gpx = root.localName === 'gpx';
  const tcx = root.localName === 'TrainingCenterDatabase';
  if (!gpx && !tcx) throw new Error('format');
  const source = tcx ? descendants(root, 'Activity')[0] ?? root : root;
  const segments = gpx
    ? [...descendants(source, 'trkseg'), ...descendants(source, 'rte')]
    : descendants(source, 'Track');

  let first = Infinity;
  let last = -Infinity;
  let routeMeters = 0;
  const paths = segments.map(segment => {
    const pointType = gpx ? (segment.localName === 'rte' ? 'rtept' : 'trkpt') : 'Trackpoint';
    const path = [];
    for (const item of descendants(segment, pointType)) {
      const timestamp = Date.parse(childText(item, gpx ? 'time' : 'Time'));
      if (Number.isFinite(timestamp)) {
        first = Math.min(first, timestamp);
        last = Math.max(last, timestamp);
      }
      const position = gpx ? item : descendants(item, 'Position')[0];
      if (!position) continue;
      const lat = gpx ? item.getAttribute('lat') : childText(position, 'LatitudeDegrees');
      const lon = gpx ? item.getAttribute('lon') : childText(position, 'LongitudeDegrees');
      if (!lat?.trim() || !lon?.trim()) continue;
      const point = [Number(lat), Number(lon)];
      if (!validPoint(point)) continue;
      if (path.length) routeMeters += distanceBetween(path.at(-1), point);
      path.push(point.map(value => Number(value.toFixed(6))));
    }
    return path;
  }).filter(path => path.length);

  const laps = tcx ? descendants(source, 'Lap') : [];
  const lapDistance = laps.map(lap => Number(childText(lap, 'DistanceMeters')));
  const lapTime = laps.map(lap => Number(childText(lap, 'TotalTimeSeconds')));
  const lapCalories = laps.map(lap => childText(lap, 'Calories')?.trim());
  const sum = values => {
    const total = values.reduce((result, value) => result + value, 0);
    return Number.isFinite(total) && values.every(value => Number.isFinite(value) && value >= 0) ? total : 0;
  };
  const meters = sum(lapDistance) || routeMeters;
  if (!paths.length && !meters) throw new Error('empty');
  const totalPoints = paths.reduce((total, path) => total + path.length, 0);
  const drawingPaths = paths.slice(0, maxPoints);
  const drawingPoints = drawingPaths.reduce((total, path) => total + path.length, 0);
  const reducedPaths = totalPoints <= maxPoints ? paths : drawingPaths.map(path => {
    const pointBudget = 1 + Math.floor((path.length - 1) * (maxPoints - drawingPaths.length) /
      Math.max(1, drawingPoints - drawingPaths.length));
    return pointBudget === 1 ? [path[0]] : Array.from({ length: pointBudget }, (_, i) =>
      path[Math.round(i * (path.length - 1) / (pointBudget - 1))]);
  });
  const tcxStart = Date.parse(laps[0]?.getAttribute('StartTime') ?? '');
  const sport = (source.getAttribute('Sport') ?? '').toLowerCase();
  const kind = { walking: 'walk', running: 'run', biking: 'bike', cycling: 'bike', hiking: 'hike' }[sport];
  return {
    id: crypto.randomUUID(), kind,
    started: Number.isFinite(tcxStart) ? tcxStart : Number.isFinite(first) ? first : Date.now(),
    seconds: sum(lapTime) || (Number.isFinite(first) ? (last - first) / 1000 : 0),
    importedCalories: lapCalories.length && lapCalories.every(value => value && Number.isFinite(+value) && +value >= 0)
      ? sum(lapCalories.map(Number)) : undefined,
    meters, steps: null, paths: reducedPaths, source: 'noSteps',
  };
}

function receiveCadence(event) {
  if (!current || current.kind === 'bike') return;
  const value = event.target.value;
  if (value.byteLength < 4) return;
  const time = performance.now();
  const rate = value.getUint8(3);
  const previous = cadenceSample;
  cadenceSample = { rate, time };
  if (current.source !== 'watchEstimate') {
    current.source = 'watchEstimate';
    current.steps ??= 0;
  }
  const interval = previous ? (time - previous.time) / 1000 : 0;
  if (interval > 0 && interval <= 5) current.steps += (previous.rate + rate) * interval / 120;
}

function disconnected() {
  watchDevice?.removeEventListener('gattserverdisconnected', disconnected);
  watchMeasurement?.removeEventListener('characteristicvaluechanged', receiveCadence);
  watchDevice = watchMeasurement = null;
  cadenceSample = null;
  $('connect').textContent = t('connect');
  $('watch-status').textContent = t('disconnected');
}

async function connectWatch() {
  if (watchDevice) {
    watchDevice.gatt.disconnect();
    disconnected();
    return;
  }
  if (!navigator.bluetooth) {
    $('watch-status').textContent = t('bluetoothUnavailable');
    return;
  }
  $('connect').disabled = true;
  $('watch-status').textContent = t('connecting');
  let device;
  try {
    device = await navigator.bluetooth.requestDevice({ filters: [{ services: [0x1814] }] });
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(0x1814);
    const measurement = await service.getCharacteristic(0x2a53);
    await measurement.startNotifications();
    measurement.addEventListener('characteristicvaluechanged', receiveCadence);
    watchDevice = device;
    watchMeasurement = measurement;
    device.addEventListener('gattserverdisconnected', disconnected);
    $('connect').textContent = t('disconnect');
    $('watch-status').textContent = t('connected');
  } catch {
    device?.gatt.disconnect();
    $('watch-status').textContent = t('connectionFailed');
  } finally {
    $('connect').disabled = false;
  }
}

$('start').onclick = startTracking;
$('stop').onclick = finishTracking;
$('kind').onchange = () => showStats(current ?? pendingImport ?? selected);
$('connect').onclick = connectWatch;
$('distance-scrubber').oninput = event => {
  chartIndex = Number(event.target.value);
  drawDistanceChart();
  syncChartMarker();
  if (!map) renderRoute();
  if (map && chartMarker && !map.getBounds().contains(chartMarker.getLatLng())) {
    map.panTo(chartMarker.getLatLng());
  }
};

$('langSeg').onclick = event => {
  const button = event.target.closest('button[data-lang]');
  if (!button || lang === button.dataset.lang) return;
  const previous = labels[lang];
  const statuses = ['tracking-status', 'watch-status'].map(id => [
    id, Object.keys(previous).find(key => previous[key] === $(id).textContent),
  ]);
  lang = button.dataset.lang;
  storePreference('lang', lang);
  applyLanguage();
  for (const [id, key] of statuses) if (key) $(id).textContent = t(key);
  if (nativeTracker) {
    document.querySelector('[data-label="watchHelp"]').textContent = t('sensorHelp');
    window.i42NativeSensors(nativeSensorState);
    window.i42NativeHealth(nativeHealthState);
  }
  updateView();
  renderBackgroundSettings();
};

$('themeSeg').onclick = event => {
  const button = event.target.closest('button[data-theme-set]');
  if (!button) return;
  document.documentElement.dataset.theme = button.dataset.themeSet;
  storePreference('theme', button.dataset.themeSet);
  paintTheme();
  drawDistanceChart();
  if (!map) renderRoute();
};
themePreference.addEventListener?.('change', () => {
  paintTheme();
  drawDistanceChart();
});
const updateNetwork = () => { $('netPill').hidden = navigator.onLine; };
window.addEventListener('online', updateNetwork);
window.addEventListener('offline', updateNetwork);
updateNetwork();
window.addEventListener('hashchange', () => {
  updatePageTitle();
  if (document.body.dataset.view === 'log') renderDaily();
  if (document.body.dataset.view === 'activity') {
    map?.invalidateSize();
    renderRoute();
    drawDistanceChart();
  }
});
window.addEventListener('pageshow', event => {
  if (event.persisted) renderHistory();
});
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === 'exercises' || /^log-\d{4}-\d\d-\d\d$/.test(event.key)) {
    if (selected && event.key === storageKey) selected = savedSessions().find(session => session.id === selected.id) ?? null;
    updateView();
  }
});
window.addEventListener('resize', () => {
  renderRoute();
  drawDistanceChart();
});
window.addEventListener('pagehide', () => {
  if (!nativeTracker) finishTracking();
  watchDevice?.gatt.disconnect();
});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
updateView();

if (nativeTracker) {
  const connect = $('connect');
  document.querySelector('[data-label="watchHelp"]').textContent = t('sensorHelp');
  window.i42NativeSensors = state => {
    nativeSensorState = state;
    const connected = state.status === 'sensorConnected';
    connect.textContent = t(connected ? 'disconnect' : 'searchWatch');
    connect.disabled = ['sensorStarting', 'sensorConnecting', 'sensorScanning'].includes(state.status);
    const status = $('sensor-status');
    status.hidden = false;
    status.textContent = [t(state.status) ?? t('sensorReady'), state.name].filter(Boolean).join(' · ');
    const devices = Array.isArray(state.devices) ? state.devices : [];
    const list = $('sensor-list');
    list.hidden = !devices.length;
    list.replaceChildren(...devices.map(device => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = device.name || t('sensorUnnamed');
      button.onclick = () => nativeTracker.postMessage({ action: 'sensorSelect', id: device.id });
      const item = document.createElement('li');
      item.append(button);
      return item;
    }));
    if (current) showStats(current);
  };
  connect.onclick = () => nativeTracker.postMessage({
    action: nativeSensorState.status === 'sensorConnected' ? 'sensorDisconnect' : 'sensorScan',
  });
  window.i42NativeHealth = state => {
    nativeHealthState = state;
    renderDaily();
    $('health-unavailable').hidden = Boolean(state.available);
    $('health-actions').hidden = !state.available;
    $('health-connect').textContent = t(state.enabled ? 'healthManage' : 'healthConnect');
    $('health-connect').disabled = state.requesting;
    $('health-disconnect').hidden = !state.enabled;
    const today = dayKey(Date.now());
    const totals = state.days?.find(day => day.date === today);
    // Shared with the Home screen (gym-app.html), which shows today's steps.
    try { localStorage.setItem('healthToday', JSON.stringify(state.enabled && totals ? {date: today, steps: totals.steps ?? null, kcal: totals.kcal ?? null} : null)); } catch {}
    const hasSteps = state.enabled && Number.isFinite(totals?.steps);
    const hasCalories = state.enabled && Number.isFinite(totals?.kcal);
    $('activity-health').hidden = !(hasSteps || hasCalories);
    for (const summary of healthSummaries) {
      summary.querySelector('[data-health-steps]').hidden = !hasSteps;
      summary.querySelector('[data-health-calories]').hidden = !hasCalories;
      summary.querySelector('[data-health-steps-value]').textContent = hasSteps ? formatNumber.format(totals.steps) : '';
      summary.querySelector('[data-health-calories-value]').textContent = hasCalories
        ? formatNumber.format(totals.kcal) + ' ' + t('kcalUnit') : '';
    }
    $('health-calories-missing').hidden = !state.enabled || state.reading === true || hasCalories;
    const status = !state.available ? null : state.requesting ? 'healthRequesting'
      : state.enabled && !state.canSaveWorkouts ? 'healthWorkoutDenied'
      : state.lastExport ?? (state.enabled ? 'healthOn' : 'healthOff');
    $('health-status').textContent = status ? t(status) : '';
  };
  $('health-connect').onclick = () => nativeTracker.postMessage({ action: 'healthConnect' });
  $('health-disconnect').onclick = () => nativeTracker.postMessage({ action: 'healthDisconnect' });
  let lastAcknowledged = null;
  const convert = workout => ({
    ...workout,
    steps: workout.steps ?? null,
    source: workout.kind === 'bike' ? 'bikeSteps' : workout.steps == null ? 'noSteps' : 'nativeSteps',
  });
  window.i42NativeActivity = state => {
    current = state.current ? convert(state.current) : null;
    nativeSaving = state.status === 'nativeSaving';
    $('tracking-status').textContent = t(state.status) ?? t('nativeReady');
    if (state.completed && lastAcknowledged !== state.completed.id) {
      if (save(convert(state.completed), 'tracking-status')) {
        lastAcknowledged = state.completed.id;
        if (state.status === 'nativeInterrupted') $('tracking-status').textContent = t(state.status);
        nativeTracker.postMessage({ action: 'ack', id: lastAcknowledged });
      }
    } else {
      updateView();
    }
  };
  $('tracking-status').textContent = t('nativeReady');
  setInterval(() => { if (current) showStats(current); }, 500);
  nativeTracker.postMessage({ action: 'snapshot' });
}
