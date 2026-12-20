/* =====================================================================
   Insight - Survey & Analytics Platform
   One shared script for all pages (plain JavaScript).

   Sections:
     1. Reference data (sectors, goals, aspects, question types, templates)
     2. Core (language, header, helpers)
     3. Messages (English / Arabic)
     4. Page code (Home survey plan, values from the database)
     5. Interface effects (tabs, timeline, reveal, header)

   The form is checked and saved by Flask; the reliability prediction comes
   from the trained machine learning model (see app.py and ml/).
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. REFERENCE DATA
   Every label is stored in English and Arabic: [en, ar]
   --------------------------------------------------------------------- */

const SECTORS = {
  restaurants: { name: ["Restaurants & Cafes", "المطاعم والمقاهي"], hint: ["Restaurants, cafes, bakeries, cloud kitchens", "مطاعم، كافيهات، مخابز، مطابخ سحابية"],
    types: [["Restaurant", "مطعم"], ["Cafe", "مقهى"], ["Bakery", "مخبز"], ["Sweets shop", "محل حلويات"], ["Cloud kitchen", "مطبخ سحابي"]] },
  retail: { name: ["Retail & Stores", "التجزئة والمتاجر"], hint: ["Clothes, perfumes, electronics, supermarkets", "ملابس، عطور، إلكترونيات، سوبرماركت"],
    types: [["Independent store", "متجر مستقل"], ["Store chain", "سلسلة متاجر"], ["Supermarket", "سوبرماركت"], ["Specialty store", "متجر متخصص"]] },
  ecommerce: { name: ["E-commerce", "التجارة الإلكترونية"], hint: ["Online stores, selling on the internet", "متاجر إلكترونية، بيع عبر الإنترنت"],
    types: [["Online store", "متجر إلكتروني"], ["Multi-vendor marketplace", "سوق متعدد البائعين"], ["Social media store", "متجر عبر وسائل التواصل"]] },
  services: { name: ["Companies & Services", "الشركات والخدمات"], hint: ["Private companies, consulting, professional services", "شركات خاصة، استشارات، خدمات مهنية"],
    types: [["Small company", "شركة صغيرة"], ["Medium company", "شركة متوسطة"], ["Large company", "شركة كبيرة"], ["Service office", "مكتب خدمات"]] },
  health: { name: ["Health", "الصحة"], hint: ["Clinics, medical centers, health services", "عيادات، مراكز طبية، خدمات صحية"],
    types: [["Clinic", "عيادة"], ["Medical complex", "مجمع طبي"], ["Health center", "مركز صحي"]] },
  education: { name: ["Education & Training", "التعليم والتدريب"], hint: ["Schools, universities, institutes, academies", "مدارس، جامعات، معاهد، أكاديميات"],
    types: [["School", "مدرسة"], ["University", "جامعة"], ["Institute", "معهد"], ["Training center", "مركز تدريب"]] },
  hospitality: { name: ["Tourism & Hospitality", "السياحة والضيافة"], hint: ["Hotels, serviced apartments, travel agencies", "فنادق، شقق فندقية، وكالات سفر"],
    types: [["Hotel", "فندق"], ["Serviced apartments", "شقق فندقية"], ["Travel agency", "وكالة سفر"]] },
  realestate: { name: ["Real Estate", "العقارات"], hint: ["Development, brokerage, property management", "تطوير عقاري، وساطة، إدارة أملاك"],
    types: [["Real estate office", "مكتب عقاري"], ["Development company", "شركة تطوير"], ["Property management company", "شركة إدارة أملاك"]] },
  transport: { name: ["Transport & Delivery", "النقل والتوصيل"], hint: ["Shipping, order delivery, transport", "شحن، توصيل طلبات، نقل"],
    types: [["Shipping company", "شركة شحن"], ["Delivery service", "خدمة توصيل"], ["Transport company", "شركة نقل"]] },
  events: { name: ["Events & Entertainment", "الفعاليات والترفيه"], hint: ["Exhibitions, conferences, events, entertainment centers", "معارض، مؤتمرات، فعاليات، مراكز ترفيه"],
    types: [["Exhibitions", "معارض"], ["Conferences", "مؤتمرات"], ["Events organizer", "منظم فعاليات"], ["Entertainment center", "مركز ترفيه"]] },
  government: { name: ["Government Entities", "الجهات الحكومية"], hint: ["Ministries, authorities, municipalities", "وزارات، هيئات، بلديات، جهات عامة"],
    types: [["Ministry", "وزارة"], ["Authority", "هيئة"], ["Municipality", "أمانة أو بلدية"], ["Other government entity", "جهة حكومية أخرى"]] },
  nonprofit: { name: ["Non-profit Sector", "القطاع غير الربحي"], hint: ["Charities, initiatives, non-profit foundations", "جمعيات، مبادرات، مؤسسات غير ربحية"],
    types: [["Charity", "جمعية"], ["Non-profit foundation", "مؤسسة غير ربحية"], ["Initiative", "مبادرة"]] },
  tech: { name: ["Technology & Digital Products", "التقنية والمنتجات الرقمية"], hint: ["Apps, platforms, technology companies", "تطبيقات، منصات، شركات تقنية"],
    types: [["Mobile app", "تطبيق"], ["Digital platform", "منصة رقمية"], ["Technology company", "شركة تقنية"]] },
  other: { name: ["Other", "أخرى"], hint: ["A sector that is not in the list", "قطاع غير موجود في القائمة"], types: [] }
};

/* Aspects: what a question measures -> [en label, ar label, en advice, ar advice] */
const GOALS = {
  satisfaction: { name: ["Measure customer satisfaction", "قياس رضا العملاء"], template: "customer_satisfaction" },
  products: { name: ["Evaluate products and services", "تقييم المنتجات والخدمات"], template: "products" },
  needs: { name: ["Discover customer needs", "اكتشاف احتياجات العملاء"], template: "needs" },
  market: { name: ["Market and competitor research", "دراسة السوق والمنافسين"], template: "market" },
  employees: { name: ["Measure employee satisfaction", "قياس رضا الموظفين"], template: "employees" },
  events: { name: ["Evaluate events and courses", "تقييم الفعاليات والدورات"], template: "events" },
  newproduct: { name: ["Test a new product or service", "اختبار منتج أو خدمة جديدة"], template: "pricing" },
  other: { name: ["Other goal", "هدف آخر"], template: "custom" }
};

