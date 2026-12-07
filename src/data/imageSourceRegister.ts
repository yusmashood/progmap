import { ProgrammeProviderSegment, PublicOpportunityCategoryKey } from '../types/programme';

/* ==========================================================================
   PROGMAP CATEGORY IMAGE-SOURCE REGISTER (SINGLE SOURCE OF TRUTH)
   Documents all 16 authentic, licence-verified Nigerian photographs sourced
   from Wikimedia Commons (7 Programme categories + 9 Opportunity categories).
   Every URL, author credit, dimension, licence, and capture date was verified
   directly against Wikimedia Commons API metadata and file wikitext on
   2026-12-05.
   ========================================================================== */

export type ImageCategoryGroup = 'programmes' | 'opportunities';

export type ImageVerificationStatus = 'verified-photograph' | 'neutral-placeholder';

export type ProgrammeImageKey = 'all' | ProgrammeProviderSegment;

export interface CategoryImageSourceRecord {
  categoryGroup: ImageCategoryGroup;
  categoryId: ProgrammeImageKey | PublicOpportunityCategoryKey;
  categoryName: string;
  verificationStatus: ImageVerificationStatus;
  imageTitle: string;
  commonsFileTitle: string;
  description: string;
  locationInNigeria: string;
  nigeriaEvidence: string;
  originalPageUrl: string;
  directSourceUrl: string;
  localAssetPath: string;
  originalDimensions: {
    width: number;
    height: number;
  };
  dateTaken: string;
  photographer: string;
  sourceRepository: string;
  licenceShortName: string;
  licenceUrl: string;
  permittedUsage: string;
  modificationNote: string;
  requiredAttributionText: string;
  dateChecked: string;
  permissionOrReleaseNotes: string;
  nonAffiliationNote?: string;
  objectPositionClassName: string;
  altText: string;
  caption: string;
}

const CC_BY_SA_4_URL = 'https://creativecommons.org/licenses/by-sa/4.0';
const CC_BY_SA_4_USAGE =
  'Free to share and adapt for commercial or non-commercial use under CC BY-SA 4.0 with attribution, licence link, indication of changes, and share-alike under the same licence.';
const STANDARD_RESIZE_NOTE =
  'Resized to 960px wide for web delivery and framed responsively via CSS object-cover.';
const AUDIT_DATE = '2026-12-05';

/* --------------------------------------------------------------------------
   PROGRAMMES CATEGORY IMAGE RECORDS (7)
   -------------------------------------------------------------------------- */

