import { Operator, Tour, TourCategory, Vehicle, Review, FaqItem } from './types';
export { TRANSFER_ROUTES } from './transfer-routes';

export const OPERATOR: Operator = {
  name: 'Ibrahim',
  businessName: 'Ibrahim Tours Zanzibar',
  tagline: 'Your Trusted Guide to Paradise Island',
  experience: '10+ years',
  languages: ['English', 'Swahili', 'Italian'],
  phone: process.env.NEXT_PUBLIC_OPERATOR_PHONE?.trim() ?? '',
  whatsapp: (process.env.NEXT_PUBLIC_OPERATOR_WHATSAPP ?? '').replace(/[^0-9]/g, ''),
  email: 'info@ibrahimtours.co.tz',
  location: 'Stone Town, Zanzibar, Tanzania',
  trustPoints: [
    'Local licensed guide & native islander',
    '10+ years of 5-star experience',
    'Fluent in English, Swahili & Italian',
    'Direct contact with your guide',
    'Transparent pricing with zero hidden fees',
  ],
};

export const INQUIRY_CHANNEL = OPERATOR.whatsapp ? 'WhatsApp' : 'email';

export const TOUR_CATEGORIES: TourCategory[] = [
  'Sea & Water',
  'City & Cultural',
  'Nature & Wildlife',
  'Island Experiences',
  'Beach & Island',
  'Full Day Combos',
];