const ASPECTS = {
  food_quality: ["Quality of food and drinks", "جودة الطعام والمشروبات", "Review recipes, ingredient freshness and preparation standards with the kitchen team.", "راجع الوصفات وجودة المكونات ومعايير التحضير مع فريق المطبخ."],
  speed: ["Speed of service", "سرعة الخدمة", "Add staff during peak hours and track the average waiting time for each order.", "زِد عدد الموظفين في أوقات الذروة وتابع متوسط وقت انتظار كل طلب."],
  cleanliness: ["Cleanliness", "النظافة", "Set a cleaning schedule and assign a staff member to check the place regularly.", "ضع جدولًا للتنظيف وكلّف موظفًا بمتابعة المكان بشكل دوري."],
  price: ["Value for money", "القيمة مقابل السعر", "Compare prices with nearby competitors and consider bundles, offers or a loyalty program.", "قارن الأسعار مع المنافسين القريبين وفكّر في الباقات أو العروض أو برنامج ولاء."],
  staff: ["Staff friendliness and helpfulness", "تعامل الموظفين", "Run a short customer-service training and recognise staff who receive positive feedback.", "نفّذ تدريبًا قصيرًا على خدمة العملاء وكافئ الموظفين أصحاب التقييمات الإيجابية."],
  product_quality: ["Product quality", "جودة المنتجات", "Review supplier quality and remove products that receive repeated complaints.", "راجع جودة الموردين واستبعد المنتجات التي تتكرر الشكاوى منها."],
  availability: ["Product availability and variety", "توفر المنتجات وتنوعها", "Improve stock planning for best-selling items and review the product range.", "حسّن تخطيط المخزون للمنتجات الأكثر مبيعًا وراجع تنوع المنتجات."],
  website: ["Ease of using the website or app", "سهولة استخدام الموقع أو التطبيق", "Test the main purchase steps with real users and simplify the pages where they struggle.", "اختبر خطوات الشراء الأساسية مع مستخدمين حقيقيين وبسّط الصفحات التي يواجهون فيها صعوبة."],
  payment: ["Payment and checkout experience", "تجربة الدفع وإتمام الطلب", "Reduce checkout steps and offer the payment methods customers use most.", "قلّل خطوات إتمام الطلب ووفّر طرق الدفع الأكثر استخدامًا."],
  delivery: ["Delivery speed and order condition", "سرعة التوصيل وحالة الطلب", "Review delivery partners' performance and give customers clear tracking updates.", "راجع أداء شركاء التوصيل وزوّد العملاء بتحديثات تتبع واضحة."],
  support: ["Customer support", "خدمة العملاء والدعم", "Shorten response times and track how many issues are solved on first contact.", "قلّل وقت الرد وتابع نسبة المشكلات التي تُحل من أول تواصل."],
  service_quality: ["Quality of the service delivered", "جودة الخدمة المقدمة", "Define clear service standards and review a sample of completed jobs every week.", "حدّد معايير واضحة للخدمة وراجع عينة من الأعمال المنجزة كل أسبوع."],
  punctuality: ["Commitment to deadlines and appointments", "الالتزام بالمواعيد", "Track delivery against promised dates and warn clients early about any delay.", "تابع الالتزام بالمواعيد الموعودة وأبلغ العملاء مبكرًا بأي تأخير."],
  communication: ["Clarity of communication", "وضوح التواصل", "Send regular status updates and give each client one clear contact person.", "أرسل تحديثات دورية وخصّص لكل عميل شخصًا واضحًا للتواصل."],
  resolution: ["Speed of solving problems", "سرعة حل المشكلات", "Set target times for solving issues and escalate cases that pass them.", "حدّد أوقاتًا مستهدفة لحل المشكلات وصعّد الحالات التي تتجاوزها."],
  booking: ["Ease of booking", "سهولة الحجز", "Simplify the booking steps and offer online booking with reminders.", "بسّط خطوات الحجز ووفّر الحجز الإلكتروني مع التذكير."],
  waiting: ["Waiting time", "وقت الانتظار", "Review scheduling and staff allocation at peak times to reduce waiting.", "راجع الجدولة وتوزيع الموظفين في أوقات الذروة لتقليل الانتظار."],
  clarity: ["Clarity of explanation and information", "وضوح الشرح والمعلومات", "Prepare simple written guidance and check that people understood the key points.", "جهّز إرشادات مكتوبة بسيطة وتأكد من فهم النقاط الأساسية."],
  content: ["Quality of the content", "جودة المحتوى", "Update the content based on participants' feedback and remove the parts rated as weak.", "حدّث المحتوى بناءً على آراء المشاركين واستبعد الأجزاء الضعيفة التقييم."],
  instructor: ["Instructor or presenter", "أداء المدرب أو المقدم", "Share participants' feedback with instructors and support them with coaching.", "شارك آراء المشاركين مع المدربين وادعمهم بالتوجيه."],
  benefit: ["Practical benefit", "مدى الاستفادة", "Add practical exercises and real examples that participants can apply directly.", "أضف تمارين عملية وأمثلة واقعية يمكن تطبيقها مباشرة."],
  facilities: ["Facilities and environment", "المرافق والبيئة", "Inspect the facilities and fix the issues people mention most.", "افحص المرافق وعالج المشكلات الأكثر ذكرًا."],
  comfort: ["Comfort of the stay", "راحة الإقامة", "Check rooms against a comfort checklist (beds, noise, temperature) and fix recurring issues.", "افحص الغرف بقائمة راحة (الأسرّة، الضوضاء، الحرارة) وعالج المشكلات المتكررة."],
  amenities: ["Amenities and extra services", "المرافق والخدمات الإضافية", "Review which amenities guests use and improve or add the most requested ones.", "راجع المرافق التي يستخدمها النزلاء وطوّر أو أضف الأكثر طلبًا."],
  transparency: ["Transparency", "الشفافية", "Share clear information about prices, terms and progress at every step.", "شارك معلومات واضحة عن الأسعار والشروط وسير العمل في كل خطوة."],
  professionalism: ["Professionalism", "الاحترافية", "Standardise procedures and train staff on professional conduct with clients.", "وحّد الإجراءات ودرّب الموظفين على التعامل المهني مع العملاء."],
  tracking: ["Order or shipment tracking", "تتبع الطلب أو الشحنة", "Provide real-time tracking and send notifications about delays before customers ask.", "وفّر تتبعًا مباشرًا وأرسل إشعارات التأخير قبل أن يسأل العميل."],
  organization: ["Organization", "التنظيم", "Prepare a detailed run-sheet and assign clear responsibilities for each part of the event.", "جهّز جدول تشغيل مفصلًا وحدّد مسؤوليات واضحة لكل جزء من الفعالية."],
  venue: ["Venue and timing", "المكان والتوقيت", "Review the venue capacity, access and timing based on attendees' feedback.", "راجع سعة المكان وسهولة الوصول والتوقيت بناءً على آراء الحضور."],
  registration: ["Ease of registration", "سهولة التسجيل", "Shorten the registration form and send a clear confirmation with all the details.", "اختصر نموذج التسجيل وأرسل تأكيدًا واضحًا بكل التفاصيل."],
  procedure: ["Ease of the procedure", "سهولة الإجراء", "Map the procedure steps and remove those that do not add value.", "ارسم خطوات الإجراء واحذف الخطوات التي لا تضيف قيمة."],
  digital: ["Digital services", "الخدمات الإلكترونية", "Move the most requested services online and test them with real users.", "حوّل الخدمات الأكثر طلبًا إلى خدمات إلكترونية واختبرها مع مستخدمين حقيقيين."],
  impact: ["Impact of the programs", "أثر البرامج", "Measure program outcomes and share success stories with beneficiaries.", "قِس نتائج البرامج وشارك قصص النجاح مع المستفيدين."],
  usability: ["Ease of use", "سهولة الاستخدام", "Run usability tests on key tasks and simplify the confusing screens.", "اختبر سهولة الاستخدام في المهام الأساسية وبسّط الشاشات المربكة."],
  performance: ["Speed and performance", "السرعة والأداء", "Monitor loading times and fix the slowest screens first.", "راقب أوقات التحميل وابدأ بإصلاح الشاشات الأبطأ."],
  features: ["Usefulness of features", "فائدة المزايا", "Prioritise the features users request most in the product roadmap.", "قدّم المزايا الأكثر طلبًا في خطة تطوير المنتج."],
  experience: ["Overall experience", "التجربة العامة", "Read the comments to find the main pain points in the customer journey.", "اقرأ التعليقات لتحديد أبرز نقاط الضعف في رحلة العميل."],
  management: ["Support from management", "دعم الإدارة", "Hold regular one-to-one meetings and act visibly on employee feedback.", "اعقد لقاءات فردية دورية وتفاعل بشكل واضح مع ملاحظات الموظفين."],
  workload: ["Workload balance", "توازن ضغط العمل", "Review task distribution and staffing levels in the busiest teams.", "راجع توزيع المهام وعدد الموظفين في الفرق الأكثر ضغطًا."],
  benefits: ["Pay and benefits", "الرواتب والمزايا", "Benchmark pay and benefits against the market and explain the reward policy clearly.", "قارن الرواتب والمزايا بالسوق ووضّح سياسة المكافآت."],
  internal_comm: ["Internal communication", "التواصل الداخلي", "Share updates regularly and create clear channels for questions.", "شارك التحديثات بانتظام وأنشئ قنوات واضحة للأسئلة."],
  growth: ["Growth and learning opportunities", "فرص التطور والتعلم", "Create a development plan for each employee and offer relevant training.", "ضع خطة تطوير لكل موظف ووفّر التدريب المناسب."],
  training_quality: ["Quality of current training", "جودة التدريب الحالي", "Evaluate each course and replace the ones with low ratings.", "قيّم كل دورة واستبدل الدورات ذات التقييم المنخفض."],
  campaign_appeal: ["Appeal of the campaign", "جاذبية الحملة", "Test new campaign messages and visuals with a small audience before launching.", "اختبر رسائل وتصاميم الحملة مع جمهور صغير قبل إطلاقها."],
  price_fair: ["Fairness of prices", "عدالة الأسعار", "Explain the value behind prices and offer options for different budgets.", "وضّح القيمة مقابل السعر ووفّر خيارات لميزانيات مختلفة."],
  return: ["Intention to return", "نية العودة", "Improve the weakest rated areas first and consider a loyalty program to encourage return visits.", "ابدأ بتحسين أضعف المحاور تقييمًا وفكّر في برنامج ولاء يشجع على العودة."],
  attend_again: ["Intention to attend again", "نية الحضور مرة أخرى", "Fix the weakest rated parts of the program before announcing the next one.", "عالج أضعف أجزاء البرنامج قبل الإعلان عن البرنامج القادم."],
  retention: ["Plan to stay with the organization", "نية البقاء في المنشأة", "Talk with employees about their reasons to leave and address the most common ones.", "تحاور مع الموظفين حول أسباب رغبتهم في المغادرة وعالج الأكثر تكرارًا."],
  reach: ["Campaign reach", "وصول الحملة", "Increase the campaign reach through the channels customers use most.", "وسّع وصول الحملة عبر القنوات الأكثر استخدامًا لدى العملاء."],
  conversion: ["Purchase completion", "إتمام الشراء", "Study the reasons for not buying and remove the most common barrier first.", "ادرس أسباب عدم الشراء وأزل العائق الأكثر تكرارًا أولًا."],
  nps: ["Likelihood to recommend", "احتمالية التوصية", "Ask detractors what went wrong and follow up with them; invite promoters to leave public reviews.", "تواصل مع غير الراضين لمعرفة المشكلة، وادعُ المروّجين لكتابة تقييمات علنية."],
  engagement: ["Employee engagement", "ارتباط الموظفين", "Share how employee feedback is used and involve teams in choosing improvements.", "وضّح كيف تُستخدم ملاحظات الموظفين وأشرك الفرق في اختيار التحسينات."]
};

