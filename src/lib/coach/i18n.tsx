"use client";

// Translations for the Coach Portal (Arabic / English).
//
// Uses the shared language switch (`useTranslation` from "@/lib/i18n"), but keeps
// the coach texts in this file so the shared dictionaries are not touched.
// When the team wants one dictionary, move these keys into en.ts / ar.ts and
// replace `useCoachT` with `useTranslation`.
//
// Stored values (levels, "On track", captain name) stay in English: they are
// data, and only their display is translated.

import { useMemo } from "react";
import { useTranslation, type Language } from "@/lib/i18n";

const en = {
  // layout
  "menu.dashboard": "Dashboard",
  "menu.sessions": "My Sessions",
  "menu.swimmers": "Swimmers",
  "menu.payments": "Payments",
  "menu.profile": "My Profile",
  "role.coach": "Coach",
  "loading": "Loading...",
  "currency": "EGP",

  // login
  "login.portal": "Coach Portal",
  "login.welcome": "Welcome Back",
  "login.hint": "Sign in to your coach account",
  "login.name": "Coach name",
  "login.namePh": "Ahmed Mohamed",
  "login.password": "Password",
  "login.passwordPh": "Password from administration",
  "login.signIn": "Sign In",
  "login.errName": "Please enter your first and last name in English.",
  "login.errPassword": "Please enter your password.",

  // dashboard
  "dash.welcome": "Welcome, Coach {name}! 👋",
  "dash.overview": "Here's your academy overview",
  "dash.completeInfo": "Please complete your information in English.",
  "dash.goProfile": "Go to My Profile",
  "dash.earned": "Earned this month",
  "dash.hours": "Attended hours",
  "dash.mySwimmers": "My swimmers",
  "dash.upcoming": "Upcoming sessions",
  "dash.confirm": "Confirm attendance",
  "dash.noMore": "No more sessions this month.",
  "swimmers.one": "{n} swimmer",
  "swimmers.many": "{n} swimmers",

  // sessions
  "sessions.title": "My Sessions",
  "sessions.desc": "Your schedule is set by the Admin. Confirm your attendance for each session.",
  "sessions.attending": "Attending",
  "sessions.notAttending": "Not attending",
  "sessions.thisWeek": "This week",
  "sessions.none": "No sessions.",
  "sessions.upcoming": "Today and upcoming",
  "sessions.past": "Past sessions",

  // swimmers
  "sw.title": "Swimmers",
  "sw.desc": "Swimmers assigned to you or registered in your sessions.",
  "sw.total": "Total swimmers",
  "sw.groups": "My groups",
  "sw.assigned": "Assigned swimmers",
  "sw.beginners": "Beginners",
  "sw.none": "No swimmers have registered in your sessions yet.",
  "sw.loadError": "Could not load swimmers. Please try again.",
  "sw.messageGroup": "Message to Group",
  "sw.levelFeedback": "Level & Feedback",
  "sw.close": "Close",
  "sw.age": "Age {n}",

  // payments
  "pay.title": "Payments",
  "pay.desc": "Attended hours × hourly rate, for this month.",
  "pay.earned": "Earned so far",
  "pay.hours": "Attended hours",
  "pay.rate": "Hourly rate",
  "pay.expected": "Expected this month",
  "pay.history": "Payment history",
  "pay.date": "Date",
  "pay.time": "Time",
  "pay.location": "Location",
  "pay.amount": "Amount",
  "pay.status": "Status",
  "pay.confirmHint": "Confirm your attendance in My Sessions.",
  "pay.attended": "Attended",

  // profile
  "profile.title": "My Profile",
  "profile.desc": "Manage your personal information",
  "profile.completeInfo": "Please complete your information in English.",
  "profile.saved": "Your information has been saved.",
  "profile.coachName": "Coach {name}",
  "profile.edit": "Edit Profile",
  "profile.editTitle": "Edit profile",
  "profile.details": "Account details",
  "profile.fullName": "Full name",
  "profile.email": "Email",
  "profile.phone": "Phone",
  "profile.birthday": "Birthday",
  "profile.password": "Password",
  "profile.save": "Save changes",
  "profile.cancel": "Cancel",
  "profile.errName": "Please enter your full name in English.",
  "profile.errEmail": "Please enter a valid email address.",
  "profile.errPhone": "Please enter a valid phone number (digits only).",
  "profile.errBirthday": "Please enter your birthday.",
  "profile.errSave": "Could not save your information. Please try again.",
  "profile.emailLocked": "The email is your login and can't be changed here.",
  "profile.saving": "Saving...",

  // feedback and group message
  "fb.level": "Level",
  "fb.progressToward": "Progress toward {level}",
  "fb.breathing": "Breathing",
  "fb.kick": "Kick",
  "fb.armStroke": "Arm stroke",
  "fb.overall": "Overall",
  "fb.onTrack": "On track",
  "fb.needsPractice": "Needs practice",
  "fb.message": "Message to the swimmer",
  "fb.messageOptional": "Message to the swimmer (optional)",
  "pay.deductions": "Deductions ({hours} h per absence)",
  "pay.absent": "Absent, no approved excuse",
  "ex.pending": "Excuse pending",
  "ex.approved": "Excuse approved",
  "ex.rejected": "Excuse rejected",
  "ex.penalty": "{hours} hours will be deducted from your pay.",
  "ex.tooLate": "Less than {notice} hours left, so an excuse can no longer be sent. {hours} hours will be deducted from your pay.",
  "ex.label": "Excuse for the Admin (send it {notice}+ hours before the session)",
  "ex.hint": "Without an approved excuse, {hours} hours are deducted from your pay.",
  "ex.send": "Send excuse",
  "commit.title": "Commitment this month",
  "commit.attended": "Sessions attended",
  "commit.missed": "Sessions missed",
  "commit.note": "Commitment = attended / (attended + missed). Based on the attendance you confirm.",
  "fb.errEmpty": "Please write a message.",
  "fb.sent": "Feedback sent.",
  "fb.send": "Send Feedback",
  "gm.label": "Message to the group",
  "gm.sent": "Message sent to {n} swimmer(s).",
  "gm.send": "Send to Group",

  // complaints
  "cp.title": "Complaints",
  "cp.desc": "Write your complaint to the academy administration",
  "cp.subject": "Subject",
  "cp.subjectPh": "Write a short subject...",
  "cp.details": "Your complaint",
  "cp.detailsPh": "Write your complaint here...",
  "cp.error": "Please write a subject and your complaint.",
  "cp.signInRequired": "Please sign in again before sending your complaint.",
  "cp.sendFailed": "Could not send your complaint. Please try again.",
  "cp.sent": "Your complaint was sent to the academy administration.",
  "cp.send": "Send complaint",
  "cp.back": "Back",

  // notifications bell
  "notif.title": "Notifications",
  "notif.empty": "You're all caught up.",
  "notif.confirm": "Confirm your attendance for {date}.",
  "notif.excuseApproved": "The Admin approved your excuse for {date}.",
  "notif.excuseRejected": "The Admin rejected your excuse for {date}. {hours} hours will be deducted from your pay.",
  "notif.excusePending": "Your excuse for {date} is waiting for the Admin.",
  "notif.complaintResponse": "The Admin replied to your complaint",
  "notif.completeProfile": "Please complete your profile information.",

  // levels (display only)
  "level.Beginner": "Beginner",
  "level.Intermediate": "Intermediate",
  "level.Advanced": "Advanced",
} as const;

