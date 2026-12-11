export interface SeedCatalogItem {
  itemCode: string;
  itemType: 'book' | 'newspaper' | 'magazine';
  title: string;
  author?: string;
  publisher?: string;
  category: string;
  rating: number;
  chapters: number;
  pages: number;
  year?: number;
  language: string;
  issue?: number;
  dateLabel?: string;
  headlines?: string[];
  coverClass: string;
  coverIcon: string;
  description: string;
  totalCopies: number;
  availableCopies: number;
}

const RAW_BOOKS = [
  {id:'b1',title:'The Great Gatsby',author:'F. Scott Fitzgerald',category:'Classic',rating:4.5,chapters:5,pages:180,year:1925,language:'English',coverClass:'c1',coverIcon:'fa-champagne-glasses',description:'A story of the mysteriously wealthy Jay Gatsby and his love for Daisy Buchanan, set against the backdrop of the Roaring Twenties.'},
  {id:'b2',title:'To Kill a Mockingbird',author:'Harper Lee',category:'Fiction',rating:4.8,chapters:5,pages:281,year:1960,language:'English',coverClass:'c2',coverIcon:'fa-dove',description:'A novel about racial injustice and loss of innocence in the American South through the eyes of young Scout Finch.'},
  {id:'b3',title:'1984',author:'George Orwell',category:'Dystopian',rating:4.7,chapters:5,pages:328,year:1949,language:'English',coverClass:'c3',coverIcon:'fa-eye',description:'A dystopian masterpiece exploring totalitarianism, surveillance, and the corruption of truth in Oceania.'},
  {id:'b4',title:'Pride and Prejudice',author:'Jane Austen',category:'Romance',rating:4.6,chapters:5,pages:432,year:1813,language:'English',coverClass:'c4',coverIcon:'fa-heart',description:'The romantic clashes between witty Elizabeth Bennet and the aristocratic Mr. Darcy in Regency England.'},
  {id:'b5',title:'The Hobbit',author:'J.R.R. Tolkien',category:'Fantasy',rating:4.9,chapters:5,pages:310,year:1937,language:'English',coverClass:'c5',coverIcon:'fa-dragon',description:'Bilbo Baggins joins a company of dwarves on a quest to reclaim the Lonely Mountain from the dragon Smaug.'},
  {id:'b6',title:'Brave New World',author:'Aldous Huxley',category:'Sci-Fi',rating:4.4,chapters:5,pages:311,year:1932,language:'English',coverClass:'c6',coverIcon:'fa-flask',description:'A dystopian vision of a future society controlled by technology, conditioning, and pleasure consumption.'},
  {id:'b7',title:'Moby-Dick',author:'Herman Melville',category:'Adventure',rating:4.2,chapters:5,pages:585,year:1851,language:'English',coverClass:'c7',coverIcon:'fa-ship',description:'The obsessive quest of Captain Ahab to hunt the great white whale, Moby Dick, aboard the Pequod.'},
  {id:'b8',title:'The Alchemist',author:'Paulo Coelho',category:'Philosophical',rating:4.7,chapters:5,pages:208,year:1988,language:'English',coverClass:'c8',coverIcon:'fa-compass',description:'A mystical story of Santiago, an Andalusian shepherd, who travels the world in search of his Personal Legend.'},
  {id:'b9',title:'Atomic Habits',author:'James Clear',category:'Self Development',rating:4.9,chapters:5,pages:320,year:2018,language:'English',coverClass:'c8',coverIcon:'fa-atom',description:'An easy and proven way to build good habits and break bad ones. Tiny changes, remarkable results.'},
  {id:'b10',title:'Deep Work',author:'Cal Newport',category:'Self Development',rating:4.6,chapters:5,pages:296,year:2016,language:'English',coverClass:'c3',coverIcon:'fa-brain',description:'Rules for focused success in a distracted world. Learn to cultivate deep focus and produce high-quality work.'},
  {id:'b11',title:'Sapiens',author:'Yuval Noah Harari',category:'History',rating:4.7,chapters:5,pages:464,year:2014,language:'English',coverClass:'c11',coverIcon:'fa-people-group',description:'A brief history of humankind — how Homo sapiens came to dominate the Earth through shared myths and cooperation.'},
  {id:'b12',title:'Educated',author:'Tara Westover',category:'Biography',rating:4.8,chapters:5,pages:352,year:2018,language:'English',coverClass:'c1',coverIcon:'fa-graduation-cap',description:'A memoir of a girl who, kept out of school by her survivalist family, goes on to earn a PhD from Cambridge.'},
  {id:'b13',title:'Clean Code',author:'Robert C. Martin',category:'Programming',rating:4.7,chapters:5,pages:464,year:2008,language:'English',coverClass:'c3',coverIcon:'fa-code',description:'A handbook of agile software craftsmanship. Learn principles, patterns, and practices of writing clean code.'},
  {id:'b14',title:'The Pragmatic Programmer',author:'David Thomas',category:'Programming',rating:4.6,chapters:5,pages:352,year:1999,language:'English',coverClass:'c6',coverIcon:'fa-laptop-code',description:'Your journey to mastery, 20th Anniversary Edition. Classic advice for modern developers.'},
  {id:'b15',title:'Artificial Intelligence: A Modern Approach',author:'Stuart Russell',category:'AI & Machine Learning',rating:4.5,chapters:5,pages:1152,year:2020,language:'English',coverClass:'c3',coverIcon:'fa-robot',description:'The most comprehensive, up-to-date introduction to the theory and practice of artificial intelligence.'},
  {id:'b16',title:'Hands-On Machine Learning',author:'Aurélien Géron',category:'AI & Machine Learning',rating:4.8,chapters:5,pages:856,year:2022,language:'English',coverClass:'c6',coverIcon:'fa-network-wired',description:'With Scikit-Learn, Keras, and TensorFlow — concepts, tools, and techniques to build intelligent systems.'},
  {id:'b17',title:'The Psychology of Money',author:'Morgan Housel',category:'Business',rating:4.7,chapters:5,pages:256,year:2020,language:'English',coverClass:'c10',coverIcon:'fa-sack-dollar',description:'Timeless lessons on wealth, greed, and happiness doing well with money isn\'t necessarily about what you know.'},
  {id:'b18',title:'Zero to One',author:'Peter Thiel',category:'Business',rating:4.4,chapters:5,pages:224,year:2014,language:'English',coverClass:'c6',coverIcon:'fa-rocket',description:'Notes on startups, or how to build the future. The challenge of the modern age is to invent new things.'},
  {id:'b19',title:'Thinking, Fast and Slow',author:'Daniel Kahneman',category:'Psychology',rating:4.6,chapters:5,pages:512,year:2011,language:'English',coverClass:'c1',coverIcon:'fa-brain',description:'A tour of the mind and explains the two systems that drive the way we think.'},
  {id:'b20',title:'The Silent Patient',author:'Alex Michaelides',category:'Mystery',rating:4.3,chapters:5,pages:336,year:2019,language:'English',coverClass:'c3',coverIcon:'fa-user-secret',description:'A shocking psychological thriller of a woman\'s act of violence against her husband — and the therapist obsessed with uncovering her motive.'},
  {id:'b21',title:'Gone Girl',author:'Gillian Flynn',category:'Mystery',rating:4.2,chapters:5,pages:432,year:2012,language:'English',coverClass:'c2',coverIcon:'fa-magnifying-glass',description:'A marriage that seems perfect on the surface reveals dark secrets when the wife disappears.'},
  {id:'b22',title:'The Notebook',author:'Nicholas Sparks',category:'Romance',rating:4.4,chapters:5,pages:240,year:1996,language:'English',coverClass:'c2',coverIcon:'fa-heart',description:'A tale of enduring love that tests the limits of devotion, memory, and time itself.'},
  {id:'b23',title:'Dune',author:'Frank Herbert',category:'Sci-Fi',rating:4.7,chapters:5,pages:688,year:1965,language:'English',coverClass:'c5',coverIcon:'fa-sun',description:'Set on the desert planet Arrakis, a stunning blend of adventure and mysticism, environmentalism and politics.'},
  {id:'b24',title:'Ender\'s Game',author:'Orson Scott Card',category:'Sci-Fi',rating:4.5,chapters:5,pages:352,year:1985,language:'English',coverClass:'c3',coverIcon:'fa-gamepad',description:'A young boy trained for interstellar war in a future where humanity faces an alien threat.'},
  {id:'b25',title:'A Brief History of Time',author:'Stephen Hawking',category:'Science',rating:4.6,chapters:5,pages:256,year:1988,language:'English',coverClass:'c6',coverIcon:'fa-globe',description:'From the Big Bang to Black Holes — landmark volume in science writing exploring cosmology.'},
  {id:'b26',title:'Cosmos',author:'Carl Sagan',category:'Science',rating:4.8,chapters:5,pages:480,year:1980,language:'English',coverClass:'c3',coverIcon:'fa-star',description:'A journey through space and time exploring the origins of life, the universe, and humanity\'s place within it.'},
  {id:'b27',title:'Introduction to Algorithms',author:'Thomas H. Cormen',category:'Computer Science',rating:4.7,chapters:5,pages:1312,year:2022,language:'English',coverClass:'c3',coverIcon:'fa-diagram-project',description:'The definitive guide to algorithms — comprehensive and rigorous, yet accessible.'},
  {id:'b28',title:'Design Patterns',author:'Erich Gamma',category:'Computer Science',rating:4.5,chapters:5,pages:416,year:1994,language:'English',coverClass:'c6',coverIcon:'fa-shapes',description:'Elements of Reusable Object-Oriented Software. The classic Gang of Four book.'},
  {id:'b29',title:'Steve Jobs',author:'Walter Isaacson',category:'Biography',rating:4.6,chapters:5,pages:656,year:2011,language:'English',coverClass:'c6',coverIcon:'fa-user-tie',description:'The exclusive biography of the co-founder of Apple, based on more than 40 interviews.'},
  {id:'b30',title:'Becoming',author:'Michelle Obama',category:'Biography',rating:4.8,chapters:5,pages:448,year:2018,language:'English',coverClass:'c2',coverIcon:'fa-user-graduate',description:'An intimate, powerful, and inspiring memoir by the former First Lady of the United States.'},
  {id:'b31',title:'The 7 Habits of Highly Effective People',author:'Stephen R. Covey',category:'Self Development',rating:4.5,chapters:5,pages:384,year:1989,language:'English',coverClass:'c8',coverIcon:'fa-check-double',description:'Powerful lessons in personal change. A holistic, integrated, principle-centered approach for solving personal and professional problems.'},
  {id:'b32',title:'Can\'t Hurt Me',author:'David Goggins',category:'Self Development',rating:4.7,chapters:5,pages:364,year:2018,language:'English',coverClass:'c5',coverIcon:'fa-fire',description:'Master your mind and defy the odds. The incredible story of a man who transformed himself through self-discipline.'},
  {id:'b33',title:'The Da Vinci Code',author:'Dan Brown',category:'Mystery',rating:4.1,chapters:5,pages:489,year:2003,language:'English',coverClass:'c11',coverIcon:'fa-scroll',description:'A symbologist is pulled into a deadly web of conspiracy involving ancient secrets of the Catholic Church.'},
  {id:'b34',title:'Crime and Punishment',author:'Fyodor Dostoevsky',category:'Classic',rating:4.5,chapters:5,pages:671,year:1866,language:'English',coverClass:'c1',coverIcon:'fa-scale-balanced',description:'A psychological drama exploring morality, guilt, and redemption through a young man who commits murder.'},
  {id:'b35',title:'Harry Potter and the Sorcerer\'s Stone',author:'J.K. Rowling',category:'Fantasy',rating:4.9,chapters:5,pages:309,year:1997,language:'English',coverClass:'c5',coverIcon:'fa-wand-magic-sparkles',description:'The first book in the iconic fantasy series about a young boy who discovers he\'s a wizard.'},
  {id:'b36',title:'The Name of the Wind',author:'Patrick Rothfuss',category:'Fantasy',rating:4.7,chapters:5,pages:662,year:2007,language:'English',coverClass:'c4',coverIcon:'fa-feather-pointed',description:'The lyrical, story-driven tale of Kvothe — a legendary magician, musician, and adventurer.'},
  {id:'b37',title:'Life 3.0',author:'Max Tegmark',category:'AI & Machine Learning',rating:4.4,chapters:5,pages:384,year:2017,language:'English',coverClass:'c3',coverIcon:'fa-microchip',description:'Being Human in the Age of Artificial Intelligence — a thoughtful exploration of AI\'s future impact.'},
  {id:'b38',title:'Refactoring',author:'Martin Fowler',category:'Programming',rating:4.6,chapters:5,pages:464,year:2018,language:'English',coverClass:'c6',coverIcon:'fa-screwdriver-wrench',description:'Improving the Design of Existing Code — the essential guide to refactoring software.'},
  {id:'b39',title:'The Lean Startup',author:'Eric Ries',category:'Business',rating:4.3,chapters:5,pages:336,year:2011,language:'English',coverClass:'c10',coverIcon:'fa-seedling',description:'How Today\'s Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses.'},
  {id:'b40',title:'The Martian',author:'Andy Weir',category:'Sci-Fi',rating:4.7,chapters:5,pages:369,year:2011,language:'English',coverClass:'c5',coverIcon:'fa-user-astronaut',description:'A lone astronaut stranded on Mars must use his ingenuity to survive and find a way back to Earth.'},
  {id:'b41',title:'The Power of Now',author:'Eckhart Tolle',category:'Philosophical',rating:4.5,chapters:5,pages:236,year:1997,language:'English',coverClass:'c4',coverIcon:'fa-spa',description:'A Guide to Spiritual Enlightenment. Living in the present moment as the path to true peace.'},
  {id:'b42',title:'The Song of Achilles',author:'Madeline Miller',category:'Fiction',rating:4.7,chapters:5,pages:378,year:2011,language:'English',coverClass:'c1',coverIcon:'fa-shield-halved',description:'A retelling of the Trojan War through the eyes of Patroclus, Achilles\' beloved companion.'},
  {id:'b43',title:'Project Hail Mary',author:'Andy Weir',category:'Sci-Fi',rating:4.8,chapters:5,pages:496,year:2021,language:'English',coverClass:'c6',coverIcon:'fa-rocket',description:'A lone astronaut on a desperate mission to save humanity from extinction — with an unlikely friend.'},
  {id:'b44',title:'Educated: A Memoir',author:'Tara Westover',category:'Education',rating:4.8,chapters:5,pages:352,year:2018,language:'English',coverClass:'c1',coverIcon:'fa-book-open-reader',description:'A memoir of a young woman who, kept out of school, leaves her survivalist family and goes on to earn a PhD.'},
  {id:'b45',title:'Rich Dad Poor Dad',author:'Robert T. Kiyosaki',category:'Business',rating:4.2,chapters:5,pages:240,year:1997,language:'English',coverClass:'c10',coverIcon:'fa-piggy-bank',description:'What the Rich Teach Their Kids About Money That the Poor and Middle Class Do Not.'},
  {id:'b46',title:'The Catcher in the Rye',author:'J.D. Salinger',category:'Classic',rating:4.0,chapters:5,pages:277,year:1951,language:'English',coverClass:'c2',coverIcon:'fa-baseball',description:'A story about teenage alienation and loss of innocence through the voice of Holden Caulfield.'},
  {id:'b47',title:'Where the Crawdads Sing',author:'Delia Owens',category:'Fiction',rating:4.6,chapters:5,pages:384,year:2018,language:'English',coverClass:'c4',coverIcon:'fa-leaf',description:'A murder mystery and coming-of-age story set in the marshlands of North Carolina.'},
  {id:'b48',title:'The Invisible Man',author:'Ralph Ellison',category:'Fiction',rating:4.4,chapters:5,pages:581,year:1952,language:'English',coverClass:'c1',coverIcon:'fa-user-ninja',description:'A profound exploration of race, identity, and invisibility in mid-20th-century America.'},
  {id:'b49',title:'Don Quixote',author:'Miguel de Cervantes',category:'Classic',rating:4.3,chapters:5,pages:863,year:1605,language:'English',coverClass:'c7',coverIcon:'fa-horse',description:'The adventures of a nobleman who reads too many chivalric romances and sets out as a knight-errant.'},
  {id:'b50',title:'War and Peace',author:'Leo Tolstoy',category:'Historical',rating:4.4,chapters:5,pages:1225,year:1869,language:'English',coverClass:'c11',coverIcon:'fa-flag',description:'A panoramic novel of the French invasion of Russia and the impact on five aristocratic families.'},
  {id:'b51',title:'The Count of Monte Cristo',author:'Alexandre Dumas',category:'Classic',rating:4.7,chapters:5,pages:1276,year:1844,language:'English',coverClass:'c1',coverIcon:'fa-dungeon',description:'An adventure novel of wrongful imprisonment, escape, and elaborate revenge.'},
  {id:'b52',title:'Divergent',author:'Veronica Roth',category:'Sci-Fi',rating:4.2,chapters:5,pages:487,year:2011,language:'English',coverClass:'c3',coverIcon:'fa-layer-group',description:'A dystopian novel set in a Chicago divided into factions based on human virtues.'},
  {id:'b53',title:'The Road',author:'Cormac McCarthy',category:'Fiction',rating:4.4,chapters:5,pages:287,year:2006,language:'English',coverClass:'c6',coverIcon:'fa-road',description:'A father and son journey through a post-apocalyptic America, clinging to hope and each other.'},
  {id:'b54',title:'The Stand',author:'Stephen King',category:'Fiction',rating:4.5,chapters:5,pages:1153,year:1978,language:'English',coverClass:'c3',coverIcon:'fa-virus',description:'A post-apocalyptic dark fantasy where survivors of a pandemic gather for a final showdown between good and evil.'},
  {id:'b55',title:'Frankenstein',author:'Mary Shelley',category:'Sci-Fi',rating:4.2,chapters:5,pages:280,year:1818,language:'English',coverClass:'c5',coverIcon:'fa-bolt',description:'The classic tale of Victor Frankenstein and the creature he brings to life — then abandons.'},
  {id:'b56',title:'Dracula',author:'Bram Stoker',category:'Mystery',rating:4.3,chapters:5,pages:488,year:1897,language:'English',coverClass:'c3',coverIcon:'fa-moon',description:'The classic Gothic horror novel introducing Count Dracula and the vampire hunters who pursue him.'},
  {id:'b57',title:'The Subtle Art of Not Giving a F*ck',author:'Mark Manson',category:'Self Development',rating:4.3,chapters:5,pages:224,year:2016,language:'English',coverClass:'c2',coverIcon:'fa-hand-peace',description:'A counterintuitive approach to living a good life. Focus only on what truly matters.'},
  {id:'b58',title:'Range',author:'David Epstein',category:'Education',rating:4.4,chapters:5,pages:352,year:2019,language:'English',coverClass:'c4',coverIcon:'fa-arrows-split-up-and-left',description:'Why Generalists Triumph in a Specialized World — the power of breadth and diverse experience.'},
  {id:'b59',title:'Outliers',author:'Malcolm Gladwell',category:'Psychology',rating:4.3,chapters:5,pages:320,year:2008,language:'English',coverClass:'c8',coverIcon:'fa-star',description:'The Story of Success — what makes high-achievers different? It\'s not just talent.'},
  {id:'b60',title:'The Body Keeps the Score',author:'Bessel van der Kolk',category:'Psychology',rating:4.8,chapters:5,pages:464,year:2014,language:'English',coverClass:'c1',coverIcon:'fa-heart-pulse',description:'Brain, Mind, and Body in the Healing of Trauma. A groundbreaking exploration of trauma\'s effects.'}
];