// Rating aspects used by the customer-satisfaction template for each sector
const SECTOR_ASPECTS = {
  restaurants: ["food_quality", "speed", "cleanliness", "price", "staff"],
  retail: ["product_quality", "availability", "price", "staff", "cleanliness"],
  ecommerce: ["website", "payment", "delivery", "product_quality", "support"],
  services: ["service_quality", "punctuality", "communication", "resolution", "price"],
  health: ["booking", "waiting", "staff", "cleanliness", "clarity"],
  education: ["content", "instructor", "clarity", "benefit", "facilities"],
  hospitality: ["cleanliness", "staff", "comfort", "price", "amenities"],
  realestate: ["communication", "transparency", "resolution", "price", "professionalism"],
  transport: ["punctuality", "delivery", "staff", "tracking", "price"],
  events: ["organization", "content", "venue", "registration", "price"],
  government: ["procedure", "waiting", "staff", "clarity", "digital"],
  nonprofit: ["communication", "transparency", "impact", "staff", "procedure"],
  tech: ["usability", "performance", "features", "support", "price"],
  other: ["service_quality", "speed", "staff", "price", "experience"]
};

/* Question types (abstract data type follows the analytics spec:
   rating / likert / scale10 = ordinal, yes-no / single = categorical,
   multiple = set, number = quantitative, date = time, text = unstructured) */
const QUESTION_TYPES = {
  rating: { name: ["Rating (1-5)", "تقييم (1-5)"], data: "ordinal" },
  likert: { name: ["Agreement scale (Likert)", "مقياس الموافقة (ليكرت)"], data: "ordinal" },
  scale10: { name: ["Scale 0-10 (recommendation)", "مقياس 0-10 (التوصية)"], data: "ordinal" },
  yesno: { name: ["Yes / No", "نعم / لا"], data: "categorical" },
  single: { name: ["Single choice", "اختيار واحد"], data: "categorical" },
  multiple: { name: ["Multiple choice", "اختيار متعدد"], data: "set" },
  number: { name: ["Number", "رقم"], data: "quantitative" },
  date: { name: ["Date", "تاريخ"], data: "time" },
  ranking: { name: ["Ranking (order options)", "ترتيب الخيارات"], data: "ordinal" },
  text: { name: ["Open text", "نص مفتوح"], data: "text" }
};

/* ---------------- Survey templates ---------------- */
let questionCounter = 0;