export type CoachKey = keyof typeof en;

const ar: Record<CoachKey, string> = {
  "menu.dashboard": "لوحة التحكم",
  "menu.sessions": "حصصي",
  "menu.swimmers": "السباحون",
  "menu.payments": "المدفوعات",
  "menu.profile": "ملفي الشخصي",
  "role.coach": "كوتش",
  "loading": "جارٍ التحميل...",
  "currency": "ج.م",

  "login.portal": "بوابة الكوتش",
  "login.welcome": "أهلاً بعودتك",
  "login.hint": "سجّل دخولك إلى حساب الكوتش",
  "login.name": "اسم الكوتش",
  "login.namePh": "Ahmed Mohamed",
  "login.password": "كلمة المرور",
  "login.passwordPh": "كلمة المرور من الإدارة",
  "login.signIn": "تسجيل الدخول",
  "login.errName": "من فضلك اكتب اسمك الأول والأخير بالإنجليزية.",
  "login.errPassword": "من فضلك اكتب كلمة المرور.",

  "dash.welcome": "أهلاً، كوتش {name}! 👋",
  "dash.overview": "نظرة سريعة على الأكاديمية",
  "dash.completeInfo": "من فضلك أكمل بياناتك بالإنجليزية.",
  "dash.goProfile": "اذهب إلى ملفي الشخصي",
  "dash.earned": "المكسب هذا الشهر",
  "dash.hours": "ساعات الحضور",
  "dash.mySwimmers": "سباحيني",
  "dash.upcoming": "الحصص القادمة",
  "dash.confirm": "أكّد حضورك",
  "dash.noMore": "لا توجد حصص أخرى هذا الشهر.",
  "swimmers.one": "سباح واحد",
  "swimmers.many": "{n} سباحين",

  "sessions.title": "حصصي",
  "sessions.desc": "جدولك تحدده الإدارة. أكّد حضورك لكل حصة.",
  "sessions.attending": "سأحضر",
  "sessions.notAttending": "لن أحضر",
  "sessions.thisWeek": "هذا الأسبوع",
  "sessions.none": "لا توجد حصص.",
  "sessions.upcoming": "اليوم والقادم",
  "sessions.past": "الحصص السابقة",

  "sw.title": "السباحون",
  "sw.desc": "السباحون المسجلون معك أو في حصصك.",
  "sw.total": "إجمالي السباحين",
  "sw.groups": "مجموعاتي",
  "sw.assigned": "السباحون المسجلون معك",
  "sw.beginners": "المبتدئون",
  "sw.none": "لم يسجّل أي سباح في حصصك بعد.",
  "sw.loadError": "تعذّر تحميل السباحين. حاول مرة أخرى.",
  "sw.messageGroup": "رسالة للمجموعة",
  "sw.levelFeedback": "المستوى والتقييم",
  "sw.close": "إغلاق",
  "sw.age": "السن {n}",

  "pay.title": "المدفوعات",
  "pay.desc": "ساعات الحضور × سعر الساعة، لهذا الشهر.",
  "pay.earned": "المكسب حتى الآن",
  "pay.hours": "ساعات الحضور",
  "pay.rate": "سعر الساعة",
  "pay.expected": "المتوقع هذا الشهر",
  "pay.history": "سجل المدفوعات",
  "pay.date": "التاريخ",
  "pay.time": "الوقت",
  "pay.location": "المكان",
  "pay.amount": "المبلغ",
  "pay.status": "الحالة",
  "pay.confirmHint": "أكّد حضورك من صفحة حصصي.",
  "pay.attended": "حضرت",

  "profile.title": "ملفي الشخصي",
  "profile.desc": "إدارة بياناتك الشخصية",
  "profile.completeInfo": "من فضلك أكمل بياناتك بالإنجليزية.",
  "profile.saved": "تم حفظ بياناتك.",
  "profile.coachName": "كوتش {name}",
  "profile.edit": "تعديل الملف",
  "profile.editTitle": "تعديل الملف الشخصي",
  "profile.details": "بيانات الحساب",
  "profile.fullName": "الاسم بالكامل",
  "profile.email": "البريد الإلكتروني",
  "profile.phone": "رقم الهاتف",
  "profile.birthday": "تاريخ الميلاد",
  "profile.password": "كلمة المرور",
  "profile.save": "حفظ التغييرات",
  "profile.cancel": "إلغاء",
  "profile.errName": "من فضلك اكتب اسمك بالكامل بالإنجليزية.",
  "profile.errEmail": "من فضلك اكتب بريداً إلكترونياً صحيحاً.",
  "profile.errPhone": "من فضلك اكتب رقم هاتف صحيح (أرقام فقط).",
  "profile.errBirthday": "من فضلك اكتب تاريخ ميلادك.",
  "profile.errSave": "تعذّر حفظ بياناتك. حاول مرة أخرى.",
  "profile.emailLocked": "البريد الإلكتروني هو حساب دخولك ولا يمكن تغييره من هنا.",
  "profile.saving": "جارٍ الحفظ...",

  "fb.level": "المستوى",
  "fb.progressToward": "التقدم نحو {level}",
  "fb.breathing": "التنفس",
  "fb.kick": "الرجلين",
  "fb.armStroke": "حركة الذراعين",
  "fb.overall": "التقييم العام",
  "fb.onTrack": "ماشي كويس",
  "fb.needsPractice": "يحتاج تمرين",
  "fb.message": "رسالة للسباح",
  "fb.messageOptional": "رسالة للسباح (اختيارية)",
  "pay.deductions": "الخصومات ({hours} ساعة لكل غياب)",
  "pay.absent": "غياب بدون عذر مقبول",
  "ex.pending": "العذر قيد المراجعة",
  "ex.approved": "العذر مقبول",
  "ex.rejected": "العذر مرفوض",
  "ex.penalty": "سيتم خصم {hours} ساعة من مرتبك.",
  "ex.tooLate": "تبقى أقل من {notice} ساعة، فلا يمكن إرسال عذر. سيتم خصم {hours} ساعة من مرتبك.",
  "ex.label": "العذر للأدمن (أرسله قبل الحصة بـ {notice} ساعة على الأقل)",
  "ex.hint": "بدون عذر مقبول سيتم خصم {hours} ساعة من مرتبك.",
  "ex.send": "إرسال العذر",
  "commit.title": "الالتزام هذا الشهر",
  "commit.attended": "حصص حضرتها",
  "commit.missed": "حصص غبت عنها",
  "commit.note": "الالتزام = الحضور ÷ (الحضور + الغياب)، بناءً على الحضور الذي تؤكده.",
  "fb.errEmpty": "من فضلك اكتب رسالة.",
  "fb.sent": "تم إرسال التقييم.",
  "fb.send": "إرسال التقييم",
  "gm.label": "رسالة للمجموعة",
  "gm.sent": "تم إرسال الرسالة إلى {n} سباح.",
  "gm.send": "إرسال للمجموعة",

  "cp.title": "الشكاوى",
  "cp.desc": "اكتب شكواك لإدارة الأكاديمية",
  "cp.subject": "الموضوع",
  "cp.subjectPh": "اكتب موضوعاً مختصراً...",
  "cp.details": "شكواك",
  "cp.detailsPh": "اكتب شكواك هنا...",
  "cp.error": "من فضلك اكتب الموضوع ونص الشكوى.",
  "cp.signInRequired": "سجّل الدخول مرة أخرى قبل إرسال الشكوى.",
  "cp.sendFailed": "تعذّر إرسال الشكوى. حاول مرة أخرى.",
  "cp.sent": "تم إرسال شكواك إلى إدارة الأكاديمية.",
  "cp.send": "إرسال الشكوى",
  "cp.back": "رجوع",

  "notif.title": "الإشعارات",
  "notif.empty": "مفيش إشعارات جديدة.",
  "notif.confirm": "أكّد حضورك لحصة {date}.",
  "notif.excuseApproved": "الأدمن وافق على عذرك لحصة {date}.",
  "notif.excuseRejected": "الأدمن رفض عذرك لحصة {date}. سيتم خصم {hours} ساعة من مرتبك.",
  "notif.excusePending": "عذرك لحصة {date} في انتظار رد الأدمن.",
  "notif.complaintResponse": "الأدمن رد على شكواك",
  "notif.completeProfile": "من فضلك أكمل بيانات ملفك الشخصي.",

  "level.Beginner": "مبتدئ",
  "level.Intermediate": "متوسط",
  "level.Advanced": "متقدم",
};

