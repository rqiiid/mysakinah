import type { DuaaCategory, DuaaItem } from '../types';

export const DUAA_CATEGORIES: DuaaCategory[] = [
  'all',
  'morning-evening',
  'quranic',
  'prayer',
  'sleep',
  'daily',
  'mercy',
  'family',
  'travel',
  'hajj',
];

/**
 * Verified authentic supplications.
 * Quranic verses are copied verbatim from the verified Uthmani script (api.alquran.cloud/quran-uthmani).
 * Prophetic supplications are taken verbatim from Sahih al-Bukhari, Sahih Muslim, and Hisn al-Muslim.
 */
export const AUTHENTIC_DUAAS: DuaaItem[] = [
  {
    id: 'ayat-al-kursi',
    title: 'Ayat al-Kursi (Verse of the Throne)',
    titleAr: 'آية الكرسي',
    category: 'morning-evening',
    arabic:
      'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌۭ وَلَا نَوْمٌۭ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍۢ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ',
    transliteration:
      'Allāhu lā ilāha illā huwal-ḥayyul-qayyūm. Lā taʾkhudhuhū sinatun wa lā nawm. Lahū mā fis-samāwāti wa mā fil-arḍ. Man dhal-ladhī yashfaʿu ʿindahū illā bi-idhnih. Yaʿlamu mā bayna aydīhim wa mā khalfahum, wa lā yuḥīṭūna bi-shayʾin min ʿilmihī illā bi-mā shāʾ. Wasiʿa kursiyyuhus-samāwāti wal-arḍ, wa lā yaʾūduhū ḥifẓuhumā, wa huwal-ʿaliyyul-ʿaẓīm.',
    translation:
      'Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
    reference: 'Surah Al-Baqarah 2:255 · Morning, evening, after prayer, and before sleep',
    referenceAr: 'سورة البقرة ٢:٢٥٥ · صباحاً ومساءً ودبر الصلوات وعند النوم',
    recommendedCount: 1,
  },
  {
    id: 'sayyid-al-istighfar',
    title: 'Sayyid al-Istighfar (Master Supplication for Forgiveness)',
    titleAr: 'سيد الاستغفار',
    category: 'morning-evening',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration:
      'Allāhumma Anta Rabbī lā ilāha illā Anta, khalaqtanī wa anā ʿabduka, wa anā ʿalā ʿahdika wa waʿdika mastaṭaʿtu, aʿūdhu bika min sharri mā ṣanaʿtu, abūʾu laka biniʿmatika ʿalayya, wa abūʾu bidhanbī faghfir lī fa-innahū lā yaghfirudh-dhunūba illā Anta.',
    translation:
      'O Allah, You are my Lord; none has the right to be worshipped except You. You created me and I am Your servant, and I abide to Your covenant and promise as best I can. I take refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.',
    reference: 'Sahih al-Bukhari 6306',
    referenceAr: 'صحيح البخاري ٦٣٠٦',
    recommendedCount: 1,
  },
  {
    id: 'bismillah-la-yadurru',
    title: 'Protection Morning and Evening',
    titleAr: 'دعاء الحفظ في الصباح والمساء',
    category: 'morning-evening',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      'Bismillāhil-ladhī lā yaḍurru maʿas-mihī shayʾun fil-arḍi wa lā fis-samāʾi wa huwas-samīʿul-ʿalīm.',
    translation:
      'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    reference: 'Sunan Abi Dawud 5088 · Jamiʿ at-Tirmidhi 3388',
    referenceAr: 'سنن أبي داود ٥٠٨٨ · جامع الترمذي ٣٣٨٨',
    recommendedCount: 3,
  },
  {
    id: 'raditu-billahi',
    title: 'Contentment with Allah, Islam & the Prophet ﷺ',
    titleAr: 'الرضا بالله وبالإسلام وبمحمد ﷺ',
    category: 'morning-evening',
    arabic:
      'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration:
      'Raḍītu billāhi Rabban, wa bil-Islāmi dīnan, wa bi-Muḥammadin ṣallallāhu ʿalayhi wa sallama nabiyyā.',
    translation:
      'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.',
    reference: 'Sunan Abi Dawud 5072',
    referenceAr: 'سنن أبي داود ٥٠٧٢',
    recommendedCount: 3,
  },
  {
    id: 'ya-hayyu-ya-qayyum',
    title: 'Seeking Help in Mercy',
    titleAr: 'الاستغاثة برحمة الله',
    category: 'morning-evening',
    arabic:
      'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    transliteration:
      'Yā Ḥayyu yā Qayyūmu bi-raḥmatika astaghīthu, aṣliḥ lī shaʾnī kullahū wa lā takilnī ilā nafsī ṭarfata ʿayn.',
    translation:
      'O Ever-Living, O Sustainer, in Your mercy I seek relief. Rectify for me all of my affairs and do not leave me to myself even for the blink of an eye.',
    reference: 'Sunan al-Kubra (an-Nasaʾi) 10330',
    referenceAr: 'السنن الكبرى للنسائي ١٠٣٣٠',
    recommendedCount: 1,
  },
  {
    id: 'after-adhan',
    title: 'Dua After Hearing the Adhan',
    titleAr: 'الدعاء بعد سماع الأذان',
    category: 'prayer',
    arabic:
      'اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
    transliteration:
      'Allāhumma Rabba hādhihid-daʿwatit-tāmmah, waṣ-ṣalātil-qāʾimah, āti Muḥammadanil-wasīlata wal-faḍīlah, wabʿath-hu maqāman maḥmūdanil-ladhī waʿadtah.',
    translation:
      'O Allah, Lord of this perfect call and established prayer, grant Muhammad the intercession and favor, and raise him to the praised station that You have promised him.',
    reference: 'Sahih al-Bukhari 614',
    referenceAr: 'صحيح البخاري ٦١٤',
    recommendedCount: 1,
  },
  {
    id: 'after-salah-salam',
    title: 'Immediately After Completing Prayer',
    titleAr: 'الذكر عقب السلام من الصلاة',
    category: 'prayer',
    arabic:
      'أَسْتَغْفِرُ اللَّهَ (ثَلَاثًا) اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    transliteration:
      'Astaghfirullāh (×3). Allāhumma Antas-Salām, wa minkas-salām, tabārakta yā dhal-jalāli wal-ikrām.',
    translation:
      'I seek the forgiveness of Allah (three times). O Allah, You are Peace, and from You comes peace. Blessed are You, O Possessor of Majesty and Honor.',
    reference: 'Sahih Muslim 591',
    referenceAr: 'صحيح مسلم ٥٩١',
    recommendedCount: 1,
  },
  {
    id: 'entering-mosque',
    title: 'When Entering the Mosque',
    titleAr: 'دعاء دخول المسجد',
    category: 'prayer',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    transliteration: 'Allāhummaf-taḥ lī abwāba raḥmatik.',
    translation: 'O Allah, open for me the gates of Your mercy.',
    reference: 'Sahih Muslim 713',
    referenceAr: 'صحيح مسلم ٧١٣',
    recommendedCount: 1,
  },
  {
    id: 'leaving-mosque',
    title: 'When Leaving the Mosque',
    titleAr: 'دعاء الخروج من المسجد',
    category: 'prayer',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    transliteration: 'Allāhumma innī asʾaluka min faḍlik.',
    translation: 'O Allah, indeed I ask You of Your bounty.',
    reference: 'Sahih Muslim 713',
    referenceAr: 'صحيح مسلم ٧١٣',
    recommendedCount: 1,
  },
  {
    id: 'rabbana-atina',
    title: 'Good in This World & the Hereafter',
    titleAr: 'ربنا آتنا في الدنيا حسنة',
    category: 'quranic',
    arabic:
      'رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةًۭ وَفِى ٱلْءَاخِرَةِ حَسَنَةًۭ وَقِنَا عَذَابَ ٱلنَّارِ',
    transliteration:
      'Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār.',
    translation:
      'Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.',
    reference: 'Surah Al-Baqarah 2:201',
    referenceAr: 'سورة البقرة ٢:٢٠١',
    recommendedCount: 1,
  },
  {
    id: 'rabbana-la-tuzigh',
    title: 'For Steadfastness of Heart',
    titleAr: 'دعاء الثبات على الهداية',
    category: 'quranic',
    arabic:
      'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ',
    transliteration:
      'Rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā wa hab lanā min ladunka raḥmah, innaka Antal-Wahhāb.',
    translation:
      'Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.',
    reference: 'Surah Ali ʿImran 3:8',
    referenceAr: 'سورة آل عمران ٣:٨',
    recommendedCount: 1,
  },
  {
    id: 'rabbana-zalamna',
    title: 'Dua of Adam & Hawwa for Forgiveness',
    titleAr: 'ربنا ظلمنا أنفسنا',
    category: 'quranic',
    arabic:
      'رَبَّنَا ظَلَمْنَآ أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ ٱلْخَٰسِرِينَ',
    transliteration:
      'Rabbanā ẓalamnā anfusanā wa in lam taghfir lanā wa tarḥamnā lanakūnanna minal-khāsirīn.',
    translation:
      'Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.',
    reference: 'Surah Al-Aʿraf 7:23',
    referenceAr: 'سورة الأعراف ٧:٢٣',
    recommendedCount: 1,
  },
  {
    id: 'dua-yunus',
    title: 'Dua of Prophet Yunus (in Distress)',
    titleAr: 'دعاء نبي الله يونس عليه السلام',
    category: 'mercy',
    arabic:
      'لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ',
    transliteration:
      'Lā ilāha illā Anta subḥānaka innī kuntu minaẓ-ẓālimīn.',
    translation:
      'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    reference: 'Surah Al-Anbiya 21:87',
    referenceAr: 'سورة الأنبياء ٢١:٨٧',
    recommendedCount: 3,
  },
  {
    id: 'hasbunallah',
    title: 'Sufficient for Us Is Allah',
    titleAr: 'حسبنا الله ونعم الوكيل',
    category: 'mercy',
    arabic: 'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ',
    transliteration: 'Ḥasbunallāhu wa niʿmal-wakīl.',
    translation: 'Sufficient for us is Allah, and [He is] the best Disposer of affairs.',
    reference: 'Surah Ali ʿImran 3:173',
    referenceAr: 'سورة آل عمران ٣:١٧٣',
    recommendedCount: 7,
  },
  {
    id: 'anxiety-sadness',
    title: 'Relief from Anxiety & Sorrow',
    titleAr: 'دعاء الهم والحزن',
    category: 'mercy',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    transliteration:
      'Allāhumma innī aʿūdhu bika minal-hammi wal-ḥazan, wal-ʿajzi wal-kasal, wal-bukhli wal-jubn, wa ḍalaʿid-dayni wa ghalabatir-rijāl.',
    translation:
      'O Allah, I seek refuge in You from worry and grief, from incapacity and laziness, from cowardice and miserliness, from the burden of debt and from being overpowered by people.',
    reference: 'Sahih al-Bukhari 6369',
    referenceAr: 'صحيح البخاري ٦٣٦٩',
    recommendedCount: 1,
  },
  {
    id: 'rabbi-zidni-ilma',
    title: 'For Increase in Knowledge',
    titleAr: 'طلب العلم النافع',
    category: 'quranic',
    arabic: 'رَّبِّ زِدْنِى عِلْمًۭا',
    transliteration: 'Rabbi zidnī ʿilmā.',
    translation: 'My Lord, increase me in knowledge.',
    reference: 'Surah Ta-Ha 20:114',
    referenceAr: 'سورة طه ٢٠:١١٤',
    recommendedCount: 1,
  },
  {
    id: 'waking-up',
    title: 'Upon Waking Up',
    titleAr: 'دعاء الاستيقاظ من النوم',
    category: 'daily',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration:
      'Al-ḥamdu lillāhil-ladhī aḥyānā baʿda mā amātanā wa ilayhin-nushūr.',
    translation:
      'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
    reference: 'Sahih al-Bukhari 6312',
    referenceAr: 'صحيح البخاري ٦٣١٢',
    recommendedCount: 1,
  },
  {
    id: 'before-sleep',
    title: 'Before Going to Sleep',
    titleAr: 'دعاء النوم',
    category: 'daily',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismikallāhumma amūtu wa aḥyā.',
    translation: 'In Your name, O Allah, I die and I live.',
    reference: 'Sahih al-Bukhari 6324',
    referenceAr: 'صحيح البخاري ٦٣٢٤',
    recommendedCount: 1,
  },
  {
    id: 'leaving-home',
    title: 'When Leaving the Home',
    titleAr: 'دعاء الخروج من المنزل',
    category: 'daily',
    arabic:
      'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration:
      'Bismillāh, tawakkaltu ʿalallāh, wa lā ḥawla wa lā quwwata illā billāh.',
    translation:
      'In the name of Allah, I place my trust in Allah, and there is no power nor strength except with Allah.',
    reference: 'Sunan Abi Dawud 5095 · Jamiʿ at-Tirmidhi 3426',
    referenceAr: 'سنن أبي داود ٥٠٩٥ · جامع الترمذي ٣٤٢٦',
    recommendedCount: 1,
  },
  {
    id: 'before-eating',
    title: 'Before & After Eating',
    titleAr: 'دعاء الطعام قبل الأكل وبعده',
    category: 'daily',
    arabic:
      'بِسْمِ اللَّهِ ــ وَالْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    transliteration:
      'Before: Bismillāh. After: Al-ḥamdu lillāhil-ladhī aṭʿamanī hādhā wa razaqanīhi min ghayri ḥawlin minnī wa lā quwwah.',
    translation:
      'Before: In the name of Allah. After: All praise is for Allah who fed me this and provided it for me without any might or power from myself.',
    reference: 'Sahih al-Bukhari 5376 · Sunan Abi Dawud 4023',
    referenceAr: 'صحيح البخاري ٥٣٧٦ · سنن أبي داود ٤٠٢٣',
    recommendedCount: 1,
  },
  {
    id: 'for-parents',
    title: 'Mercy for Parents',
    titleAr: 'الدعاء للوالدين',
    category: 'family',
    arabic: 'رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًۭا',
    transliteration: 'Rabbir-ḥamhumā kamā rabbayānī ṣaghīrā.',
    translation: 'My Lord, have mercy upon them as they brought me up [when I was] small.',
    reference: 'Surah Al-Isra 17:24',
    referenceAr: 'سورة الإسراء ١٧:٢٤',
    recommendedCount: 1,
  },
  {
    id: 'for-spouse-children',
    title: 'For Righteous Spouse & Offspring',
    titleAr: 'الدعاء للزوج والذرية',
    category: 'family',
    arabic:
      'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَٰجِنَا وَذُرِّيَّٰتِنَا قُرَّةَ أَعْيُنٍۢ وَٱجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    transliteration:
      'Rabbanā hab lanā min azwājinā wa dhurriyyātinā qurrata aʿyunin wajʿalnā lil-muttaqīna imāmā.',
    translation:
      'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.',
    reference: 'Surah Al-Furqan 25:74',
    referenceAr: 'سورة الفرقان ٢٥:٧٤',
    recommendedCount: 1,
  },
  {
    id: 'for-prayer-lineage',
    title: 'Dua of Prophet Ibrahim to Establish Prayer',
    titleAr: 'دعاء إبراهيم عليه السلام لإقامة الصلاة',
    category: 'family',
    arabic:
      'رَبِّ ٱجْعَلْنِى مُقِيمَ ٱلصَّلَوٰةِ وَمِن ذُرِّيَّتِى ۚ رَبَّنَا وَتَقَبَّلْ دُعَآءِ',
    transliteration:
      'Rabbijʿalnī muqīmaṣ-ṣalāti wa min dhurriyyatī, Rabbanā wa taqabbal duʿāʾ.',
    translation:
      'My Lord, make me an establisher of prayer, and [many] from my descendants. Our Lord, and accept my supplication.',
    reference: 'Surah Ibrahim 14:40',
    referenceAr: 'سورة إبراهيم ١٤:٤٠',
    recommendedCount: 1,
  },
  {
    id: 'healing-patient',
    title: 'Supplication for Healing',
    titleAr: 'دعاء الشفاء للمريض',
    category: 'mercy',
    arabic:
      'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    transliteration:
      'Allāhumma Rabban-nās, adh-hibil-baʾs, ishfi Antash-Shāfī, lā shifāʾa illā shifāʾuk, shifāʾan lā yughādiru saqamā.',
    translation:
      'O Allah, Lord of mankind, remove the affliction and heal, for You are the Healer. There is no healing except Your healing, a healing that leaves behind no illness.',
    reference: 'Sahih al-Bukhari 5675 · Sahih Muslim 2191',
    referenceAr: 'صحيح البخاري ٥٦٧٥ · صحيح مسلم ٢١٩١',
    recommendedCount: 1,
  },
];