function newId(prefix) {
  questionCounter++;
  return prefix + Date.now().toString(36) + questionCounter.toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

function makeQuestion(type, text, options, aspect, extra) {
  const q = {
    id: newId("q"), type: type, text: text, options: options || [], aspect: aspect || "",
    required: type !== "text", condition: null, min: null, max: null
  };
  if (extra) Object.keys(extra).forEach(k => { q[k] = extra[k]; });
  return q;
}

function pick(lang, en, ar) { return lang === "ar" ? ar : en; }

function aspectQ(type, aspect, lang, enText, arText) {
  const text = enText ? pick(lang, enText, arText) : ASPECTS[aspect][lang === "ar" ? 1 : 0];
  return makeQuestion(type, text, [], aspect);
}

function choiceQ(type, lang, enText, arText, enOpts, arOpts) {
  return makeQuestion(type, pick(lang, enText, arText), pick(lang, enOpts, arOpts), "");
}

function commentQ(lang) {
  return makeQuestion("text", pick(lang, "Any comments or suggestions?", "ملاحظات أو اقتراحات"), [], "");
}

function npsQ(lang) {
  return aspectQ("scale10", "nps", lang, "How likely are you to recommend us to a friend? (0 = not at all, 10 = extremely likely)",
    "ما مدى احتمال أن توصي بنا لصديق؟ (0 = مستبعد تمامًا، 10 = مرجّح جدًا)");
}

const TEMPLATES = {
  customer_satisfaction: {
    name: ["Customer Satisfaction", "رضا العملاء"],
    build: function (lang, sector, aspects) {
      const list = aspects && aspects.length ? aspects : (SECTOR_ASPECTS[sector] || SECTOR_ASPECTS.other);
      const qs = list.map(a => aspectQ("rating", a, lang));
      qs.push(npsQ(lang));
      const ret = aspectQ("yesno", "return", lang, "Would you visit or buy from us again?", "هل ستعود إلينا مرة أخرى؟");
      qs.push(ret);
      const why = choiceQ("single", lang, "What is the main reason?", "ما السبب الرئيسي؟",
        ["Prices", "Service", "Quality", "Location", "Other"], ["الأسعار", "الخدمة", "الجودة", "الموقع", "أخرى"]);
      why.condition = { qid: ret.id, value: "no" };
      qs.push(why);
      qs.push(commentQ(lang));
      return qs;
    }
  },
  products: {
    name: ["Products & Services Evaluation", "تقييم المنتجات والخدمات"],
    build: function (lang, sector) {
      return [
        aspectQ("rating", sector === "restaurants" ? "food_quality" : "product_quality", lang),
        aspectQ("rating", "price", lang),
        aspectQ("rating", "availability", lang),
        choiceQ("single", lang, "Compared to competitors, our products are:", "مقارنة بالمنافسين، منتجاتنا:",
          ["Better", "About the same", "Worse"], ["أفضل", "متقاربة", "أقل"]),
        commentQ(lang)
      ];
    }
  },
  needs: {
    name: ["Customer Needs", "احتياجات العملاء"],
    build: function (lang) {
      return [
        choiceQ("multiple", lang, "What would you like us to add?", "ما الذي تتمنى أن نضيفه؟",
          ["New products", "Longer opening hours", "Delivery service", "Loyalty program", "Online ordering", "Other"],
          ["منتجات جديدة", "ساعات عمل أطول", "خدمة توصيل", "برنامج ولاء", "الطلب عبر الإنترنت", "أخرى"]),
        choiceQ("ranking", lang, "Rank these improvements from most to least important", "رتّب هذه التحسينات من الأهم إلى الأقل أهمية",
          ["Lower prices", "Faster service", "More choices", "Better location"], ["أسعار أقل", "خدمة أسرع", "خيارات أكثر", "موقع أفضل"]),
        choiceQ("single", lang, "How often do you use our products or services?", "كم مرة تستخدم منتجاتنا أو خدماتنا؟",
          ["Weekly", "Monthly", "A few times a year", "First time"], ["أسبوعيًا", "شهريًا", "عدة مرات في السنة", "أول مرة"]),
        commentQ(lang)
      ];
    }
  },
  market: {
    name: ["Market Research", "دراسة السوق"],
    build: function (lang) {
      return [
        choiceQ("single", lang, "Age group", "الفئة العمرية",
          ["Under 18", "18-24", "25-34", "35-44", "45 and above"], ["أقل من 18", "18-24", "25-34", "35-44", "45 فأكثر"]),
        makeQuestion("number", pick(lang, "How much do you usually spend per visit or order (SAR)?", "كم تنفق عادةً في الزيارة أو الطلب الواحد (ريال)؟"), [], "", { min: 0, max: 100000 }),
        choiceQ("multiple", lang, "What matters most when you choose a provider?", "ما الأهم عند اختيارك لمقدم الخدمة؟",
          ["Price", "Quality", "Location", "Speed", "Reputation"], ["السعر", "الجودة", "الموقع", "السرعة", "السمعة"]),
        commentQ(lang)
      ];
    }
  },
  pricing: {
    name: ["Sales & Pricing", "المبيعات والتسعير"],
    build: function (lang) {
      return [
        aspectQ("rating", "price_fair", lang),
        aspectQ("yesno", "conversion", lang, "Did you complete a purchase today?", "هل أتممت عملية شراء اليوم؟"),
        choiceQ("multiple", lang, "What could stop you from buying?", "ما الذي قد يمنعك من الشراء؟",
          ["High price", "Product not available", "Long waiting", "Better offer elsewhere"],
          ["السعر مرتفع", "المنتج غير متوفر", "الانتظار طويل", "عرض أفضل في مكان آخر"]),
        makeQuestion("number", pick(lang, "What price would you consider fair for this product (SAR)?", "ما السعر الذي تراه مناسبًا لهذا المنتج (ريال)؟"), [], "", { min: 0, max: 100000 }),
        commentQ(lang)
      ];
    }
  },
  marketing: {
    name: ["Marketing & Brand", "التسويق والعلامة التجارية"],
    build: function (lang) {
      return [
        choiceQ("single", lang, "How did you hear about us?", "كيف عرفت عنا؟",
          ["Social media", "A friend", "Passing by", "Online maps", "Advertisement"],
          ["وسائل التواصل الاجتماعي", "صديق", "مررت بالمكان", "الخرائط", "إعلان"]),
        aspectQ("yesno", "reach", lang, "Have you seen our latest campaign?", "هل شاهدت حملتنا الأخيرة؟"),
        aspectQ("rating", "campaign_appeal", lang),
        commentQ(lang)
      ];
    }
  },
  employees: {
    name: ["Employee Satisfaction", "رضا الموظفين"],
    build: function (lang) {
      const qs = ["management", "workload", "benefits", "internal_comm", "growth"].map(a => aspectQ("rating", a, lang));
      qs.push(aspectQ("likert", "engagement", lang, "I feel my opinion is valued at work.", "أشعر أن رأيي مُقدَّر في العمل."));
      qs.push(aspectQ("yesno", "retention", lang, "Do you plan to stay with us over the next year?", "هل تنوي البقاء معنا خلال السنة القادمة؟"));
      qs.push(commentQ(lang));
      return qs;
    }
  },
  training: {
    name: ["Training & Development", "التدريب والتطوير"],
    build: function (lang) {
      return [
        aspectQ("rating", "training_quality", lang),
        choiceQ("multiple", lang, "Which skills do you need to develop?", "ما المهارات التي تحتاج إلى تطويرها؟",
          ["Communication", "Technical skills", "Leadership", "Customer service", "Time management"],
          ["التواصل", "المهارات التقنية", "القيادة", "خدمة العملاء", "إدارة الوقت"]),
        choiceQ("single", lang, "Preferred training format", "طريقة التدريب المفضلة", ["In person", "Online", "Mixed"], ["حضوري", "عن بعد", "مدمج"]),
        makeQuestion("date", pick(lang, "When would you prefer the next course to start?", "متى تفضل أن تبدأ الدورة القادمة؟"), [], ""),
        commentQ(lang)
      ];
    }
  },
  events: {
    name: ["Events & Programs", "الفعاليات والبرامج"],
    build: function (lang) {
      const qs = ["organization", "content", "venue"].map(a => aspectQ("rating", a, lang));
      qs.push(aspectQ("likert", "benefit", lang, "The event was useful for me.", "كانت الفعالية مفيدة بالنسبة لي."));
      qs.push(aspectQ("yesno", "attend_again", lang, "Would you attend our next event?", "هل ستحضر فعاليتنا القادمة؟"));
      qs.push(commentQ(lang));
      return qs;
    }
  },
  custom: {
    name: ["Custom (start from scratch)", "استبيان مخصص (من الصفر)"],
    build: function () { return []; }
  }
};


/* ---------------------------------------------------------------------
   2. CORE
   --------------------------------------------------------------------- */

/* Default platform language (the language button switches to Arabic). */
const DEFAULT_LANG = "en";

const LANG_KEY = "insight-lang";
let memoryLang = null;   // used when the browser blocks localStorage

function $(id) { return document.getElementById(id); }

/* ---------------- Language (platform UI) ---------------- */
function getLang() {
  let lang = memoryLang;
  try { lang = localStorage.getItem(LANG_KEY) || lang; } catch (e) { /* storage blocked */ }
  return lang === "ar" || lang === "en" ? lang : DEFAULT_LANG;
}

function setLang(lang) {
  memoryLang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* the page still works for this visit */ }
  applyLang();
}

// Returns the English or Arabic item of a [en, ar] pair
function L(pair) {
  if (!pair) return "";
  return getLang() === "ar" ? pair[1] : pair[0];
}

// Message in a given language ("en" / "ar") with {placeholders}
function tl(lang, key, vars) {
  const entry = M[key];
  let text;
  if (!entry) {
    console.warn("Missing message: " + key);
    text = key;
  } else {
    text = lang === "ar" ? entry[1] : entry[0];
  }
  if (vars) Object.keys(vars).forEach(k => { text = text.split("{" + k + "}").join(vars[k]); });
  return text;
}

// Message in the platform language
function t(key, vars) {
  return tl(getLang(), key, vars);
}