export const PROGRAMME_IMAGE_REGISTER: Record<ProgrammeImageKey, CategoryImageSourceRecord> = {
  all: {
    categoryGroup: 'programmes',
    categoryId: 'all',
    categoryName: 'All Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Library interior at Nile University of Nigeria, Abuja',
    commonsFileTitle: 'File:Nile.University Library building 09.jpg',
    description:
      'Sunlit interior cross-section of the academic library at Nile University of Nigeria showing bookshelves, reading tables, and higher-education study spaces.',
    locationInNigeria: 'Abuja, Federal Capital Territory, Nigeria',
    nigeriaEvidence:
      'Self-published Wikimedia Commons file describing "A cross section of the Library at Nile University of Nigeria" (Abuja, FCT); categorised under Nigerian university collections.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Nile.University_Library_building_09.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/7/78/Nile.University_Library_building_09.jpg',
    localAssetPath: '/images/categories/verified/prog-all.jpg',
    originalDimensions: { width: 2000, height: 1333 },
    dateTaken: '2018-01-28',
    photographer: 'Chris Ikpemi',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Nile.University Library building 09.jpg" by Chris Ikpemi, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). No deletion or copyright flags. No prominent institutional signage or watermark visible inside the frame.',
    nonAffiliationNote: 'Illustrative photograph · No institutional endorsement implied',
    objectPositionClassName: 'object-center',
    altText:
      'Rows of reference bookshelves and study desks inside a sunlit library hall at Nile University of Nigeria in Abuja',
    caption: 'Higher education library environment, Abuja, Nigeria',
  },
  university: {
    categoryGroup: 'programmes',
    categoryId: 'university',
    categoryName: 'University Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Lecturer teaching students at University of Nigeria, Nsukka',
    commonsFileTitle: 'File:Teacher and students on Nsukka campus.jpg',
    description:
      'A Nigerian female university lecturer speaking with a microphone alongside a projection screen while instructing seated students inside a lecture hall on the Nsukka campus.',
    locationInNigeria: 'Nsukka, Enugu State, Nigeria',
    nigeriaEvidence:
      'Self-published file taken at University of Nigeria, Nsukka (Enugu State), uploaded to Wiki Loves Earth 2022 in Nigeria.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Teacher_and_students_on_Nsukka_campus.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/7/7b/Teacher_and_students_on_Nsukka_campus.jpg',
    localAssetPath: '/images/categories/verified/prog-university.jpg',
    originalDimensions: { width: 2464, height: 1632 },
    dateTaken: '2022-05-20',
    photographer: 'Ngozi Stella Udechukwu',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Teacher and students on Nsukka campus.jpg" by Ngozi Stella Udechukwu, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). No institutional crests, roll-up banners, or watermarks visible.',
    objectPositionClassName: 'object-[50%_25%]',
    altText:
      'A university lecturer speaking into a microphone next to a projector while students listen from desks in a lecture hall at Nsukka, Enugu State',
    caption: 'University lecture instruction on the Nsukka campus, Enugu State, Nigeria',
  },
  polytechnic: {
    categoryGroup: 'programmes',
    categoryId: 'polytechnic',
    categoryName: 'Polytechnic Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Building Technology laboratory class at Federal Polytechnic Bida',
    commonsFileTitle: 'File:Bida.Poly Building Tech students in lecture 04.jpg',
    description:
      'Building Technology students attending an applied technical session inside a materials laboratory at Federal Polytechnic Bida, with concrete-testing apparatus and mixers in the foreground.',
    locationInNigeria: 'Bida, Niger State, Nigeria',
    nigeriaEvidence:
      'Authentic Nigerian polytechnic record describing "Students of Building Technology receiving a lecture in one of the laboratories at Federal Polytechnic Bida, Bida, Niger state, Nigeria".',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Bida.Poly_Building_Tech_students_in_lecture_04.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/4e/Bida.Poly_Building_Tech_students_in_lecture_04.jpg',
    localAssetPath: '/images/categories/verified/prog-polytechnic.jpg',
    originalDimensions: { width: 6000, height: 4000 },
    dateTaken: '2021-09-06',
    photographer: 'OtuNwachinemere',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Bida.Poly Building Tech students in lecture 04.jpg" by OtuNwachinemere, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Confirmed polytechnic institution (not a generic university). Zero watermarks or promotional banners.',
    objectPositionClassName: 'object-[50%_40%]',
    altText:
      'Building Technology students receiving instruction at a whiteboard behind concrete-testing apparatus inside a laboratory at Federal Polytechnic Bida, Niger State',
    caption: 'Building Technology laboratory, Federal Polytechnic Bida, Niger State, Nigeria',
  },
  'college-of-education': {
    categoryGroup: 'programmes',
    categoryId: 'college-of-education',
    categoryName: 'Colleges of Education Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Nigerian classroom teacher guiding a pupil',
    commonsFileTitle: 'File:School teacher 2.jpg',
    description:
      'A Nigerian female teacher bending beside a young pupil to guide classwork in a classroom lined with a handwritten subject timetable and educational wall charts.',
    locationInNigeria: 'Nigeria (exact city not stated in file metadata)',
    nigeriaEvidence:
      'Uploaded under {{Wiki Loves Africa 2017 country|NG}} ("Images from Wiki Loves Africa 2017 in Nigeria") and categorised under Nigerian classroom and children collections.',
    originalPageUrl: 'https://commons.wikimedia.org/wiki/File:School_teacher_2.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/3/32/School_teacher_2.jpg',
    localAssetPath: '/images/categories/verified/prog-college-of-education.jpg',
    originalDimensions: { width: 4288, height: 2848 },
    dateTaken: '2017-06-29',
    photographer: 'Shadowguy97',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"School teacher 2.jpg" by Shadowguy97, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Depicts general Nigerian basic-education classroom instruction representative of teaching practice; no named College of Education crest or banner. Contains a minor pupil — documentary editorial use under Wikimedia Commons terms.',
    objectPositionClassName: 'object-[50%_22%]',
    altText:
      'A Nigerian teacher leaning beside a young pupil to review written work in a classroom decorated with handwritten timetable charts',
    caption: 'Classroom instruction in Nigeria — illustrative of teacher preparation and practice',
  },
  'technical-vocational': {
    categoryGroup: 'programmes',
    categoryId: 'technical-vocational',
    categoryName: 'Technical and Vocational Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Carpenter fabricating timber work at Old Pantaker Market, Kaduna',
    commonsFileTitle: 'File:Carpenter working on an item 2.jpg',
    description:
      'A Nigerian carpenter joining timber on a workshop bench using a hammer, pincers, handsaw, and measuring tape during practical woodwork fabrication.',
    locationInNigeria: 'Old Pantaker Market, Kaduna, Kaduna State, Nigeria',
    nigeriaEvidence:
      'Explicit wikitext description "Carpenter working on an item, old pantaker market, Kaduna, Kaduna State, Nigeria" with {{Wiki Loves Africa 2024 country|NG}}.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Carpenter_working_on_an_item_2.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/e/e9/Carpenter_working_on_an_item_2.jpg',
    localAssetPath: '/images/categories/verified/prog-technical-vocational.jpg',
    originalDimensions: { width: 6000, height: 4000 },
    dateTaken: '2024-04-13',
    photographer: 'Kambai Akau',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Carpenter working on an item 2.jpg" by Kambai Akau, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). High-resolution unbranded documentary trade workshop photograph with zero watermarks.',
    objectPositionClassName: 'object-[50%_28%]',
    altText:
      'A Nigerian carpenter shaping and joining timber with a hammer, handsaw, pincers, and tape measure at a workshop in Kaduna',
    caption: 'Practical woodwork and technical trade craft in Kaduna, Kaduna State, Nigeria',
  },
  'professional-certification': {
    categoryGroup: 'programmes',
    categoryId: 'professional-certification',
    categoryName: 'Professional and Certification Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Participants at the Nigeria Internet Governance Forum summit, Kaduna',
    commonsFileTitle: 'File:Participants at NIGF summit Kaduna Nigeria.jpg',
    description:
      'Nigerian professionals holding conference documentation folders and delegate lanyards inside a green-and-white draped forum hall during the NIGF summit in Kaduna.',
    locationInNigeria: 'Kaduna, Kaduna State, Nigeria',
    nigeriaEvidence:
      'File title, {{Wiki Loves Africa 2017 country|NG}}, and Kaduna State category confirm the Nigeria Internet Governance Forum (NIGF) summit in Kaduna, Nigeria.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Participants_at_NIGF_summit_Kaduna_Nigeria.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/0/0e/Participants_at_NIGF_summit_Kaduna_Nigeria.jpg',
    localAssetPath: '/images/categories/verified/prog-professional-certification.jpg',
    originalDimensions: { width: 4864, height: 2736 },
    dateTaken: '2017-07-13',
    photographer: 'Mohammed Mustapha Aliyu',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Participants at NIGF summit Kaduna Nigeria.jpg" by Mohammed Mustapha Aliyu, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Zero watermarks or dominant commercial banners. Future upgrade candidate: a candid certification examination or CPD seminar photo if licensed.',
    nonAffiliationNote: 'Illustrative photograph · No affiliation with NIGF implied',
    objectPositionClassName: 'object-[50%_20%]',
    altText:
      'Nigerian professionals wearing delegate lanyards and holding printed folders inside a conference hall in Kaduna',
    caption: 'Professional forum and continuing development gathering, Kaduna, Nigeria',
  },
  'other-post-secondary': {
    categoryGroup: 'programmes',
    categoryId: 'other-post-secondary',
    categoryName: 'Other Post-secondary Education and Training Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Group work during Girls Power Initiative entrepreneurship training, Calabar',
    commonsFileTitle: 'File:Class group work at Girls Power Initiative training.jpg',
    description:
      'A facilitator guiding small-group training exercises inside an independent entrepreneurship classroom in Calabar, with a wall chart detailing green business benefits for Nigeria’s economy.',
    locationInNigeria: 'Calabar, Cross River State, Nigeria (4.970918°N, 8.358929°E)',
    nigeriaEvidence:
      'EXIF/wikitext GPS {{Location|4.970918|8.358929}} resolves to Calabar, Cross River State, Nigeria; {{Wiki Loves Africa 2017 country|NG}}; wall flipchart explicitly references Nigeria’s economy.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Class_group_work_at_Girls_Power_Initiative_training.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/7/7b/Class_group_work_at_Girls_Power_Initiative_training.jpg',
    localAssetPath: '/images/categories/verified/prog-other-post-secondary.jpg',
    originalDimensions: { width: 3264, height: 2448 },
    dateTaken: '2017-10-17',
    photographer: 'Gabriel Rockwell',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Class group work at Girls Power Initiative training.jpg" by Gabriel Rockwell, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). No logos, banners, or watermarks visible.',
    nonAffiliationNote: 'Illustrative photograph · No affiliation implied',
    objectPositionClassName: 'object-[50%_30%]',
    altText:
      'Participants collaborating in small notebook groups under a facilitator inside a specialised entrepreneurship training room in Calabar, Cross River State',
    caption: 'Specialised independent entrepreneurship training session, Calabar, Nigeria',
  },
};