const RAW_NEWSPAPERS = [
  {id:'n1',title:'The New York Times',publisher:'Arthur Ochs Sulzberger Jr.',category:'National',rating:4.8,chapters:3,pages:56,date:'Today',coverClass:'c9',coverIcon:'fa-flag-usa',description:'The leading American newspaper covering national and international news, politics, business, and culture with award-winning journalism.',headlines:['Fed signals cautious approach on rates','Tech giants report record earnings','Historic climate summit begins']},
  {id:'n2',title:'The Guardian',publisher:'Katharine Viner',category:'International',rating:4.7,chapters:3,pages:48,date:'Today',coverClass:'c9',coverIcon:'fa-globe',description:'A British daily known for its progressive editorial stance, investigative reporting, and independent global journalism.',headlines:['EU announces new green initiative','Peace talks resume in Geneva','World Cup: Semi-finals set']},
  {id:'n3',title:'Wall Street Journal',publisher:'Almar Latour',category:'Business',rating:4.6,chapters:3,pages:72,date:'Today',coverClass:'c10',coverIcon:'fa-chart-line',description:'America\'s premier business-focused newspaper covering finance, markets, economics, and world news with unparalleled depth.',headlines:['Markets rally on jobs data','Mega-merger announced in tech sector','Gold prices hit new all-time high']},
  {id:'n4',title:'Washington Post',publisher:'Fred Ryan',category:'National',rating:4.5,chapters:3,pages:60,date:'Today',coverClass:'c11',coverIcon:'fa-building-columns',description:'A major American daily known for investigative journalism and political reporting from the nation\'s capital.',headlines:['Senate passes infrastructure bill','Supreme Court hears landmark case','White House unveils new budget']},
  {id:'n5',title:'The Times of India',publisher:'Times Group',category:'International',rating:4.4,chapters:3,pages:44,date:'Today',coverClass:'c9',coverIcon:'fa-om',description:'India\'s largest-selling English-language daily, covering the subcontinent and the world with authority.',headlines:['India launches lunar mission','IT sector sees record hiring','Bollywood announces new awards']},
  {id:'n6',title:'Financial Times',publisher:'Pearson PLC',category:'Business',rating:4.7,chapters:3,pages:52,date:'Today',coverClass:'c10',coverIcon:'fa-pound-sign',description:'A British international daily newspaper with a special emphasis on business and economic news globally.',headlines:['London markets open higher','Brexit deal revision debated','UK inflation falls to 2-year low']},
  {id:'n7',title:'Le Monde',publisher:'Le Monde Group',category:'International',rating:4.5,chapters:3,pages:40,date:'Today',coverClass:'c11',coverIcon:'fa-eiffel-tower',description:'France\'s newspaper of record covering European and global politics, culture, and economic affairs.',headlines:['Paris unveils cultural reforms','EU parliament votes on AI rules','French Open: Finals weekend']},
  {id:'n8',title:'Asahi Shimbun',publisher:'Asahi Shimbun Co.',category:'International',rating:4.4,chapters:3,pages:50,date:'Today',coverClass:'c9',coverIcon:'fa-torii-gate',description:'One of Japan\'s five national newspapers and the second-largest circulation daily in the world.',headlines:['Tokyo announces tech hub','Japan GDP revised upward','Anime festival draws millions']},
  {id:'n9',title:'TechCrunch Daily',publisher:'Verizon Media',category:'Technology',rating:4.3,chapters:3,pages:32,date:'Today',coverClass:'c3',coverIcon:'fa-microchip',description:'The leading technology news publication covering startups, gadgets, internet culture, and Silicon Valley.',headlines:['Startup raises Series B','AI product launches today','New phone benchmarks released']},
  {id:'n10',title:'The Athletic',publisher:'The Athletic Media Co.',category:'Sports',rating:4.6,chapters:3,pages:64,date:'Today',coverClass:'c5',coverIcon:'fa-football',description:'The definitive subscription-based sports journalism outlet with beat writers covering every major team and league.',headlines:['Championship Game preview','Free agency tracker: Day 3','Draft rumors intensify']},
  {id:'n11',title:'Al Jazeera',publisher:'Al Jazeera Media Network',category:'International',rating:4.3,chapters:3,pages:44,date:'Today',coverClass:'c9',coverIcon:'fa-globe',description:'A Qatari state-owned international Arabic and English news organization providing independent global perspectives.',headlines:['Humanitarian aid reaches region','UN emergency session called','Cultural festival opens in Doha']},
  {id:'n12',title:'Süddeutsche Zeitung',publisher:'SZ Medien',category:'International',rating:4.4,chapters:3,pages:48,date:'Today',coverClass:'c11',coverIcon:'fa-landmark-dome',description:'Germany\'s largest-circulation national quality daily, published in Munich and respected for authoritative reporting.',headlines:['Berlin hosts EU summit','Auto industry EV transition','Munich Art Week launches']}
];