// Translates the static HTML (elements with data-i18n) and sets the direction
function applyLang() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(el => {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    const ar = AR_STATIC[el.dataset.i18n];
    if (lang === "ar" && ar === undefined) console.warn("Missing Arabic text: " + el.dataset.i18n);
    el.innerHTML = lang === "ar" && ar !== undefined ? ar : el.dataset.en;
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    if (el.dataset.enPh === undefined) el.dataset.enPh = el.placeholder;
    const ar = AR_STATIC[el.dataset.i18nPh];
    el.placeholder = lang === "ar" && ar !== undefined ? ar : el.dataset.enPh;
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(el => {
    if (el.dataset.enAlt === undefined) el.dataset.enAlt = el.alt;
    const ar = AR_STATIC[el.dataset.i18nAlt];
    el.alt = lang === "ar" && ar !== undefined ? ar : el.dataset.enAlt;
  });
  const titleKey = document.body.dataset.title;
  if (titleKey) {
    if (document.body.dataset.enTitle === undefined) document.body.dataset.enTitle = document.title;
    document.title = lang === "ar" && AR_STATIC[titleKey] ? AR_STATIC[titleKey] : document.body.dataset.enTitle;
  }
  renderHeaderActions();
  document.dispatchEvent(new Event("langchange"));
}

/* ---------------- Small helpers ---------------- */
// Escapes user text before it is placed inside innerHTML
function esc(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function pad2(n) { return (n < 10 ? "0" : "") + n; }

// Today's date in local time (YYYY-MM-DD)
function today() {
  const d = new Date();
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}





/* ---------------- Header (language button) ---------------- */
function renderHeaderActions() {
  const box = $("headerActions");
  if (!box) return;
  const lang = getLang();
  box.innerHTML = "";

  const langBtn = document.createElement("button");
  langBtn.type = "button";
  langBtn.className = "lang-btn";
  langBtn.textContent = lang === "ar" ? "English" : "العربية";
  langBtn.lang = lang === "ar" ? "en" : "ar";
  langBtn.setAttribute("aria-label", lang === "ar" ? "Switch the platform language to English" : "تغيير لغة المنصة إلى العربية");
  langBtn.addEventListener("click", () => setLang(lang === "ar" ? "en" : "ar"));
  box.appendChild(langBtn);
}


/* ---------------- Start every page ---------------- */
function startPage() {
  applyLang();
}


/* Rules used by the survey plan */
const MIN_TOTAL = 10;   // fewer expected responses -> "small sample" note
const MIN_BRANCH = 5;   // responses needed for a branch to be compared

/* ---------------------------------------------------------------------
   3. MESSAGES used by JavaScript: key -> [English, Arabic]
   --------------------------------------------------------------------- */
const M = {
  whyLow: ["The model expects too few complete answers for reliable results. Try more expected responses, fewer branches to compare, or a longer survey period.", "يتوقع النموذج إجابات مكتملة قليلة لا تكفي لنتائج موثوقة. جرّب زيادة الردود المتوقعة، أو تقليل الفروع المقارنة، أو إطالة مدة الاستبيان."],
  whyMedium: ["The model expects enough answers for a first picture. Collecting more responses, or sharing the survey for longer, will make the results stronger.", "يتوقع النموذج إجابات كافية لصورة أولية. جمع ردود أكثر أو مشاركة الاستبيان لمدة أطول يجعل النتائج أقوى."],
  whyHigh: ["The model expects enough complete answers for clear results, including a comparison between branches when you have several.", "يتوقع النموذج عددًا كافيًا من الإجابات المكتملة لنتائج واضحة، بما في ذلك المقارنة بين الفروع إذا كانت لديك عدة فروع."],
  levelLow: ["Low", "منخفضة"],
  levelMedium: ["Medium", "متوسطة"],
  levelHigh: ["High", "مرتفعة"],
  errLang: ["Please choose the survey language (Arabic or English).", "يرجى اختيار لغة الاستبيان (العربية أو الإنجليزية)."],
  na: ["N/A","لا ينطبق"],
  selectSector: ["-- Select your sector --","-- اختر قطاعك --"],
  selectGoal: ["-- Select a goal --","-- اختر الهدف --"],
  errEstName: ["Please enter the establishment name (2 to 80 characters).", "يرجى إدخال اسم المنشأة (من 2 إلى 80 حرفًا)."],
  errSector: ["Please select the sector of your establishment.","يرجى اختيار قطاع المنشأة."],
  errBranchCount: ["For several branches, enter a whole number of branches between 2 and 500.","عند وجود عدة فروع، أدخل عدد الفروع رقمًا صحيحًا بين 2 و500."],
  errGoal: ["Please choose the main goal.","يرجى اختيار الهدف الرئيسي."],
  errResponses: ["Enter the expected responses per month as a whole number from 1 to 100000.","أدخل عدد الردود المتوقعة شهريًا رقمًا صحيحًا من 1 إلى 100000."],
  planFor: ["Your Insight plan: {n}","خطة Insight الخاصة بك: {n}"],
  planTemplate: ["Recommended template","القالب المقترح"],
  planCustomNote: ["(your goal is custom, so start from this template or describe your goal to the AI assistant)","(هدفك مخصص، لذلك ابدأ من هذا القالب أو صف هدفك لمساعد الذكاء الاصطناعي)"],
  planSampleQuestions: ["Example questions (in the survey language you chose)","أمثلة على الأسئلة (بلغة الاستبيان التي اخترتها)"],
  planAnalyses: ["Analyses that will be available","التحليلات المتاحة"],
  planAnalysesTypes: ["Results for every question type: rating distribution and average, percentages, Net Promoter Score and frequent words in comments.","نتائج لكل نوع سؤال: توزيع التقييمات ومتوسطها، والنسب، ومؤشر صافي نقاط الترويج، والكلمات الأكثر تكرارًا في التعليقات."],
  branchComparison: ["Branch comparison","مقارنة الفروع"],
  sharing: ["Sharing","المشاركة"],
  planNoComparison: ["not applicable (one branch or no branches). Insight shows changes over time instead.","لا تنطبق (فرع واحد أو بدون فروع). تعرض Insight التغير عبر الزمن بدلًا منها."],
  planComparisonOk: ["available for your {c} branches (about {n} responses per branch per month).","متاحة لفروعك الـ {c} (حوالي {n} ردًا لكل فرع شهريًا)."],
  planComparisonLow: ["you would get about {n} responses per branch for {c} branches; each branch needs at least {m} before it can be compared.","ستحصل على حوالي {n} ردًا لكل فرع من فروعك الـ {c}؛ ويحتاج كل فرع {m} ردود على الأقل حتى تمكن مقارنته."],
  planShareQr: ["print the QR code on tables, receipts or the entrance, and share the link on WhatsApp.","اطبع رمز QR على الطاولات أو الفواتير أو المدخل، وشارك الرابط عبر واتساب."],
  planShareLink: ["share the survey link by WhatsApp, email or your social media accounts.","شارك رابط الاستبيان عبر واتساب أو البريد الإلكتروني أو حسابات التواصل."],
};

/* Arabic text of the static HTML (elements with data-i18n).
   English is the text written in the HTML files. */
const AR_STATIC = {
 "ab_api_link": "صفحة اختبار الخدمة",
 "api_t3": "طلب غير صحيح (المتوقع 400)",
 "api_t2": "طلب صحيح",
 "api_t1": "حالة الخدمة",
 "api_run": "تشغيل الاختبارات الثلاثة",
 "api_url": "رابط الخدمة",
 "api_intro": "هذه الصفحة تستدعي واجهات JSON في هذا الخادم وتعرض كل رد مع رمز الحالة HTTP.",
 "api_h1": "اختبار خدمة التنبؤ",
 "tt_api": "اختبار الخدمة | Insight",
 "ab_m6": "خدمة التنبؤ",
 "ab_m5u": "خطة اختبار",
 "ab_m5v": "الدقة (Accuracy) على 20% من البيانات للاختبار",
 "ab_m5": "التقييم",
 "ab_m4v": "Pipeline من scikit-learn: ترميز One-hot + مصنّف Random Forest (محفوظ بـ joblib)",
 "ab_m4": "النموذج",
 "ab_m3v": "موثوقية النتائج: مرتفعة أو متوسطة أو منخفضة",
 "ab_m3": "الهدف المتنبأ به",
 "ab_m2v": "القطاع، وهدف الاستبيان، ولغة الاستبيان، وعدد الفروع، والردود الشهرية المتوقعة",
 "ab_m2": "المدخلات",
 "ab_m1v": "بيانات توضيحية مُولَّدة من 3,000 خطة استبيان (ml/data/survey_plans_demo.csv)، ومُعلَّمة بوضوح أنها بيانات تجريبية",
 "ab_m1": "البيانات",
 "ab_model_cap": "ملخص النموذج",
 "ab_model_p": "يتوقع Insight هل ستجمع خطة الاستبيان إجابات مكتملة كافية لنتائج موثوقة، لتتمكن المنشأة من تعديل الخطة قبل البدء.",
 "ab_model_h": "نموذج التنبؤ",
 "rc_cap": "الخطط المحفوظة",
 "rc_intro": "كل خطة في هذه الصفحة تأتي من قاعدة بيانات SQLite عبر استعلام Flask-SQLAlchemy، الأحدث أولًا. وتبقى الخطط محفوظة بعد إيقاف الخادم وتشغيله من جديد.",
 "rc_h1": "خطط الاستبيان المحفوظة",
 "rec_empty": "لا توجد خطط محفوظة بعد. أرسل النموذج في الصفحة الرئيسية لإضافة أول سجل.",
 "rec_c8": "الموثوقية المتوقعة",
 "rec_cap_latest": "أحدث الخطط المحفوظة",
 "rec_all": "عرض كل السجلات",
 "ml_saved": "حُفظت في قاعدة البيانات كسجل",
 "ml_conf": "الثقة",
 "ml_label": "موثوقية النتائج المتوقعة",
 "ml_badge": "تنبؤ حقيقي من نموذج تعلم آلة مدرَّب",
 "na": "غير منطبق",
 "tt_records": "السجلات | Insight",
 "nav_records": "السجلات",
 "tm_leen_img": "الصورة الشخصية لـ لين أحمد",
 "tm_jood_img": "الصورة الشخصية لـ جود عبيد",
 "ab_all_files": "المشروع كاملًا",
 "ab_t5": "اختبار المدخلات الصحيحة والخاطئة والواجهة البرمجية واختبار إعادة التشغيل، ومراجعة التطبيق كاملًا معًا",
 "ab_all": "جميع الأعضاء",
 "ab_t2": "البيانات التوضيحية، وتدريب النموذج وتقييمه، وواجهة /predict و/health، والنشر على Render، وملف الأدلة PDF، وملف README",
 "ab_t1": "تطبيق Flask والمسارات، وقوالب Jinja، والنموذج بطريقة POST مع التحقق على الخادم، وقاعدة بيانات SQLite عبر Flask-SQLAlchemy، وصفحة السجلات",
 "ab_tc3": "الملفات",
 "ab_tc2": "المهام الرئيسية",
 "ab_tc1": "العضو",
 "ab_team_cap": "المهام التي أنجزها كل عضو",
 "ab_team": "مساهمة الفريق",
 "tm_jood2": "جود عبيد",
 "tm_leen2": "لين أحمد",
 "tm_id2": "الرقم الجامعي",
 "tm_id": "الرقم الجامعي",
 "ab_members": "أعضاء المجموعة",
 "ab_f4": "<strong>لاحقًا:</strong> قاعدة بيانات سحابية، ورموز QR حقيقية، وتقارير PDF، وإرسال الاستبيانات بالبريد أو الرسائل.",
 "ab_f3": "<strong>الحسابات:</strong> تسجيل دخول بكلمات مرور مشفّرة، لترى كل منشأة خططها ونتائجها فقط.",
 "ab_f2": "<strong>نموذج للرضا:</strong> تدريب نموذج على الردود الحقيقية للتنبؤ بالرضا ومعرفة أكثر الأسئلة تأثيرًا فيه، مع تحليل مشاعر التعليقات العربية.",
 "ab_f1": "<strong>ردود حقيقية:</strong> جمع الإجابات عبر صفحة المشارك وحفظ كل رد في قاعدة البيانات.",
 "ab_future": "التطوير المستقبلي",
 "ab_output_note": "كل خطة صحيحة وتنبؤها يُحفظان في قاعدة بيانات SQLite ويظهران في صفحة السجلات.",
 "hm_img": "جوال يعرض سؤال استبيان من Insight بتقييم خمس نجوم، ويرسل الإجابة إلى بطاقة النتائج المباشرة",
 "tm_uni": "جامعة طيبة",
 "tm_jood": "جود عبيد",
 "tm_leen": "لين أحمد",
 "ft_team": "لين أحمد (4453376) · جود عبيد (4470341) · جامعة طيبة",
 "hm_h1": "Insight: حوّل آراء عملائك إلى قرارات",
 "hm_intro": "Insight منصة استبيانات وتحليلات للمنشآت في المملكة العربية السعودية. أنشئ استبيانك بالعربية أو الإنجليزية، وشاركه برابط أو رمز QR، واجمع الردود، واحصل على نتائج وتوصيات واضحة لمنشأتك ولكل فرع من فروعها.",
 "hm_value_h": "ماذا تقدم Insight",
 "hm_value_p": "تغطي Insight رحلة الاستبيان كاملة: حساب للمنشأة، وإعداد قصير، وثلاث طرق لإنشاء الاستبيان، والمشاركة، وصفحة مشارك مناسبة للجوال، وتحليل يتكيف مع الأسئلة والفروع.",
 "ft1_h": "ثلاث طرق للإنشاء",
 "ft1_p": "صف احتياجك لمساعد الذكاء الاصطناعي، أو ابدأ من قالب جاهز لقطاعك، أو أنشئ الاستبيان يدويًا.",
 "ft2_h": "العربية والإنجليزية",
 "ft2_p": "اختر لغة المنصة ولغة كل استبيان بشكل مستقل. الصفحات العربية تُعرض من اليمين إلى اليسار.",
 "ft3_h": "رابط ورمز QR",
 "ft3_p": "شارك كل استبيان برابط أو رمز QR. يجيب المشاركون من جوالاتهم دون حساب.",
 "ft4_h": "تحليل يتكيف",
 "ft4_p": "تتبع النتائج أنواع الأسئلة وفروعك، وتوضح Insight بصراحة متى تكون البيانات غير كافية.",
 "hm_sectors_h": "أمثلة حسب القطاع",
 "sx1_h": "المطاعم والمقاهي",
 "sx1_p": "قِس جودة الطعام وسرعة الخدمة والأسعار، وقارن بين الفروع. اطبع رمز QR على الطاولات والفواتير.",
 "sx2_h": "التجزئة والتجارة الإلكترونية",
 "sx2_p": "قيّم المنتجات والتوفر وإتمام الطلب والتوصيل، واعرف أسباب عدم الشراء.",
 "sx3_h": "الشركات والموارد البشرية",
 "sx3_p": "نفّذ استبيانات رضا الموظفين، وقِس الارتباط الوظيفي، واعرف الفرق التي تحتاج دعمًا.",
 "sx4_h": "التعليم والفعاليات",
 "sx4_p": "قيّم الدورات والفعاليات: المحتوى والتنظيم والفائدة، وخطط للبرنامج القادم.",
 "hm_plan_h": "خطط لأول استبيان",
 "hm_plan_p": "أجب عن بعض الأسئلة، ويتوقع نموذج Insight مدى موثوقية نتائجك، ويحفظ خطتك، ويعرض لك القالب والأسئلة والتحليلات التي سيجهزها لك.",
 "pl_name": "اسم المنشأة",
 "pl_name_ph": "مثال: مقاهي ركن البن",
 "pl_sector": "القطاع",
 "pl_goal": "الهدف الرئيسي من الاستبيان",
 "pl_responses": "عدد الردود المتوقع شهريًا",
 "pl_responses_ph": "مثال: 120",
 "pl_branches": "عدد الفروع",
 "opt_one_branch": "فرع واحد",
 "opt_several_branches": "عدة فروع",
 "opt_na": "لا ينطبق",
 "pl_count": "كم عدد الفروع؟",
 "pl_count_ph": "مثال: 3",
 "pl_lang": "لغة الاستبيان",
 "pl_submit": "اعرض خطة Insight الخاصة بي",
 "hm_how_h": "كيف تعمل المنصة",
 "hw1": "<strong>أنشئ حسابًا</strong> لنفسك. منشأتك مساحة عمل مستقلة تحتوي على الفروع والاستبيانات والنتائج.",
 "hw2": "<strong>أعدّ المنشأة</strong> في أربع خطوات قصيرة: القطاع، والنوع، والمعلومات، والأهداف (خيار \"أخرى\" متاح دائمًا).",
 "hw3": "<strong>أنشئ الاستبيان</strong> بالذكاء الاصطناعي أو بقالب أو يدويًا، واختر لغته ومدته وفروعه وخصوصيته، ثم راجعه قبل النشر.",
 "hw4": "<strong>شارك</strong> الرابط أو رمز QR. يجيب المشارك سؤالًا تلو الآخر مع شريط تقدم، ويراجع إجاباته قبل الإرسال.",
 "hw5": "<strong>حلّل</strong>: ملخص النتائج، وتحليل بالذكاء الاصطناعي، والمقارنات، وتقرير بالتوصيات. وكل نتيجة توضح سبب عرضها.",
 "hw6": "<strong>لا أرقام مضللة</strong>: تظهر المقارنات والاستنتاجات فقط عند كفاية البيانات، وإلا تعرض Insight \"لا ينطبق\" أو \"بيانات غير كافية\".",
 "tb1_cap": "كيف يُحلَّل كل نوع من الأسئلة",
 "tb1_c1": "نوع السؤال",
 "tb1_c2": "التحليل",
 "tb1_r1a": "تقييم (1-5)",
 "tb1_r1b": "التوزيع والمتوسط ونسبة التقييمات المرتفعة والمنخفضة",
 "tb1_r2a": "مقياس الموافقة (ليكرت)",
 "tb1_r2b": "تقسيم موافق / محايد / غير موافق",
 "tb1_r3a": "مقياس 0-10",
 "tb1_r3b": "صافي نقاط الترويج (المروّجون ناقص المنتقدين)",
 "tb1_r4a": "نعم / لا، واختيار واحد ومتعدد",
 "tb1_r4b": "نسبة المشاركين لكل إجابة",
 "tb1_r5a": "رقم",
 "tb1_r5b": "المتوسط والوسيط والمدى والقيم الشاذة (1.5 × IQR)",
 "tb1_r6a": "التاريخ والترتيب",
 "tb1_r6b": "مدى التواريخ والشهر الأكثر تكرارًا؛ متوسط ترتيب كل خيار",
 "tb1_r7a": "نص مفتوح",
 "tb1_r7b": "الكلمات الأكثر تكرارًا (يحتاج 5 تعليقات على الأقل)",
 "tb2_cap": "قواعد التحليل",
 "tb2_c1": "القاعدة",
 "tb2_c2": "الشرط",
 "tb2_r1b": "متوسط 4.0 فأكثر وأقل من 10% تقييمات منخفضة",
 "tb2_r2b": "متوسط 3.0 فأكثر وأقل من 25% تقييمات منخفضة",
 "tb2_r3b": "غير ذلك",
 "tb2_r4a": "مقارنة الفروع",
 "tb2_r4b": "فرعان أو أكثر، وسؤال تقييم، و5 ردود على الأقل لكل فرع",
 "tb2_r5a": "تنبيه العينة الصغيرة",
 "tb2_r5b": "أقل من 10 ردود",
 "tb2_r6a": "التوصيات",
 "tb2_r6b": "مرتبطة فقط بملاحظة من البيانات، وليست مباشرة من البيانات الخام",
 "hm_rec_h": "المنشآت المسجلة",
 "hm_rec_db": "<strong>محفوظة في قاعدة البيانات:</strong> كل خطة صحيحة تُرسل من النموذج في الأعلى تُحفظ في SQLite عبر Flask-SQLAlchemy مع تنبؤ النموذج. يعرض الجدول آخر خمسة سجلات مقروءة من قاعدة البيانات.",
 "rec_cap": "سجلات المنشآت (تجريبية)",
 "rec_c1": "رقم السجل",
 "rec_c2": "المنشأة",
 "rec_c3": "القطاع",
 "rec_c4": "الفروع",
 "rec_c5": "الهدف الرئيسي",
 "rec_c6": "الردود الشهرية المتوقعة",
 "rec_c7": "تاريخ الإنشاء",
 "rr1s": "المطاعم والمقاهي",
 "rr1g": "قياس رضا العملاء",
 "rr2s": "الصحة",
 "rr2g": "تقييم المنتجات والخدمات",
 "rr3s": "أخرى (صالونات تجميل)",
 "rr3g": "قياس رضا العملاء",
 "rr4s": "التجارة الإلكترونية",
 "rr4g": "اكتشاف احتياجات العملاء",
 "tb2_r1a": "رضا مرتفع",
 "tb2_r2a": "رضا متوسط",
 "tb2_r3a": "رضا منخفض",
 "tt_home": "Insight | منصة الاستبيانات والتحليلات",
 "nav_home": "الرئيسية",
 "nav_about": "عن Insight",
 "ab_h1": "عن Insight",
 "ab_intro": "Insight منصة استبيانات وتحليلات للمنشآت في المملكة العربية السعودية، من المنشآت ذات الفرع الواحد إلى الجهات متعددة الفروع. هنا تجد المشكلة التي تحلها، ولمن صُممت، وماذا تقدم.",
 "ab_problem_p": "تجمع منشآت كثيرة آراء عملائها بأدوات نماذج عامة، ثم تبقى الإجابات في جداول. لا يستطيع أصحاب المنشآت بسهولة معرفة معنى الأرقام، أو الفرع الذي يحتاج اهتمامًا، أو الخطوة التالية. كما تعرض معظم الأدوات التقرير نفسه لكل استبيان، حتى عندما تختلف الأسئلة والقطاع وعدد الفروع.",
 "ab_problem": "بيان المشكلة",
 "ab_u1": "أصحاب ومديرو المطاعم والمقاهي والمتاجر والشركات وغيرها من المنشآت",
 "ab_u2": "الجهات متعددة الفروع التي تحتاج إلى المقارنة بينها",
 "ab_u3": "فرق الموارد البشرية التي تقيس رضا الموظفين",
 "ab_u4": "المشاركون (العملاء والموظفون والحضور) الذين يجيبون دون حساب",
 "ab_users": "المستخدمون المستهدفون",
 "ab_objective_p": "توفير مساحة عمل واحدة وبسيطة لكل منشأة تنشئ فيها استبيانها (بالذكاء الاصطناعي أو بقالب أو يدويًا) بالعربية أو الإنجليزية، وتشاركه، وتجمع الردود، وتحصل على تحليل يناسب أسئلتها وفروعها، مع نتائج وتوصيات مبنية دائمًا على البيانات.",
 "ab_objective": "هدف المشروع",
 "ab_i1": "<strong>نموذج خطة الاستبيان:</strong> اسم المنشأة (نص)، والقطاع والهدف (قائمة)، وعدد الفروع (اختيار + رقم)، والردود المتوقعة (رقم)، ولغة الاستبيان (اختيار). يُرسل النموذج إلى Flask بطريقة POST ويُتحقق منه على الخادم.",
 "ab_inputs": "المدخلات التي تستخدمها Insight",
 "ab_o1": "خطة استبيان (القالب، وأمثلة الأسئلة، والتحليلات) وتنبؤ حقيقي بتعلم الآلة لمدى موثوقية النتائج: مرتفعة أو متوسطة أو منخفضة، مع نسبة الثقة",
 "ab_o5": "رسائل واضحة مثل \"لا ينطبق\" أو \"بيانات غير كافية\" بدل الأرقام المضللة",
 "ab_output": "المخرجات المتوقعة",
 "tt_about": "عن Insight",
};

/* ---------------------------------------------------------------------
   4. PAGE CODE
   Each page sets <body data-page="...">. Only the matching block runs.
   Content built with JavaScript re-renders when the language changes.
   --------------------------------------------------------------------- */

const PAGES = {};

function fillSelect(select, items, placeholder, keepValue) {
  const old = keepValue ? select.value : "";
  select.innerHTML = "";
  if (placeholder) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = placeholder;
    select.appendChild(opt);
  }
  items.forEach(item => {
    const opt = document.createElement("option");
    opt.value = item[0];
    opt.textContent = item[1];
    select.appendChild(opt);
  });
  if (keepValue) select.value = old;
}

function templateForGoal(goal) {
  return goal && GOALS[goal] ? GOALS[goal].template : "customer_satisfaction";
}

function usesQrSector(sector) {
  return ["restaurants", "retail", "hospitality", "health", "events", "government"].includes(sector);
}

/* ===================== HOME (index template) =====================
   "Plan your first survey": 7 inputs of 4 types. Flask validates the form,
   the trained model predicts the result reliability, and the plan is saved. */
PAGES.home = function () {
  // The form is sent to Flask (POST). Flask checks every value on the server,
  // runs the trained model and saves the plan in SQLite, then shows the result.
  // JavaScript only translates the page and builds the plan details below the prediction.
  const box = $("planResult");
  const lastPlan = box && box.dataset.plan ? JSON.parse(box.dataset.plan) : null;

  function fillLists() {
    fillSelect($("planSector"), Object.keys(SECTORS).map(k => [k, L(SECTORS[k].name)]), t("selectSector"), true);
    fillSelect($("planGoal"), Object.keys(GOALS).map(k => [k, L(GOALS[k].name)]), t("selectGoal"), true);
  }
  fillLists();

  document.querySelectorAll('input[name="planBranchMode"]').forEach(r => r.addEventListener("change", () => {
    $("planCountField").classList.toggle("hidden", document.querySelector('input[name="planBranchMode"]:checked').value !== "multiple");
  }));

  // Server-side error message (Flask sends its key, e.g. data-msg="errResponses")
  function showServerError() {
    const error = $("planError");
    if (error.dataset.msg && M[error.dataset.msg]) error.textContent = t(error.dataset.msg);
  }
  showServerError();

  function renderPlan() {
    if (!lastPlan) return;
    const p = lastPlan;
    const templateId = templateForGoal(p.goal);
    const useTemplate = templateId === "custom" ? "customer_satisfaction" : templateId;
    const sample = TEMPLATES[useTemplate].build(p.lang, p.sector).slice(0, 4);
    const perBranch = p.count >= 2 ? Math.floor(p.responses / p.count) : p.responses;

    let branchText;
    if (p.mode !== "multiple") {
      branchText = t("planNoComparison");
    } else if (perBranch >= MIN_BRANCH) {
      branchText = t("planComparisonOk", { c: p.count, n: perBranch });
    } else {
      branchText = t("planComparisonLow", { c: p.count, n: perBranch, m: MIN_BRANCH });
    }

    $("planTitle").textContent = t("planFor", { n: p.name });
    $("planDetails").innerHTML =
      "<h4>" + esc(t("planTemplate")) + "</h4><p>" + esc(L(TEMPLATES[useTemplate].name)) + (templateId === "custom" ? " " + esc(t("planCustomNote")) : "") + "</p>" +
      "<h4>" + esc(t("planSampleQuestions")) + '</h4><ol class="sample-qs" dir="' + (p.lang === "ar" ? "rtl" : "ltr") + '" lang="' + p.lang + '">' +
      sample.map(q => "<li>" + esc(q.text) + ' <span class="q-type">' + esc(L(QUESTION_TYPES[q.type].name)) + "</span></li>").join("") + "</ol>" +
      "<h4>" + esc(t("planAnalyses")) + "</h4><ul>" +
      "<li>" + esc(t("planAnalysesTypes")) + "</li>" +
      "<li><strong>" + esc(t("branchComparison")) + ":</strong> " + esc(branchText) + "</li>" +
      "<li><strong>" + esc(t("sharing")) + ":</strong> " + esc(usesQrSector(p.sector) ? t("planShareQr") : t("planShareLink")) + "</li></ul>";
  }
  renderPlan();

  document.addEventListener("langchange", () => { fillLists(); showServerError(); renderPlan(); });
};

/* ===================== API TEST (api_test template) =====================
   Calls the JSON endpoints with fetch() and shows the status code and response. */
PAGES.apitest = function () {
  function show(cardId, status, body) {
    const card = $(cardId);
    const st = card.querySelector("[data-status]");
    st.textContent = "HTTP " + status;
    st.className = "api-status " + (status >= 200 && status < 300 ? "ok" : "bad");
    card.querySelector("[data-body]").textContent = JSON.stringify(body, null, 2);
  }
  async function call(cardId, method, url, payload) {
    try {
      const options = { method: method, headers: { "Content-Type": "application/json" } };
      if (payload) options.body = JSON.stringify(payload);
      const response = await fetch(url, options);
      show(cardId, response.status, await response.json());
    } catch (e) {
      show(cardId, 0, { error: String(e) });
    }
  }
  async function runAll() {
    await call("testHealth", "GET", "/health");
    await call("testValid", "POST", "/predict", { sector: "restaurants", goal: "satisfaction", branches: 3, expected_responses: 450, survey_language: "ar" });
    await call("testInvalid", "POST", "/predict", { sector: "restaurants", goal: "satisfaction", branches: 3, expected_responses: -5, survey_language: "ar" });
  }
  $("runTests").addEventListener("click", runAll);
  runAll();
};

/* Values that Flask reads from the database are stored as keys
   (e.g. data-sector="restaurants"); show them in the current language. */
function translateDataCells() {
  document.querySelectorAll("[data-sector]").forEach(el => {
    if (SECTORS[el.dataset.sector]) el.textContent = L(SECTORS[el.dataset.sector].name);
  });
  document.querySelectorAll("[data-goal]").forEach(el => {
    if (GOALS[el.dataset.goal]) el.textContent = L(GOALS[el.dataset.goal].name);
  });
  document.querySelectorAll("[data-level]").forEach(el => {
    if (M["level" + el.dataset.level]) el.textContent = t("level" + el.dataset.level);
  });
  document.querySelectorAll("[data-why]").forEach(el => {
    if (M["why" + el.dataset.why]) el.textContent = t("why" + el.dataset.why);
  });
}

/* ===================== RUN THE CURRENT PAGE ===================== */
(function () {
  startPage();
  const page = document.body.dataset.page;
  if (PAGES[page]) PAGES[page]();
  translateDataCells();
  document.addEventListener("langchange", translateDataCells);
})();


/* ===================== INTERFACE EFFECTS (both pages) =====================
   Visual behaviour only: header state, mouse light in the hero,
   scroll reveal, sector tabs and the How It Works timeline. */
(function () {
  const root = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // Header gets a shadow after the page is scrolled
  const header = document.querySelector(".site-header");
  function onScrollHeader() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 20);
  }

  // Soft light in the hero follows the mouse
  const hero = document.querySelector(".hero");
  const spot = $("spotlight");
  if (hero && spot && !calm) {
    hero.addEventListener("mousemove", function (e) {
      const box = hero.getBoundingClientRect();
      const x = document.dir === "rtl" ? box.right - e.clientX : e.clientX - box.left;
      spot.style.setProperty("--mx", x + "px");
      spot.style.setProperty("--my", (e.clientY - box.top) + "px");
    });
  }

  // Reveal sections when they enter the screen
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !calm) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Sector tabs: click or use the arrow keys
  const tabs = Array.from(document.querySelectorAll(".sector-tab"));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      const panel = $(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      let next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); selectTab(next); next.focus(); }
    });
  });

  // How It Works: the line fills and the steps light up while scrolling
  const how = $("howList");
  function onScrollHow() {
    if (!how) return;
    const box = how.getBoundingClientRect();
    const mark = window.innerHeight * 0.6;
    let progress = (mark - box.top) / box.height;
    if (progress < 0) progress = 0;
    else if (progress > 1) progress = 1;
    how.style.setProperty("--progress", progress.toFixed(3));
    how.querySelectorAll("li").forEach(function (li) {
      li.classList.toggle("lit", li.getBoundingClientRect().top < mark);
    });
  }

  function onScroll() { onScrollHeader(); onScrollHow(); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScrollHow);
  onScroll();
})();