export const ALL_TOURS: Tour[] = [
  {
    id: 'tour-1',
    title: 'Stone Town Tour (City Walk)',
    slug: 'stone-town-tour',
    image: {
      src: '/stone-town.jpg',
      alt: 'Stone Town waterfront viewed from the sea',
    },
    duration: 'Half Day',
    category: 'City & Cultural',
    tagline: 'Explore the UNESCO World Heritage streets, Sultan palaces & spice markets',
    description:
      'Immerse yourself in centuries of Swahili, Arabic, Persian, and European history. Walk through the narrow winding alleys of Stone Town, see the House of Wonders, the Old Fort, the former Slave Market site, and bustling local bazaars with your private licensed guide.',
    pricing: {
      single: 120,
      couple: 160,
      group5to10: 40,
    },
    inclusions: [
      'Museum entrance tickets',
      'Hotel transfer (Stone Town area)',
      'Professional licensed local guide',
      '1 soft drink & mineral water per person',
    ],
    highlights: [
      'Historic UNESCO World Heritage alleys',
      'Former Slave Market & Anglican Cathedral',
      'Freddie Mercury birthplace & House of Wonders',
      'Authentic Darajani spice and fruit market',
    ],
  },
  {
    id: 'tour-2',
    title: 'Prison Island (Giant Tortoises)',
    slug: 'prison-island',
    duration: 'Half Day',
    category: 'City & Cultural',
    tagline: 'Visit Changuu Island and feed the majestic 100+ year old Aldabra Giant Tortoises',
    description:
      'Take a scenic 30-minute wooden boat ride across azure waters to Prison Island. Discover the historical quarantine station built in 1893 and spend quality time feeding and interacting with giant Aldabra tortoises, some older than 150 years.',
    pricing: {
      single: 155,
      couple: 190,
      group5to10: 97,
    },
    inclusions: [
      'Marine conservation fees',
      'Island entrance ticket',
      'Private traditional wooden boat ride',
      'Roundtrip hotel transfers',
      'Professional private guide',
      'Soft drink & mineral water',
    ],
    highlights: [
      'Aldabra giant tortoises interaction & feeding',
      'Historical 1893 prison & quarantine ruins',
      'Crystal-clear turquoise coastal waters',
      'Panoramic ocean views back to Stone Town',
    ],
  },
  {
    id: 'tour-3',
    title: 'Nakupenda White Sandbank',
    slug: 'nakupenda-sandbank',
    duration: 'Half Day',
    category: 'Sea & Water',
    tagline: 'Sunbathe and snorkel on a disappearing pure white sandbank in the Indian Ocean',
    description:
      'Sail out to the famous Nakupenda ("I Love You") sandbank. Bask in the sun, swim in crystalline warm waters, snorkel over vibrant coral gardens, and savor fresh tropical fruits and light snacks served right on the beach.',
    pricing: {
      single: 175,
      couple: 210,
      group5to10: 97,
    },
    inclusions: [
      'Marine conservation fees',
      'Private boat charter',
      'Hotel pickup and drop-off',
      'Fresh tropical fruits, snacks & soft drinks',
      'Professional guide & snorkeling gear',
    ],
    highlights: [
      'Pristine white sandbank emerging at low tide',
      'World-class snorkeling among colorful reef fish',
      'Fresh mangoes, pineapples, watermelon & coconuts',
      'Private sun tent shade setup',
    ],
  },
  {
    id: 'tour-4',
    title: 'Town Full Day Combo (Stone Town + Prison + Sandbank)',
    slug: 'town-full-day-combo',
    image: {
      src: '/stone-town.jpg',
      alt: 'Stone Town waterfront viewed from the sea',
    },
    duration: 'Full Day',
    category: 'Full Day Combos',
    tagline: 'The ultimate 3-in-1 Zanzibar highlight: Heritage, tortoises & tropical sandbank',
    description:
      'The comprehensive Zanzibar day trip! Start with a guided historic walk through Stone Town, cruise to Prison Island to feed the giant tortoises, and end the afternoon unwinding on the breathtaking Nakupenda Sandbank with an abundant seafood lunch.',
    pricing: {
      single: 190,
      couple: 230,
      group5to10: 100,
      group20: 60,
    },
    inclusions: [
      'Stone Town museum & historical site fees',
      'Prison Island entry ticket',
      'Marine conservation fees',
      'Private dhow boat charter',
      'Roundtrip hotel transfers',
      'Fresh seafood lunch & tropical fruit platter',
      'Professional English/Italian/Swahili guide',
      'Soft drinks & bottled water throughout',
    ],
    highlights: [
      'All 3 top attractions in one seamless day',
      'Grilled seafood feast (lobster, calamari, fish)',
      'Rich culture + exotic wildlife + ocean relaxation',
      'All transfer logistics taken care of by Ibrahim',
    ],
  },
  {
    id: 'tour-5',
    title: 'Mnemba Island (Swim with Dolphins)',
    slug: 'mnemba-island',
    duration: 'Full Day',
    category: 'Sea & Water',
    tagline: 'Snorkel the premier coral reef atoll & spot playful wild dolphins',
    description:
      'Cruise to the marine conservation sanctuary of Mnemba Atoll. Experience prime snorkeling with tropical fish species, stingrays, and sea turtles, with a high chance of spotting and swimming alongside wild dolphins in their natural habitat.',
    pricing: {
      single: 158,
      couple: 182,
      group5to10: 83,
    },
    inclusions: [
      'Marine conservation & park fees',
      'Private speedboat transfer to Mnemba Reef',
      'Hotel pickup & drop-off',
      'Fresh tropical fruits & chilled soft drinks',
      'Professional guide & snorkeling gear',
    ],
    highlights: [
      'Premier coral reef snorkeling spot in East Africa',
      'Wild dolphin spotting in Muyuni / Matemwe Bay',
      'Crystal clear 20+ meter visibility waters',
      'Fresh coconut water & sweet seasonal fruits',
    ],
  },
  {
    id: 'tour-6',
    title: 'Spice Tour',
    slug: 'spice-tour',
    duration: 'Half Day',
    category: 'City & Cultural',
    tagline: 'Smell, touch and taste cloves, vanilla, nutmeg & cinnamon in their organic habitat',
    description:
      'Discover why Zanzibar is known as the "Spice Island." Walk through lush tropical spice plantations, witness how local farmers harvest spices, taste exotic fruits, and receive a handmade palm leaf hat and necklace.',
    pricing: {
      single: 105,
      couple: 120,
      group5to10: 50,
    },
    inclusions: [
      'Organic spice farm entrance fee',
      'Roundtrip hotel transfer',
      'Expert local spice botanist guide',
      'Fresh exotic fruit tasting & 1 soft drink',
    ],
    highlights: [
      'Smell and taste raw cloves, cardamom, black pepper & vanilla',
      'Coconut tree climbing performance ("Butterfly Man")',
      'Traditional palm leaf crafts & crown gifts',
      'Opportunity to purchase fresh farm spices directly',
    ],
  },
  {
    id: 'tour-7',
    title: 'Dhow Sunset Cruise',
    slug: 'dhow-sunset-cruise',
    duration: 'Half Day',
    category: 'Sea & Water',
    tagline: 'Sail into the glowing Zanzibar sunset on an authentic handcrafted wooden dhow',
    description:
      'Step aboard a traditional Swahili dhow as the late afternoon breeze picks up. Glide along the coast of Stone Town or Kendwa, listening to gentle acoustic Swahili rhythms while sipping drinks and watching the sky turn brilliant gold and crimson.',
    pricing: {
      single: 120,
      couple: 150,
      group5to10: 62,
    },
    inclusions: [
      'Traditional wooden dhow cruise',
      'Soft drinks, chilled juices & tropical fruit platter',
      'Roundtrip hotel transfer',
      'Experienced captain & local guide',
    ],
    highlights: [
      'Breathtaking Indian Ocean sunset panorama',
      'Authentic handcrafted wooden sailing vessel',
      'Relaxing Swahili coastal atmosphere',
      'Ideal for couples, honeymooners and families',
    ],
  },
  {
    id: 'tour-8',
    title: 'North Full Day Combo (Mnemba + Spice + Dhow Sunset)',
    slug: 'north-full-day-combo',
    duration: 'Full Day',
    category: 'Full Day Combos',
    tagline: 'The complete North Zanzibar package: Dolphins, aromatic spices & golden sunset cruise',
    description:
      'A full day of tropical adventure in northern Zanzibar. Morning snorkeling at Mnemba Atoll with dolphins, midday journey through the aromatic spice plantations, and ending with a serene wooden dhow sunset cruise along the coastline.',
    pricing: {
      single: 190,
      couple: 230,
      group5to10: 100,
      group20: 70,
    },
    inclusions: [
      'Marine conservation fees & Mnemba boat',
      'Spice farm entrance fee & guided tour',
      'Evening dhow sunset cruise',
      'All roundtrip hotel transfers in private AC vehicle',
      'Tropical fruits, refreshments & soft drinks',
      'Full-day private guide with Ibrahim',
    ],
    highlights: [
      'Mnemba dolphin swim & coral reef snorkeling',
      'Hands-on spice tour with exotic fruit tastings',
      'Romantic dhow sunset sail on the ocean',
      'Maximum value multi-destination full-day itinerary',
    ],
  },
  {
    id: 'tour-9',
    title: 'Jozani Forest (Red Colobus Monkeys)',
    slug: 'jozani-forest',
    duration: 'Half Day',
    category: 'Nature & Wildlife',
    tagline: 'Meet the endangered Zanzibar Red Colobus Monkeys in their native sanctuary',
    description:
      'Venture into Zanzibar’s only national park, Jozani Chwaka Bay. Get up-close views of the playful and habituated Red Colobus monkeys found nowhere else on earth, explore mahogany forest trails, and stroll along the mangrove boardwalk.',
    pricing: {
      single: 122,
      couple: 144,
      group5to10: 54,
    },
    inclusions: [
      'Jozani National Park entry fees & conservation levy',
      'Roundtrip hotel transfer',
      'Official park ranger & private tour guide',
      '1 soft drink & bottled water',
    ],
    highlights: [
      'Endangered endemic Zanzibar Red Colobus monkeys',
      'Ancient mahogany and eucalyptus trees',
      'Elevated mangrove swamp boardwalk',
      'Rich birdlife, medicinal plants and butterflies',
    ],
  },
  {
    id: 'tour-10',
    title: 'Salaam Cave (Swim with Sea Turtles)',
    slug: 'salaam-cave',
    duration: 'Half Day',
    category: 'Nature & Wildlife',
    tagline: 'Swim alongside and feed rescued green sea turtles in a natural coral cave aquarium',
    description:
      'Visit the natural tidal pool of Salaam Cave (or Baraka Aquarium). Step into the clear sea water to hand-feed seaweed to gentle rescued green sea turtles and swim alongside these peaceful ancient marine creatures.',
    pricing: {
      single: 122,
      couple: 144,
      group5to10: 74,
    },
    inclusions: [
      'Salaam Cave conservation entrance fee',
      'Roundtrip hotel transfer',
      'Private guide & turtle feeding seaweed',
      '1 soft drink & bottled water',
    ],
    highlights: [
      'Direct swimming with rescued sea turtles',
      'Hand-feeding seaweed to friendly green turtles',
      'Unique natural coral stone tidal lagoon',
      'Educational conservation talk by local caretakers',
    ],
  },
  {
    id: 'tour-11',
    title: 'The Rock Restaurant',
    slug: 'the-rock-restaurant',
    duration: 'Half Day',
    category: 'Island Experiences',
    tagline: 'Visit the world-renowned dining landmark perched on a coral outcrop in Michamvi',
    description:
      'Enjoy seamless private transportation to the iconic The Rock Restaurant at Michamvi Pingwe. At high tide, take a short wooden boat ride to the rock; at low tide, walk right across the exposed reef sands.',
    pricing: {
      single: 97,
      couple: 105,
      group5to10: 35,
    },
    inclusions: [
      'Private roundtrip hotel transfer to Michamvi',
      'Table booking coordination assistance',
      'Professional driver / local escort',
    ],
    highlights: [
      'Zanzibar’s most photographed landmark restaurant',
      'Panoramic 360-degree ocean views from the terrace',
      'Combine with relaxation on gorgeous Michamvi beach',
      'Stress-free roundtrip private transfer',
    ],
  },
  {
    id: 'tour-12',
    title: 'South Full Day Combo (Jozani + Salaam + The Rock)',
    slug: 'south-full-day-combo',
    duration: 'Full Day',
    category: 'Full Day Combos',
    tagline: 'Red colobus monkeys, sea turtle swimming, and dinner at The Rock Restaurant',
    description:
      'The definitive South & East coast exploration! Start the morning with the monkeys of Jozani Forest, swim with the rescued sea turtles at Salaam Cave, and spend the afternoon and sunset at Michamvi beach and The Rock Restaurant.',
    pricing: {
      single: 150,
      couple: 200,
      group5to10: 80,
      group20: 60,
    },
    inclusions: [
      'Jozani National Park entrance fee',
      'Salaam Cave entrance fee & turtle feeding',
      'Michamvi / The Rock Restaurant transfer',
      'Roundtrip hotel transfers in private AC vehicle',
      'Professional guide with Ibrahim',
      'Soft drinks & mineral water',
    ],
    highlights: [
      'Wildlife encounters: monkeys and sea turtles',
      'Visit the world-famous Rock Restaurant in Michamvi',
      'Private, comfortable, air-conditioned vehicle all day',
      'Customizable pacing for family or romantic couples',
    ],
  },
  {
    id: 'tour-13',
    title: 'Safari Blue (Snorkeling)',
    slug: 'safari-blue',
    duration: 'Full Day',
    category: 'Sea & Water',
    tagline: 'Zanzibar’s #1 full-day ocean adventure with dhow sailing & lavish seafood feast',
    description:
      'Departing from Fumba in Menai Bay Conservation Area, Safari Blue takes you on handcrafted wooden dhows to isolated sandbanks, prime snorkeling reefs, a hidden mangrove lagoon for swimming, and a desert island for a legendary grilled seafood lunch.',
    pricing: {
      single: 200,
      couple: 230,
      group5to10: 77,
      group20: 60,
    },
    inclusions: [
      'Menai Bay marine conservation fees',
      'Handcrafted traditional sailing dhow charter',
      'Roundtrip hotel transfers',
      'Lavish seafood buffet (lobster, slipper lobster, fish, calamari)',
      'Exotic fruit tasting with 10+ tropical fruits',
      'Professional guides, snorkeling gear & life vests',
      'Soft drinks, mineral water & fresh juice',
    ],
    highlights: [
      'Zanzibar’s most famous and acclaimed ocean excursion',
      'Spectacular sandbank lounging & reef snorkeling',
      'Mangrove lagoon natural swimming pool',
      'Giant 500-year-old baobab tree climb on Kwale Island',
    ],
  },
  {
    id: 'tour-14',
    title: 'Village Tour (Culture + Cooking Class)',
    slug: 'village-tour-cooking-class',
    duration: 'Full Day',
    category: 'City & Cultural',
    tagline: 'Step into authentic Swahili village life and master traditional island recipes',
    description:
      'Experience genuine Zanzibari hospitality away from the typical tourist routes. Walk through a traditional village, learn how locals weave palm roofs, grind cassava, and participate in a step-by-step Swahili cooking class using fresh farm ingredients and coconut milk.',
    pricing: {
      single: 160,
      couple: 185,
      group5to10: 72,
      group20: 50,
    },
    inclusions: [
      'Roundtrip private hotel transfer',
      'Professional local cultural guide',
      'Hands-on Swahili cooking masterclass',
      'Full multi-course lunch prepared in class',
      'Village community contribution & market visit',
      'Soft drinks & fresh coconut water',
    ],
    highlights: [
      'Genuine connection with local village families',
      'Learn Swahili cooking techniques (Pilau, Coconut Curry, Chapati)',
      'Support community-based sustainable tourism',
      'Take home authentic recipe secrets from Zanzibar',
    ],
  },
  {
    id: 'feat-2',
    startingPrice: 180,
    title: 'Stone Town & Prison Island',
    slug: 'stone-town-prison-island',
    image: {
      src: '/stone-town.jpg',
      alt: 'Stone Town waterfront viewed from the sea',
    },
    duration: 'Full Day',
    category: 'City & Cultural',
    tagline: 'Historic walk & giant tortoises',
    description: 'Historic walk & giant tortoises. Contact Ibrahim for the itinerary and a quote for your party.',
    inclusions: [],
  },
  {
    id: 'feat-3',
    startingPrice: 190,
    title: 'Spice Farm & Cooking Class',
    slug: 'spice-farm-cooking-class',
    duration: 'Full Day',
    category: 'City & Cultural',
    tagline: 'Spice farm + local cooking',
    description: 'Spice farm + local cooking. Contact Ibrahim for the itinerary and a quote for your party.',
    inclusions: [],
  },
  {
    id: 'feat-5',
    startingPrice: 180,
    title: 'Zanzibar Wildlife: Jozani Forest & Mtende Beach',
    slug: 'jozani-forest-mtende-beach',
    duration: 'Full Day',
    category: 'Nature & Wildlife',
    tagline: 'Red colobus monkeys & beach',
    description: 'Red colobus monkeys & beach. Contact Ibrahim for the itinerary and a quote for your party.',
    inclusions: [],
  },
  {
    id: 'feat-6',
    startingPrice: 225,
    title: 'Nakupenda Sandbank & Prison Island',
    slug: 'nakupenda-sandbank-prison-island',
    duration: 'Full Day',
    category: 'Sea & Water',
    tagline: 'White sandbank + tortoises',
    description: 'White sandbank + tortoises. Contact Ibrahim for the itinerary and a quote for your party.',
    inclusions: [],
  },
  {
    id: 'feat-7',
    startingPrice: 150,
    title: 'The Rock Restaurant & Michamvi Beach',
    slug: 'the-rock-restaurant-michamvi-beach',
    duration: 'Half Day',
    category: 'Island Experiences',
    tagline: 'Iconic ocean dining & beach',
    description: 'Iconic ocean dining & beach. Contact Ibrahim for the itinerary and a quote for your party.',
    inclusions: [],
  },
  {
    id: 'feat-8',
    startingPrice: 180,
    title: 'Zanzibar Northern Beach',
    slug: 'zanzibar-northern-beach',
    duration: 'Full Day',
    category: 'Beach & Island',
    tagline: 'Nungwi & Kendwa beaches',
    description: 'Nungwi & Kendwa beaches. Contact Ibrahim for the itinerary and a quote for your party.',
    inclusions: [],
  },
];