export interface TasbihPreset {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  meaningAr: string;
  target: number;
}

export const TASBIH_PRESETS: TasbihPreset[] = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللَّهِ', transliteration: 'Subḥānallāh', meaning: 'Glory be to Allah', meaningAr: 'تنزيه الله عن كل نقص', target: 33 },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alḥamdulillāh', meaning: 'All praise is due to Allah', meaningAr: 'الثناء الكامل على الله', target: 33 },
  { id: 'allahuakbar', arabic: 'اللَّهُ أَكْبَرُ', transliteration: 'Allāhu Akbar', meaning: 'Allah is the Greatest', meaningAr: 'الله أعظم من كل شيء', target: 34 },
  { id: 'astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', transliteration: 'Astaghfirullāh', meaning: 'I seek forgiveness from Allah', meaningAr: 'طلب المغفرة من الله', target: 100 },
  { id: 'lailahaillallah', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', transliteration: 'Lā ilāha illallāh', meaning: 'There is no deity except Allah', meaningAr: 'كلمة التوحيد', target: 100 },
  { id: 'salawat', arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', transliteration: 'Ṣalawāt ʿalan-Nabī', meaning: 'Peace & blessings upon our Prophet Muhammad ﷺ', meaningAr: 'الصلاة والسلام على النبي ﷺ', target: 100 },
];

let cachedFullLibrary: DuaaItem[] | null = null;
let loadingLibraryPromise: Promise<DuaaItem[]> | null = null;

/**
 * Loads the complete offline library of 320+ verified Quranic & Hisn al-Muslim supplications.
 * Returns the 24 flagship Duaas immediately as fallback if /data/duaas.json cannot be read.
 */
export async function loadAllDuaas(): Promise<DuaaItem[]> {
  if (cachedFullLibrary) return cachedFullLibrary;
  if (loadingLibraryPromise) return loadingLibraryPromise;

  loadingLibraryPromise = (async () => {
    try {
      const res = await fetch('/data/duaas.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const extra = (await res.json()) as DuaaItem[];
      if (Array.isArray(extra) && extra.length > 0) {
        cachedFullLibrary = [...AUTHENTIC_DUAAS, ...extra];
        return cachedFullLibrary;
      }
    } catch {
      // Offline fallback: flagship curated Duaas remain immediately available
    }
    return AUTHENTIC_DUAAS;
  })();

  try {
    return await loadingLibraryPromise;
  } finally {
    loadingLibraryPromise = null;
  }
}