/* --------------------------------------------------------------------------
   OPPORTUNITIES CATEGORY IMAGE RECORDS (9)
   -------------------------------------------------------------------------- */

export const OPPORTUNITY_IMAGE_REGISTER: Record<
  PublicOpportunityCategoryKey,
  CategoryImageSourceRecord
> = {
  all: {
    categoryGroup: 'opportunities',
    categoryId: 'all',
    categoryName: 'All Opportunities',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Female aircraft engineers inspecting an engine in Ilorin, Kwara State',
    commonsFileTitle: 'File:Female Aircraft Engineers, Kwara State, Nigeria.jpg',
    description:
      'Two female Nigerian aircraft engineers inspecting an open engine cowling inside a maintenance hangar on Nigerian-registered training aircraft 5N-BNH.',
    locationInNigeria: 'Ilorin, Kwara State, Nigeria',
    nigeriaEvidence:
      'Wikitext states "taken at the International Aviation College, Kwara State, Nigeria", plus visible ICAO Nigerian aircraft registration prefix 5N-BNH and Wiki Loves Africa 2017 Nigeria.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Female_Aircraft_Engineers,_Kwara_State,_Nigeria.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/0/0c/Female_Aircraft_Engineers%2C_Kwara_State%2C_Nigeria.jpg',
    localAssetPath: '/images/categories/verified/opp-all.jpg',
    originalDimensions: { width: 4758, height: 2754 },
    dateTaken: '2016-09-01',
    photographer: 'Eyibeauty Oyelowo',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Female Aircraft Engineers, Kwara State, Nigeria.jpg" by Eyibeauty Oyelowo, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Incidental small IAC crest visible on the aircraft tail; non-affiliation notice displayed beneath the image.',
    nonAffiliationNote: 'Illustrative photo · No affiliation with IAC implied',
    objectPositionClassName: 'object-[50%_30%]',
    altText:
      'Two female Nigerian aircraft engineers examining an open aircraft engine inside a maintenance hangar in Kwara State',
    caption: 'Applied aviation engineering workplace practice, Kwara State, Nigeria',
  },
  'siwes-industrial': {
    categoryGroup: 'opportunities',
    categoryId: 'siwes-industrial',
    categoryName: 'SIWES / Industrial Training',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Electrical substation workers documenting inspection notes in Nigeria',
    commonsFileTitle: 'File:Electricity workers.jpg',
    description:
      'Three Nigerian electrical distribution workers wearing yellow hard hats and high-visibility vests at a substation, with a trainee writing in a field logbook alongside a supervisor.',
    locationInNigeria: 'Nigeria (BEDC distribution network area, Southern Nigeria)',
    nigeriaEvidence:
      'Uploaded via {{Wiki Loves Africa 2017 country|NG}} and visually confirmed in Nigeria by Benin Electricity Distribution Plc (BEDC) safety helmets and vests.',
    originalPageUrl: 'https://commons.wikimedia.org/wiki/File:Electricity_workers.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/e/ed/Electricity_workers.jpg',
    localAssetPath: '/images/categories/verified/opp-siwes-industrial.jpg',
    originalDimensions: { width: 6016, height: 4000 },
    dateTaken: '2017-10-20',
    photographer: 'Unique koncept',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Electricity workers.jpg" by Unique koncept, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Incidental branding disclosure: Benin Electricity Distribution Plc (BEDC) patches appear on safety gear. Displayed strictly as documentary illustration with explicit non-affiliation wording.',
    nonAffiliationNote: 'Illustrative photo · No affiliation with BEDC implied',
    objectPositionClassName: 'object-[50%_22%]',
    altText:
      'Three Nigerian electrical substation personnel in yellow hard hats and high-visibility vests reviewing logbook notes beside power distribution equipment',
    caption: 'Supervised power-sector industrial work and logbook documentation, Nigeria',
  },
  internships: {
    categoryGroup: 'opportunities',
    categoryId: 'internships',
    categoryName: 'Internships',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Young software professionals working in a Lagos office',
    commonsFileTitle: 'File:Kamdi Uko - Andela Lagos.jpg',
    description:
      'Young Nigerian technology professionals seated at desks working on laptops with headsets and notebooks inside an open-plan software engineering office in Lagos.',
    locationInNigeria: 'Lagos, Lagos State, Nigeria',
    nigeriaEvidence:
      'File title cites Lagos, Nigeria; tagged with {{Wiki Loves Africa 2017 country|NG}} and Category:People at work in Nigeria.',
    originalPageUrl: 'https://commons.wikimedia.org/wiki/File:Kamdi_Uko_-_Andela_Lagos.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/8/84/Kamdi_Uko_-_Andela_Lagos.jpg',
    localAssetPath: '/images/categories/verified/opp-internships.jpg',
    originalDimensions: { width: 2000, height: 1333 },
    dateTaken: '2017-09-19',
    photographer: 'Kamdiuko',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Kamdi Uko - Andela Lagos.jpg" by Kamdiuko, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Minor incidental branding: small blue lanyard text reading "Andela". Explicit non-affiliation note shown beneath the photo.',
    nonAffiliationNote: 'Illustrative photo · No affiliation with Andela implied',
    objectPositionClassName: 'object-[50%_28%]',
    altText:
      'Young Nigerian technology professionals working on laptops with notebooks and headsets in a bright modern Lagos office',
    caption: 'Workplace technology and professional office setting, Lagos, Nigeria',
  },
  'service-learning': {
    categoryGroup: 'opportunities',
    categoryId: 'service-learning',
    categoryName: 'Service Learning',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Medical outreach volunteers crossing Baturiya Wetland, Jigawa State',
    commonsFileTitle:
      'File:Unik Impact Foundation Medical Outreach at Baturiya Wetland 2022.jpg',
    description:
      'Outreach team members and volunteers wearing life jackets travelling by wooden boat through marsh waterways at Baturiya Wetland to deliver community healthcare services.',
    locationInNigeria: 'Baturiya Wetland, Jigawa State, Nigeria',
    nigeriaEvidence:
      'Wikitext documents the 2022 medical outreach at Baturiya Wetland (Kafin Hausa / Hadejia-Nguru wetlands, Jigawa State, Nigeria).',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Unik_Impact_Foundation_Medical_Outreach_at_Baturiya_Wetland_2022.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/b/b5/Unik_Impact_Foundation_Medical_Outreach_at_Baturiya_Wetland_2022.jpg',
    localAssetPath: '/images/categories/verified/opp-service-learning.jpg',
    originalDimensions: { width: 5184, height: 3456 },
    dateTaken: '2022-10-16',
    photographer: 'Aisha Saleh Adamu',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Unik Impact Foundation Medical Outreach at Baturiya Wetland 2022.jpg" by Aisha Saleh Adamu, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Zero watermarks or intrusive event banners.',
    nonAffiliationNote: 'Illustrative photo · No affiliation implied',
    objectPositionClassName: 'object-[50%_45%]',
    altText:
      'Community medical outreach volunteers wearing life jackets crossing lush marsh waterways in a wooden boat at Baturiya Wetland, Jigawa State',
    caption: 'Community healthcare outreach crossing Baturiya Wetland, Jigawa State, Nigeria',
  },
  'field-placements': {
    categoryGroup: 'opportunities',
    categoryId: 'field-placements',
    categoryName: 'Field Placements',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Civil surveyor operating a total station in Nigeria',
    commonsFileTitle: 'File:Surveyor Performing Engineering Work in Nigeria.jpg',
    description:
      'A Nigerian engineering surveyor sighting through a tripod-mounted yellow total station while holding a two-way radio beside a red laterite road construction excavation.',
    locationInNigeria: 'Nigeria (exact city not stated in file metadata)',
    nigeriaEvidence:
      'Wikitext states "Surveyor performing engineering work in Nigeria", {{Wiki Loves Africa 2017 country|NG}}, and Category:Men at work in Nigeria.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Surveyor_Performing_Engineering_Work_in_Nigeria.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/8/8b/Surveyor_Performing_Engineering_Work_in_Nigeria.jpg',
    localAssetPath: '/images/categories/verified/opp-field-placements.jpg',
    originalDimensions: { width: 2592, height: 1944 },
    dateTaken: '2014-11-07',
    photographer: 'Ebere Jude',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Surveyor Performing Engineering Work in Nigeria.jpg" by Ebere Jude, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Completely unbranded clothing and site equipment; zero watermarks.',
    objectPositionClassName: 'object-[50%_25%]',
    altText:
      'A Nigerian civil surveyor looking through a yellow tripod-mounted total station beside a laterite road site while holding a radio',
    caption: 'Field engineering and land surveying work in Nigeria',
  },
  apprenticeships: {
    categoryGroup: 'opportunities',
    categoryId: 'apprenticeships',
    categoryName: 'Apprenticeships',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Auto mechanical engineer mentoring an apprentice on clutch linings, Abuja',
    commonsFileTitle:
      'File:An Auto (mechanical) Engineer teaching his apprentice how to make clutch linings.jpg',
    description:
      'An experienced automotive mechanical engineer guiding his apprentice at a workshop drill press to fabricate manual-transmission clutch linings in Abuja.',
    locationInNigeria: 'Abuja, Federal Capital Territory, Nigeria',
    nigeriaEvidence:
      'Explicit wikitext statement "Photo from Abuja, Nigeria" with {{Wiki Loves Africa 2024 country|NG-Igbo}}.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:An_Auto_(mechanical)_Engineer_teaching_his_apprentice_how_to_make_clutch_linings.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/a/a1/An_Auto_%28mechanical%29_Engineer_teaching_his_apprentice_how_to_make_clutch_linings.jpg',
    localAssetPath: '/images/categories/verified/opp-apprenticeships.jpg',
    originalDimensions: { width: 4160, height: 3120 },
    dateTaken: '2024-03-25',
    photographer: 'Frankincense Diala',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"An Auto (mechanical) Engineer teaching his apprentice how to make clutch linings.jpg" by Frankincense Diala, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Direct depiction of master–apprentice trade training with zero employer banners or watermarks.',
    objectPositionClassName: 'object-[50%_22%]',
    altText:
      'A master automotive mechanic teaching his apprentice to drill and finish clutch linings at a wooden workshop bench in Abuja',
    caption: 'Master mechanic supervising an automotive trade apprentice, Abuja, Nigeria',
  },
  'graduate-trainee': {
    categoryGroup: 'opportunities',
    categoryId: 'graduate-trainee',
    categoryName: 'Graduate Trainee Programmes',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Corporate workplace training session in Lagos, Nigeria',
    commonsFileTitle: 'File:A training session in a company.jpg',
    description:
      'Nigerian employees and trainees seated with laptops and notebooks during an instructor-led corporate induction and workplace training session in Lagos.',
    locationInNigeria: 'Lagos, Lagos State, Nigeria',
    nigeriaEvidence:
      'Bilingual English/Igbo wikitext ("in a company in Lagos, Nigeria"), {{Wiki Loves Africa 2017 country|NG}}, and Category:People of Lagos, Nigeria.',
    originalPageUrl: 'https://commons.wikimedia.org/wiki/File:A_training_session_in_a_company.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/49/A_training_session_in_a_company.jpg',
    localAssetPath: '/images/categories/verified/opp-graduate-trainee.jpg',
    originalDimensions: { width: 1280, height: 720 },
    dateTaken: '2017-10-23',
    photographer: 'Chibuezepaul',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"A training session in a company.jpg" by Chibuezepaul, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Lower native resolution (1280×720) with minor low-light grain and a faint incidental "Olam" corner mark on the projected slide; non-affiliation wording included. Candidate for future higher-resolution replacement if a fully unbranded Nigerian cohort photo is acquired.',
    nonAffiliationNote: 'Illustrative photo · No employer affiliation implied',
    objectPositionClassName: 'object-[50%_35%]',
    altText:
      'Nigerian staff and trainees seated with laptops listening to a facilitator beside a projection screen inside a Lagos corporate training room',
    caption: 'Structured corporate workplace training session, Lagos, Nigeria',
  },
  'clinical-professional': {
    categoryGroup: 'opportunities',
    categoryId: 'clinical-professional',
    categoryName: 'Clinical and Professional Placements',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Laboratory scientist attending malaria microscopy training in Nigeria',
    commonsFileTitle: 'File:Malaria microscopy training in Nigeria.jpg',
    description:
      'A Nigerian medical laboratory scientist carrying her baby on her back while examining slides through a clinical Zeiss microscope during malaria microscopy training.',
    locationInNigeria: 'Nigeria (eHealth Africa / EHA Clinics training)',
    nigeriaEvidence:
      'Wikitext states "A laboratory scientist in Nigeria ... attending malaria microscopy training conducted by eHealth Africa/EHA Clinics", {{Wiki Loves Africa 2021 country|NG}}, Category:Medical education in Nigeria.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Malaria_microscopy_training_in_Nigeria.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/6/6a/Malaria_microscopy_training_in_Nigeria.jpg',
    localAssetPath: '/images/categories/verified/opp-clinical-professional.jpg',
    originalDimensions: { width: 4389, height: 3226 },
    dateTaken: '2018-11-02',
    photographer: 'Ozavogu Abdulsalam Khalid (uploaded by eHealth Africa EHA Clinics)',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Malaria microscopy training in Nigeria.jpg" by Ozavogu Abdulsalam Khalid / eHealth Africa EHA Clinics, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Verified by Wikimedia VRTS {{PermissionTicket|id=2021082510005984}} confirming contract release by Ozavogu Abdulsalam Khalid on behalf of eHealth Africa EHA Clinics under CC BY-SA 4.0. Wiki Loves Africa 2021 winning photograph. No watermarks.',
    nonAffiliationNote: 'Illustrative photo · No affiliation with eHealth Africa implied',
    objectPositionClassName: 'object-[50%_25%]',
    altText:
      'A Nigerian medical laboratory scientist with her baby wrapped on her back operating a clinical microscope during malaria microscopy training',
    caption: 'Clinical laboratory microscopy training in Nigeria',
  },
  'paid-project-based': {
    categoryGroup: 'opportunities',
    categoryId: 'paid-project-based',
    categoryName: 'Paid Project-Based Learning',
    verificationStatus: 'verified-photograph',
    imageTitle: 'Applied biomedical research team at Lab 106, University of Ibadan',
    commonsFileTitle: 'File:Young and Upcoming Scientist 01.jpg',
    description:
      'Four gloved Nigerian researchers in white laboratory coats collaborating around a bench with specimen tubes and an experiment logbook in the Biochemistry Department, University of Ibadan.',
    locationInNigeria: 'Ibadan, Oyo State, Nigeria',
    nigeriaEvidence:
      'Wikitext cites "Lab 106, Molecular Drug Metabolism and Toxicology, Biochemistry Department, College of Medicine, University of Ibadan, Oyo State Nigeria" and {{Wiki Loves Africa 2017 country|NG}}.',
    originalPageUrl:
      'https://commons.wikimedia.org/wiki/File:Young_and_Upcoming_Scientist_01.jpg',
    directSourceUrl:
      'https://upload.wikimedia.org/wikipedia/commons/d/db/Young_and_Upcoming_Scientist_01.jpg',
    localAssetPath: '/images/categories/verified/opp-paid-project-based.jpg',
    originalDimensions: { width: 2688, height: 1520 },
    dateTaken: '2017-10-04',
    photographer: 'Mistaiyke',
    sourceRepository: 'Wikimedia Commons',
    licenceShortName: 'CC BY-SA 4.0',
    licenceUrl: CC_BY_SA_4_URL,
    permittedUsage: CC_BY_SA_4_USAGE,
    modificationNote: STANDARD_RESIZE_NOTE,
    requiredAttributionText:
      '"Young and Upcoming Scientist 01.jpg" by Mistaiyke, via Wikimedia Commons, licensed under CC BY-SA 4.0 (resized/cropped for display).',
    dateChecked: AUDIT_DATE,
    permissionOrReleaseNotes:
      'Self-published own work ({{self|cc-by-sa-4.0}}). Zero watermarks or commercial logos. Note: depicts an academic biomedical research project team illustrating collaborative applied research; future upgrade candidate when a verified external paid industry project brief photo is licensed.',
    nonAffiliationNote: 'Illustrative photo · Depicts collaborative applied research',
    objectPositionClassName: 'object-center',
    altText:
      'Overhead view of four gloved Nigerian researchers in white lab coats collaborating on samples and recording notes around a laboratory bench in Ibadan',
    caption: 'Collaborative applied research laboratory project, Ibadan, Oyo State, Nigeria',
  },
};

export const ALL_CATEGORY_IMAGE_RECORDS: CategoryImageSourceRecord[] = [
  ...Object.values(PROGRAMME_IMAGE_REGISTER),
  ...Object.values(OPPORTUNITY_IMAGE_REGISTER),
];

export function getProgrammeImageRecord(key: ProgrammeImageKey): CategoryImageSourceRecord {
  return PROGRAMME_IMAGE_REGISTER[key] ?? PROGRAMME_IMAGE_REGISTER.all;
}

export function getOpportunityImageRecord(
  key: PublicOpportunityCategoryKey
): CategoryImageSourceRecord {
  return OPPORTUNITY_IMAGE_REGISTER[key] ?? OPPORTUNITY_IMAGE_REGISTER.all;
}