const featuredSlugs = [
  'mnemba-island',
  'stone-town-prison-island',
  'spice-farm-cooking-class',
  'safari-blue',
  'jozani-forest-mtende-beach',
  'nakupenda-sandbank-prison-island',
  'the-rock-restaurant-michamvi-beach',
  'zanzibar-northern-beach',
];

export const FEATURED_PACKAGES = featuredSlugs.map(slug => {
  const tour = ALL_TOURS.find(item => item.slug === slug);
  if (!tour) throw new Error(`Unknown featured tour: ${slug}`);
  return tour;
});

export const VEHICLES: Vehicle[] = [
  {
    id: 'veh-van',
    name: 'Private Tourist Van',
    capacity: '1–6 passengers',
    features: [
      'Full Air Conditioning (A/C)',
      'Professional licensed English/Italian-speaking driver',
      'Spacious luggage boot for up to 6 large suitcases',
      'Clean, comfortable high-roof seating',
      'Bottled mineral water included',
    ],
  },
  {
    id: 'veh-minibus',
    name: 'Executive Mini Bus',
    capacity: '7–12 passengers',
    features: [
      'High-power Dual A/C system',
      'Experienced commercial tourism chauffeur',
      'Ample luggage compartment + roof rack option',
      'Reclining passenger seats with seatbelts',
      'Ideal for medium family and friends groups',
    ],
  },
  {
    id: 'veh-bigbus',
    name: 'Luxury Coach / Big Bus',
    capacity: '13–25 passengers',
    features: [
      'Heavy-duty climate control climate cabin',
      'Professional driver + tour assistant on board',
      'Maximum luggage capacity for large tour groups',
      'Public address (PA) microphone system for guides',
      'Smooth suspension for island-wide transfers',
    ],
  },
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Sarah & James Jenkins',
    country: 'United Kingdom',
    rating: 5,
    tourTitle: 'Safari Blue & Stone Town Full Day',
    content:
      'Booking with Ibrahim made our Zanzibar holiday seamless and unforgettable! He met us on time with a clean AC van, shared amazing stories about Stone Town, and the Safari Blue seafood lunch was simply out of this world. Booking through WhatsApp was instant and stress-free.',
    date: 'February 2026',
  },
  {
    id: 'rev-2',
    author: 'Marco Rossi & Famiglia',
    country: 'Italy',
    rating: 5,
    tourTitle: 'Mnemba Island & Spice Tour',
    content:
      'Ibrahim parla un ottimo italiano ed è stato una guida fantastica per tutta la nostra famiglia! Abbiamo nuotato con i delfini a Mnemba e visitato le piantagioni di spezie. Prezzi chiarissimi, nessun costo nascosto e puntualità svizzera. Consigliatissimo a tutti gli italiani!',
    date: 'January 2026',
  },
  {
    id: 'rev-3',
    author: 'Astrid & Johan Lindqvist',
    country: 'Sweden',
    rating: 5,
    tourTitle: 'Airport Transfers & Jozani Forest',
    content:
      'We booked both airport transfers and the Jozani Forest tour with Ibrahim. Communication on WhatsApp was super quick, driver was waiting right at the arrivals terminal with a name sign, and seeing the Red Colobus monkeys was magical. 10/10 service!',
    date: 'December 2025',
  },
];