const RAW_MAGAZINES = [
  {id:'m1',title:'National Geographic',publisher:'National Geographic Society',category:'Science',issue:245,rating:4.9,chapters:4,pages:120,date:'August 2026',coverClass:'c1',coverIcon:'fa-mountain-sun',description:'Iconic magazine covering geography, science, history, nature, and world cultures with stunning photography and award-winning journalism.'},
  {id:'m2',title:'Time Magazine',publisher:'Time USA, LLC',category:'News',issue:193,rating:4.7,chapters:4,pages:88,date:'August 2026',coverClass:'c6',coverIcon:'fa-clock',description:'The iconic weekly news magazine featuring the most influential stories, people, and ideas shaping our modern world.'},
  {id:'m3',title:'Vogue',publisher:'Condé Nast',category:'Fashion',issue:1345,rating:4.6,chapters:4,pages:320,date:'September 2026',coverClass:'c2',coverIcon:'fa-gem',description:'The world\'s leading fashion, beauty, and lifestyle magazine celebrating style, culture, and creativity with the biggest names.'},
  {id:'m4',title:'Scientific American',publisher:'Springer Nature',category:'Science',issue:322,rating:4.8,chapters:4,pages:112,date:'September 2026',coverClass:'c3',coverIcon:'fa-flask-vial',description:'The longest-running American magazine on science and technology, covering discoveries and innovations for a general audience.'},
  {id:'m5',title:'Forbes',publisher:'Forbes Media',category:'Business',issue:78,rating:4.5,chapters:4,pages:96,date:'August 2026',coverClass:'c10',coverIcon:'fa-chart-pie',description:'An American business magazine featuring articles on finance, industry, investing, marketing, and the iconic Forbes 400.'},
  {id:'m6',title:'The Economist',publisher:'The Economist Group',category:'Business',issue:952,rating:4.8,chapters:4,pages:84,date:'This Week',coverClass:'c10',coverIcon:'fa-scale-balanced',description:'Weekly newspaper-format magazine offering authoritative analysis and commentary on economics, business, politics, and global affairs.'},
  {id:'m7',title:'Wired',publisher:'Condé Nast',category:'Technology',issue:308,rating:4.5,chapters:4,pages:112,date:'August 2026',coverClass:'c3',coverIcon:'fa-plug',description:'A monthly magazine covering emerging technologies and their cultural, economic, and political impact on modern life.'},
  {id:'m8',title:'MIT Technology Review',publisher:'MIT',category:'Technology',issue:124,rating:4.6,chapters:4,pages:100,date:'Jul/Aug 2026',coverClass:'c6',coverIcon:'fa-microchip',description:'Founded at the Massachusetts Institute of Technology in 1899 — the oldest technology magazine in the world.'},
  {id:'m9',title:'Vanity Fair',publisher:'Condé Nast',category:'Lifestyle',issue:746,rating:4.4,chapters:4,pages:192,date:'September 2026',coverClass:'c12',coverIcon:'fa-camera-retro',description:'A magazine of popular culture, fashion, and current affairs, known for its celebrity profiles and photography.'},
  {id:'m10',title:'GQ',publisher:'Condé Nast',category:'Lifestyle',issue:542,rating:4.3,chapters:4,pages:184,date:'August 2026',coverClass:'c12',coverIcon:'fa-user-tie',description:'Gentlemen\'s Quarterly — an international monthly men\'s magazine based in New York City covering style, grooming, and culture.'},
  {id:'m11',title:'Nature',publisher:'Springer Nature',category:'Science',issue:8110,rating:4.9,chapters:4,pages:160,date:'This Week',coverClass:'c4',coverIcon:'fa-dna',description:'A British weekly scientific journal publishing peer-reviewed research from across the natural sciences and mathematics.'},
  {id:'m12',title:'Harvard Business Review',publisher:'Harvard University',category:'Business',issue:104,rating:4.7,chapters:4,pages:108,date:'Jul/Aug 2026',coverClass:'c10',coverIcon:'fa-briefcase',description:'The leading general management magazine, rigorously researched and written by top business thinkers and practitioners.'},
  {id:'m13',title:'Rolling Stone',publisher:'Penske Media',category:'Lifestyle',issue:1385,rating:4.5,chapters:4,pages:128,date:'August 2026',coverClass:'c2',coverIcon:'fa-guitar',description:'A monthly magazine focused on music, politics, and pop culture — the iconic voice of a cultural generation.'},
  {id:'m14',title:'Martha Stewart Living',publisher:'Martha Stewart',category:'Lifestyle',issue:321,rating:4.3,chapters:4,pages:148,date:'September 2026',coverClass:'c4',coverIcon:'fa-leaf',description:'A magazine and multimedia brand that inspires and guides consumers to live their most beautiful, stylish, and delicious lives.'},
  {id:'m15',title:'Cosmopolitan',publisher:'Hearst Magazines',category:'Fashion',issue:590,rating:4.1,chapters:4,pages:208,date:'September 2026',coverClass:'c2',coverIcon:'fa-sparkles',description:'The iconic glossy magazine for women featuring fashion, beauty tips, celebrity news, and lifestyle content.'},
  {id:'m16',title:'Popular Mechanics',publisher:'Hearst Magazines',category:'Technology',issue:2224,rating:4.4,chapters:4,pages:96,date:'Aug/Sep 2026',coverClass:'c6',coverIcon:'fa-wrench',description:'A magazine of popular science and technology featuring how-to guides, gadget reviews, and innovation coverage.'}
];