const dictionaries: Record<Language, Record<CoachKey, string>> = { en, ar };

type Params = Record<string, string | number>;

const locale = (language: Language) => (language === "ar" ? "ar-EG-u-nu-latn" : "en-GB");

export function useCoachT() {
  const { language } = useTranslation();

  return useMemo(() => {
    const dictionary = dictionaries[language];

    const showTime = (value: string) =>
      language === "ar" ? value.replace(/\bAM\b/gi, "ص").replace(/\bPM\b/gi, "م") : value;

    const t = (key: CoachKey, params?: Params) => {
      let text = dictionary[key] ?? en[key];
      for (const [name, value] of Object.entries(params ?? {})) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
      return text;
    };

    return {
      language,
      t,
      // "3 swimmers" / "سباح واحد"
      swimmers: (n: number) => t(n === 1 ? "swimmers.one" : "swimmers.many", { n }),
      // "Sat 19 Dec 2026" / "السبت ١٩ ديسمبر ٢٠٢٦"
      date: (d: Date) =>
        new Intl.DateTimeFormat(locale(language), {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(d),
      // 0 = Sunday ... 6 = Saturday
      weekday: (weekday: number) =>
        new Intl.DateTimeFormat(locale(language), { weekday: "short" }).format(
          new Date(2024, 0, 7 + weekday)
        ),
      // "08:00 PM" -> "08:00 م"
      time: showTime,
      // "10:00 AM - 11:00 AM": each time is isolated so Arabic letters never reorder the numbers
      range: (start: string, end: string) => (
        <span>
          <bdi dir="ltr">{showTime(start)}</bdi> - <bdi dir="ltr">{showTime(end)}</bdi>
        </span>
      ),
      level: (name: string) => {
        const key = `level.${name}` as CoachKey;
        return key in en ? t(key) : name;
      },
      money: (amount: number) => `${amount} ${t("currency")}`,
    };
  }, [language]);
}