export const FEATURED_RATING = (REVIEWS.reduce((sum, review) => sum + review.rating, 0) / REVIEWS.length).toFixed(1);

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Do I pay online when submitting a booking request?',
    answer:
      'No, there is NO online payment required on this website. When you send your booking message to Ibrahim, your dates and details are reviewed and confirmed manually. Payment is made off-platform in person (Cash in USD, EUR, GBP, or TZS, M-Pesa, or direct bank transfer) upon meeting your guide/driver.',
    category: 'Booking & Payment',
  },
  {
    id: 'faq-2',
    question: 'How is my booking confirmed?',
    answer:
      'Once you send your message, Ibrahim personally verifies availability and responds within a short time with full pickup details, vehicle assignment, and your final voucher confirmation.',
    category: 'Booking & Payment',
  },
  {
    id: 'faq-3',
    question: 'How can I contact Ibrahim directly?',
    answer:
      'Use the contact links on the site to message Ibrahim in English, Italian, or Swahili.',
    category: 'Booking & Payment',
  },
  {
    id: 'faq-4',
    question: 'What payment methods do you accept?',
    answer:
      'We accept Cash (US Dollars printed after 2009, Euros, British Pounds, and Tanzanian Shillings), Vodacom M-Pesa mobile money, and local/international bank transfers.',
    category: 'Payment',
  },
  {
    id: 'faq-5',
    question: 'Are airport pickups and hotel transfers private?',
    answer:
      'Yes, 100% of our transfers and tours are private for you and your group. Your driver will greet you at Abeid Amani Karume International Airport (ZNZ) arrivals with a personalized name board and assist with your luggage.',
    category: 'Transfers',
  },
  {
    id: 'faq-6',
    question: 'Can I customize a tour or combine multiple destinations?',
    answer:
      'Yes! Because Ibrahim is a private operator, we can tailor custom combos to suit your schedule and interests (e.g. combining Jozani Forest, Spice Farm, and The Rock Restaurant in a single day). Simply let us know your preferred itinerary in your message.',
    category: 'Tours',
  },
  {
    id: 'faq-7',
    question: 'How do I send the request I prepared?',
    answer:
      'Open the prepared message from the booking page and press Send. Ibrahim checks driver and boat availability for your requested date and contacts you directly via WhatsApp or Email to confirm meeting time, hotel pickup location, and final pricing.',
    category: 'Booking & Payment',
  },
];