export const SEED_CATALOG: SeedCatalogItem[] = [
  ...RAW_BOOKS.map((b) => ({
    itemCode: b.id,
    itemType: 'book' as const,
    title: b.title,
    author: b.author,
    category: b.category,
    rating: b.rating,
    chapters: b.chapters,
    pages: b.pages,
    year: b.year,
    language: b.language,
    coverClass: b.coverClass,
    coverIcon: b.coverIcon,
    description: b.description,
    totalCopies: 5,
    availableCopies: 5,
  })),
  ...RAW_NEWSPAPERS.map((n) => ({
    itemCode: n.id,
    itemType: 'newspaper' as const,
    title: n.title,
    publisher: n.publisher,
    category: n.category,
    rating: n.rating,
    chapters: n.chapters,
    pages: n.pages,
    language: 'English',
    dateLabel: n.date,
    headlines: n.headlines,
    coverClass: n.coverClass,
    coverIcon: n.coverIcon,
    description: n.description,
    totalCopies: 10,
    availableCopies: 10,
  })),
  ...RAW_MAGAZINES.map((m) => ({
    itemCode: m.id,
    itemType: 'magazine' as const,
    title: m.title,
    publisher: m.publisher,
    category: m.category,
    rating: m.rating,
    chapters: m.chapters,
    pages: m.pages,
    language: 'English',
    issue: m.issue,
    dateLabel: m.date,
    coverClass: m.coverClass,
    coverIcon: m.coverIcon,
    description: m.description,
    totalCopies: 8,
    availableCopies: 8,
  })),
];
