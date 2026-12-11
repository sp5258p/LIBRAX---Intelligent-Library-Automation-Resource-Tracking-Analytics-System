/* ===================== EXPANDED DATA ===================== */
const COVER_STYLES = [
  {class:'c1',icon:'fa-feather',tags:['Classic','Philosophical','Historical']},
  {class:'c2',icon:'fa-heart',tags:['Romance','Fiction','Drama']},
  {class:'c3',icon:'fa-robot',tags:['Sci-Fi','Technology','AI']},
  {class:'c4',icon:'fa-tree',tags:['Nature','Fantasy','Adventure']},
  {class:'c5',icon:'fa-dragon',tags:['Fantasy','Mythology','Epic']},
  {class:'c6',icon:'fa-microchip',tags:['Technology','Business','Science']},
  {class:'c7',icon:'fa-water',tags:['Adventure','Classic','Biography']},
  {class:'c8',icon:'fa-road',tags:['Self Development','Philosophical','Adventure']},
  {class:'c9',icon:'fa-globe',tags:['Newspaper','International','News']},
  {class:'c10',icon:'fa-chart-line',tags:['Business','Finance','Economics']},
  {class:'c11',icon:'fa-building-columns',tags:['Politics','History','Government']},
  {class:'c12',icon:'fa-gem',tags:['Lifestyle','Fashion','Luxury']}
];

function pickCover(tags){
  const match = COVER_STYLES.find(c => tags.some(t => c.tags.includes(t)));
  return match || COVER_STYLES[Math.floor(Math.random()*COVER_STYLES.length)];
}

async function getBookCover(title, author) {
    const cacheKey = `bookCover_${title}_${author}`;

    // Check saved cover first
    const cachedCover = localStorage.getItem(cacheKey);
    if (cachedCover) {
        return cachedCover;
    }

    try {
        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 8000);

        const url =
            `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}` +
            `&author=${encodeURIComponent(author)}&limit=1`;

        const response = await fetch(url, {
            signal: controller.signal
        });

        clearTimeout(timeout);

        if (!response.ok) return null;

        const data = await response.json();

        if (data.docs && data.docs.length > 0 && data.docs[0].cover_i) {
            const coverUrl =
                `https://covers.openlibrary.org/b/id/${data.docs[0].cover_i}-L.jpg`;

            // Save cover so next refresh doesn't request it again
            localStorage.setItem(cacheKey, coverUrl);

            return coverUrl;
        }

        return null;

    } catch (error) {
        console.warn(`Cover not available: ${title}`);
        return null;
    }
}

const BOOKS_DATA = [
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

const NEWSPAPERS_DATA = [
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

const MAGAZINES_DATA = [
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

const ALL_ITEMS = [...BOOKS_DATA, ...NEWSPAPERS_DATA, ...MAGAZINES_DATA];
const CATEGORIES = [...new Set(BOOKS_DATA.map(b=>b.category))].sort();

const ACHIEVEMENTS = [
  {id:'a1',name:'First Steps',desc:'3-day reading streak',days:3,icon:'🌱'},
  {id:'a2',name:'Week Warrior',desc:'7-day reading streak',days:7,icon:'🔥'},
  {id:'a3',name:'Fortnight Fan',desc:'14-day reading streak',days:14,icon:'⭐'},
  {id:'a4',name:'Monthly Master',desc:'30-day reading streak',days:30,icon:'🏆'},
  {id:'a5',name:'Half Century',desc:'50-day reading streak',days:50,icon:'💎'},
  {id:'a6',name:'Centurion',desc:'100-day reading streak',days:100,icon:'👑'}
];

const DEFAULT_NOTIFICATIONS = [
  {id:'nt1',text:'Welcome to LibraTech! Start your reading journey today.',icon:'fa-star',type:'',unread:true,time:'Just now'},
  {id:'nt2',text:'Atomic Habits — your daily read is waiting for you.',icon:'fa-book-open',type:'',unread:true,time:'1 hour ago'},
  {id:'nt3',text:'🔥 Keep the streak alive! You are at 0 days. Read today!',icon:'fa-fire',type:'warning',unread:true,time:'Yesterday'}
];

const SAMPLE_CHAPTERS_BOOK = [
  {title:'Chapter 1: The Beginning',content:`In my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since. "Whenever you feel like criticizing anyone," he told me, "just remember that all the people in this world haven't had the advantages that you've had." He didn't say any more, but we've always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that.

In consequence, I'm inclined to reserve all judgments, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores. The abnormal mind is quick to detect and attach itself to this quality when it appears in a normal person, and so it came about that in college I was unjustly accused of being a politician, because I was privy to the secret griefs of wild, unknown men.

Most of the confidences were unsought — frequently I have feigned sleep, preoccupation, or a hostile levity when I realized by some unmistakable sign that an intimate revelation was quivering on the horizon; for the intimate revelations of young men, or at least the terms in which they express them, are usually plagiaristic and marred by obvious suppressions. Reserving judgments is a matter of infinite hope.`},
  {title:'Chapter 2: The Valley',content:`About half way between West Egg and New York the motor road hastily joins the railroad and runs beside it for a quarter of a mile, so as to shrink away from a certain desolate area of land. This is a valley of ashes — a fantastic farm where ashes grow like wheat into ridges and hills and grotesque gardens; where ashes take the forms of houses and chimneys and rising smoke and, finally, with a transcendent effort, of men who move dimly and already crumbling through the powdery air.

Occasionally a line of gray cars crawls along an invisible track, gives out a ghastly creak, and comes to rest, and immediately the ash-gray men swarm up with leaden spades and stir up an impenetrable cloud, which screens their obscure operations from your sight. But above the gray land and the spasms of bleak dust which drift endlessly over it, you perceive, after a moment, the eyes of Doctor T. J. Eckleburg.`},
  {title:'Chapter 3: The Party',content:`There was music from my neighbor's house through the summer nights. In his blue gardens men and girls came and went like moths among the whisperings and the champagne and the stars. At high tide in the afternoon I watched his guests diving from the tower of his raft, or taking the sun on the hot sand of his beach while his two motor-boats slit the waters of the Sound, drawing aquaplanes over cataracts of foam. On week-ends his Rolls-Royce became an omnibus, bearing parties to and from the city between nine in the morning and long past midnight, while his station wagon scampered like a brisk yellow bug to meet all trains.

And on Mondays eight servants, including an extra gardener, toiled all day with mops and scrubbing-brushes and hammers and garden-shears, repairing the ravages of the night before. Every Friday five crates of oranges and lemons arrived from a fruiterer in New York — every Monday these same oranges and lemons left his back door in a pyramid of pulpless halves. There was a machine in the kitchen which could extract the juice of two hundred oranges in half an hour if a little button was pressed two hundred times by a butler's thumb.`},
  {title:'Chapter 4: The Story',content:`On Sunday morning while church bells rang in the villages alongshore, the world and its mistress returned to Gatsby's house and twinkled hilariously on his lawn. "He's a bootlegger," said the young ladies, moving somewhere between his cocktails and his flowers. "One time he killed a man who had found out that he was nephew to Von Hindenburg and second cousin to the devil. Reach me a rose, honey, and pour me a last drop into that there crystal glass."

Once I wrote down on the empty spaces of a time-table the names of those who came to Gatsby's house that summer. It is an old time-table now, disintegrating at its folds, and headed "This schedule in effect July 5th, 1922." But I can still read the gray names, and they will give you a better impression than my generalities of those who accepted Gatsby's hospitality and paid him the subtle tribute of knowing nothing whatever about him.`},
  {title:'Chapter 5: The Reunion',content:`When I came home to West Egg that night I was afraid for a moment that my house was on fire. Two o'clock and the whole corner of the peninsula was blazing with light, which fell unreal on the shrubbery and made thin elongating glints upon the roadside wires. Turning a corner, I saw that it was Gatsby's house, lit from tower to cellar.

At first I thought it was another party, a wild rout that had resolved itself into "hide-and-go-seek" or "sardines-in-the-box" with all the house thrown open to the game. But there wasn't a sound. Only wind in the trees, which blew the wires and made the lights go off and on again as if the house had winked into the darkness. As my taxi groaned away I saw Gatsby walking toward me across his lawn.`}
];

const SAMPLE_CHAPTERS_NEWS = [
  {title:'Front Page Today',content:`In a major development yesterday, leaders from around the world gathered to discuss pressing global issues. The summit, held in a secure location, brought together representatives from more than 150 nations, each bringing their perspective on climate action, economic cooperation, and international security.

Economic analysts noted significant movement in global markets this morning, with technology stocks leading gains following positive earnings reports from several sector giants. Investors appear cautiously optimistic, with many looking toward upcoming policy decisions that could shape the next quarter.

Meanwhile, on the local front, community organizations announced a series of new programs aimed at supporting families and improving neighborhood infrastructure. City officials praised the initiative, calling it a model for public-private collaboration.`},
  {title:'Business & Markets',content:`The stock market opened with modest gains today as investors digested the latest round of corporate earnings and economic data. Major indices climbed slightly in early trading, buoyed by strong performances from the technology and healthcare sectors.

Banking shares showed mixed results as analysts debated the impact of potential interest rate adjustments later this month. Economists suggest that policymakers face a delicate balancing act between controlling inflation and supporting continued economic growth.

In corporate news, merger talks between two major industry players were confirmed late yesterday, with insiders suggesting a deal could be finalized within weeks if regulatory approvals proceed smoothly.`},
  {title:'Culture & Opinion',content:`This week's cultural calendar brims with festivals, gallery openings, and theatrical premieres that promise to delight audiences of every persuasion. The national museum unveiled a landmark exhibition spanning three centuries of artistic innovation, drawing record crowds on its opening day.

Literary critics are hailing a newly discovered manuscript from one of the 20th century's most celebrated authors as a transformative addition to the canon. Scholars are already poring over the text, which offers unprecedented insight into the writer's creative process.

On the opinion pages, columnists engage in vigorous debate over the evolving role of technology in daily life, weighing the extraordinary benefits of innovation against legitimate concerns about privacy and human connection.`}
];

const SAMPLE_CHAPTERS_MAG = [
  {title:'Featured Story',content:`In a world where knowledge is power, the quest for understanding never truly ends. This month, our editors traveled across three continents to bring you stories that challenge, inspire, and illuminate. From remote research stations to bustling urban centers, we encountered individuals whose work is reshaping the boundaries of what we thought possible.

The feature article explores groundbreaking research that suggests our understanding of the natural world may be due for a fundamental reassessment. Scientists working across disciplines are uncovering patterns that redefine familiar categories, pointing toward a more integrated view of life, mind, and planet.

Photographers on assignment captured unforgettable images that anchor each narrative, reminding us that a single frame can speak volumes. The photo essay alone is worth the journey through this issue.`},
  {title:'Innovation Spotlight',content:`The pace of technological change shows no sign of slowing. In this special section, we profile the innovators behind emerging technologies that promise to transform healthcare, education, communication, and industry. What unites them is not only technical brilliance but a deep commitment to human-centered design.

Our cover story examines the next generation of computational tools that are quietly entering everyday applications. Early adopters report dramatic productivity gains, though thoughtful critics raise important questions about equity, access, and the preservation of human judgment.

We also look at sustainable advances being pioneered in materials science, with breakthroughs that could fundamentally alter how we build, manufacture, and power the economy of tomorrow.`},
  {title:'Lifestyle & Travel',content:`Seasoned travelers agree: the most unforgettable journeys are rarely the ones perfectly planned. This issue's travel section celebrates serendipity — from chance encounters in ancient marketplaces to hidden trails discovered by following a stray dog — while still offering practical guidance for long-haul preparation.

On the lifestyle front, wellness experts weigh in on the science of rest, challenging the cult of constant productivity with evidence about the creative power of genuine idleness. Sleep, daydreaming, and unstructured leisure may actually be the secret ingredients of lasting achievement.

And in the culinary feature, a celebrated chef shares seasonal recipes rooted in tradition but reimagined for modern kitchens, proving that simplicity and sophistication need not be opposites.`},
  {title:'Profiles & Ideas',content:`Every era has its quiet revolutionaries — the people whose patient work lays the foundation for what comes next. In this issue we profile five extraordinary individuals whose contributions are beginning to receive the recognition they deserve.

Our lead profile introduces an educator whose novel pedagogy has transformed outcomes for thousands of learners, proving that compassionate creativity combined with rigor can change lives at scale.

The ideas section tackles a question on many minds: what does responsible citizenship look like in an age of algorithmic mediation? Philosophers, technologists, and community organizers contribute perspectives that invite conversation rather than settle arguments.`}
];

/* ===================== STATE HELPERS ===================== */
const LS = {
  get(k,def){try{const v=localStorage.getItem(k);return v?JSON.parse(v):def}catch(e){return def}},
  set(k,v){localStorage.setItem(k,JSON.stringify(v))},
  del(k){localStorage.removeItem(k)}
};

const DEFAULT_STATE = {
  user:null,
  tempUser:null,
  borrowed:{},
  favorites:{},
  wishlist:{},
  readingProgress:{},
  readingHistory:[],
  notifications:DEFAULT_NOTIFICATIONS,
  streak:{current:0, longest:0, readingDays:{}, lastDate:null, totalMinutes:0, dailyGoal:30, todayMinutes:0, todayDone:false, xp:0, unlockedAch:{}},
  settings:{notifEmail:true, notifSms:false, darkMode:false, fontSize:16, readerTheme:'light', rememberLogin:false}
};

let state = structuredClone(DEFAULT_STATE);

function saveState(){LS.set('lms_state',state);}
function loadState(){
  const saved = LS.get('lms_state',null);
  if(saved) state = {...structuredClone(DEFAULT_STATE), ...saved,
    borrowed: {...DEFAULT_STATE.borrowed, ...(saved.borrowed||{})},
    favorites: {...DEFAULT_STATE.favorites, ...(saved.favorites||{})},
    wishlist: {...DEFAULT_STATE.wishlist, ...(saved.wishlist||{})},
    readingProgress: {...DEFAULT_STATE.readingProgress, ...(saved.readingProgress||{})},
    readingHistory: saved.readingHistory||[],
    notifications: saved.notifications && saved.notifications.length>0 ? saved.notifications : DEFAULT_NOTIFICATIONS,
    streak: {...DEFAULT_STATE.streak, ...(saved.streak||{}), unlockedAch: {...DEFAULT_STATE.streak.unlockedAch, ...((saved.streak||{}).unlockedAch||{})}},
    settings: {...DEFAULT_STATE.settings, ...(saved.settings||{})}
  };
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function todayStr() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function fmtDate(str){if(!str||str==='--')return str;const d=new Date(str);return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function ensureDailyFresh(){
  const today = todayStr();
  if(state.streak.lastDate && state.streak.lastDate !== today){
    state.streak.todayMinutes = 0;
    state.streak.todayDone = false;
    saveState();
  }
}

/* ===================== TOASTS & ALERTS ===================== */
function showToast(msg,type='info',duration=3200){
  const icons = {success:'fa-check-circle',error:'fa-exclamation-circle',warning:'fa-triangle-exclamation',info:'fa-circle-info'};
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<div class="toast-icon"><i class="fas ${icons[type]}"></i></div><div class="toast-text">${msg}</div>`;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(()=>{el.style.animation='toastOut .3s forwards';setTimeout(()=>el.remove(),300)},duration);
}
function showLoading(show){document.getElementById('loadingOverlay').style.display=show?'grid':'none'}
let confirmCb=null;
function showConfirm(title,msg,onOk,icon='question',danger=false){
  document.getElementById('confirmTitle').textContent=title;
  document.getElementById('confirmMsg').textContent=msg;
  const ic=document.getElementById('confirmIcon');
  const icons={question:'fa-question-circle',danger:'fa-exclamation-triangle',info:'fa-circle-info',success:'fa-check-circle'};
  ic.innerHTML=`<i class="fas ${icons[icon]||icons.question}"></i>`;
  ic.style.background=icon==='danger'||danger?'linear-gradient(135deg,#fee2e2,#fecaca)':'linear-gradient(135deg,#fef3c7,#fde68a)';
  ic.style.color=icon==='danger'||danger?'var(--danger)':'#92400e';
  document.getElementById('confirmOkBtn').className = danger?'btn-danger':'btn-primary';
  document.getElementById('confirmModal').classList.add('show');
  confirmCb=onOk;
}
function closeConfirmModal(ok,event){
  if(event && event.target!==event.currentTarget && ok===undefined) return;
  document.getElementById('confirmModal').classList.remove('show');
  if(ok && confirmCb){try{confirmCb()}catch(e){console.error(e)}confirmCb=null}
}

/* ===================== NAVIGATION ===================== */
const AUTH_PAGES = ['login','register','otp','forgotPassword'];
function navigate(page){
  AUTH_PAGES.forEach(p=>document.getElementById(p+'Page').style.display=p===page?'':'none');
  if(!AUTH_PAGES.includes(page) && document.getElementById('mainApp').style.display!=='none'){
    showPage(page);
  }
}

function showPage(page){
  document.querySelectorAll('.page').forEach(p=>p.style.display='none');
  const el=document.getElementById('page-'+page);
  if(el) el.style.display='block';
  document.querySelectorAll('.nav-item').forEach(n=>{
    n.classList.toggle('active',n.dataset.page===page);
  });
  closeSidebar();
  closeNotifDropdown();
  if(page==='dashboard')renderDashboard();
  if(page==='books')renderBooks();
  if(page==='newspapers')renderNewspapers();
  if(page==='magazines')renderMagazines();
  if(page==='mylibrary')renderMyLibrary(currentLibTab||'borrowed');
  if(page==='favorites')renderFavorites();
  if(page==='wishlist')renderWishlist();
  if(page==='history')renderHistory();
  if(page==='streak')renderStreak();
  if(page==='timing')renderTiming();
  if(page==='profile')renderProfile();
  if(page==='settings')renderSettings();
}

function toggleSidebar(){document.getElementById('sidebar').classList.toggle('show');document.querySelector('.sidebar-overlay').classList.toggle('show')}
function closeSidebar(){document.getElementById('sidebar').classList.remove('show');document.querySelector('.sidebar-overlay').classList.remove('show')}
function toggleMobileSearch(){
  // On mobile scroll to top and focus search (find the topbar search first hidden on mobile)
  const topbar = document.querySelector('.topbar');
  if(topbar){
    topbar.scrollIntoView({behavior:'smooth'});
    // temporarily show the search on mobile by toggling inline style
    const sb = topbar.querySelector('.search-bar');
    if(sb && window.innerWidth <= 900){
      sb.style.setProperty('display','flex','important');
      sb.style.setProperty('max-width','100%','important');
      setTimeout(()=>sb.querySelector('input')?.focus(),350);
    } else {
      sb?.querySelector('input')?.focus();
    }
  }
}

/* ===================== AUTH PASSWORD ===================== */
function togglePassword(id,btn){
  const inp=document.getElementById(id);
  inp.type=inp.type==='password'?'text':'password';
  btn.querySelector('i').className = inp.type==='password'?'fas fa-eye':'fas fa-eye-slash';
}
function checkStrength(v){
  let s=0;
  if(v.length>=6)s++;if(v.length>=10)s++;if(/[A-Z]/.test(v))s++;if(/[0-9]/.test(v))s++;if(/[^A-Za-z0-9]/.test(v))s++;
  const fill=document.getElementById('strengthFill');const txt=document.getElementById('strengthText');
  const colors=['#ef4444','#f59e0b','#eab308','#84cc16','#10b981'];
  const labels=['Weak','Fair','Okay','Good','Strong'];
  const idx=Math.max(0,Math.min(4,s-1));
  fill.style.width=[20,40,60,80,100][idx]+'%';
  fill.style.background=colors[idx];
  txt.textContent='Password strength: '+(v?labels[idx]:'');
  txt.style.color=colors[idx];
}

/* ===================== LOGIN/REGISTER/OTP ===================== */
let demoOTP = '';
let otpTimer = null, otpCountdown = 30;

function generateOTP() {
    demoOTP = Math.floor(100000 + Math.random() * 900000).toString();

    const otpDisplay = document.getElementById('demoOtpCode');

    if (otpDisplay) {
        otpDisplay.textContent = demoOTP;
    }

    console.log('New Demo OTP:', demoOTP);
}

document.addEventListener('DOMContentLoaded',()=>{
  loadState();
  ensureDailyFresh();
  applySettings();
  setupNav();
  setupForms();
  setupFilters();
  setupOTP();
  setupAvatar();
  setupGoalSelect();
  setupSettingsInputs();
  setupGlobalNotifListener();
  const demo = LS.get('lms_demo',null);
  if(!demo){
    LS.set('lms_demo',{name:'Demo User',email:'demo@libra.tech',phone:'+1 000 000 0000',password:'demo123',verified:true,memberId:'LMS-'+uid().toUpperCase(),avatar:null});
  }
  if(state.user && LS.get('lms_active',false)){
    showApp(true);
  } else if(state.user && state.settings.rememberLogin){
    showApp(true);
  } else {
    state.user=null;saveState();
    navigate('login');
  }
});

function setupNav(){
  document.querySelectorAll('.nav-item').forEach(n=>{
    n.addEventListener('click',e=>{e.preventDefault();showPage(n.dataset.page)});
  });
}
function setupForms(){
  document.getElementById('loginForm').addEventListener('submit',onLogin);
  document.getElementById('registerForm').addEventListener('submit',onRegister);
  document.getElementById('otpForm').addEventListener('submit',onVerifyOTP);

  document.getElementById('forgotEmailForm').addEventListener('submit',onForgotEmail);
  document.getElementById('forgotOtpForm').addEventListener('submit',onForgotOTP);
  document.getElementById('resetPasswordForm').addEventListener('submit',onResetPassword);
}
function setupOTP(){
  const boxes = document.querySelectorAll('.otp-box');
  boxes.forEach((b,i)=>{
    b.addEventListener('input',()=>{
      b.value=b.value.replace(/\D/g,'').slice(0,1);
      if(b.value){b.classList.add('filled');if(i<5)boxes[i+1].focus()}
      else b.classList.remove('filled');
    });
    b.addEventListener('keydown',e=>{
      if(e.key==='Backspace' && !b.value && i>0){boxes[i-1].focus();boxes[i-1].value='';boxes[i-1].classList.remove('filled')}
      if(e.key==='ArrowLeft' && i>0)boxes[i-1].focus();
      if(e.key==='ArrowRight' && i<5)boxes[i+1].focus();
    });
  });
  boxes[0].addEventListener('paste',e=>{
    e.preventDefault();
    const data=(e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,6);
    [...data].forEach((c,idx)=>{if(boxes[idx]){boxes[idx].value=c;boxes[idx].classList.add('filled')}});
    if(data.length===6)boxes[5].blur();
  });
}
function setupAvatar(){
  document.getElementById('avatarInput')?.addEventListener('change',e=>{
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=()=>{
      state.user.avatar=r.result;
      saveState();
      updateProfileUI();
      showToast('Profile picture updated!','success');
    };
    r.readAsDataURL(f);
  });
}
function setupGoalSelect(){
  document.getElementById('goalSelect')?.addEventListener('change',e=>{
    state.streak.dailyGoal=parseInt(e.target.value);saveState();renderStreak();renderDashboard();
    showToast('Daily reading goal updated','success');
  });
}
function setupFilters(){
  ['categoryFilter','statusFilter','sortFilter'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',renderBooks);
  });
  document.getElementById('bookSearch')?.addEventListener('input',renderBooks);
  document.getElementById('globalSearch')?.addEventListener('input',e=>{
    const active=document.querySelector('.nav-item.active')?.dataset.page;
    if(active==='books')renderBooks();
    else if(active==='newspapers')renderNewspapers();
    else if(active==='magazines')renderMagazines();
  });
  document.getElementById('globalSearch')?.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      const q=e.target.value.trim().toLowerCase();
      if(!q)return;
      const book=BOOKS_DATA.find(b=>(b.title+' '+b.author).toLowerCase().includes(q));
      if(book){showPage('books');setTimeout(()=>openBookModal(book.id),300);return}
      const mag=MAGAZINES_DATA.find(m=>m.title.toLowerCase().includes(q));
      if(mag){showPage('magazines');return}
      const news=NEWSPAPERS_DATA.find(n=>n.title.toLowerCase().includes(q));
      if(news){showPage('newspapers');return}
      showToast('No exact match — showing all results','info');
    }
  });
  ['newsCategoryFilter','newsSortFilter'].forEach(id=>document.getElementById(id)?.addEventListener('change',renderNewspapers));
  document.getElementById('newsSearch')?.addEventListener('input',renderNewspapers);
  ['magCategoryFilter','magSortFilter'].forEach(id=>document.getElementById(id)?.addEventListener('change',renderMagazines));
  document.getElementById('magSearch')?.addEventListener('input',renderMagazines);
}
function setupSettingsInputs(){
  ['setEmail','setSms','setDark','setFont','setReaderTheme'].forEach(id=>{
    const el=document.getElementById(id);
    if(!el)return;
    el.addEventListener('change',()=>{
      state.settings={
        notifEmail:document.getElementById('setEmail').checked,
        notifSms:document.getElementById('setSms').checked,
        darkMode:document.getElementById('setDark').checked,
        fontSize:parseInt(document.getElementById('setFont').value),
        readerTheme:document.getElementById('setReaderTheme').value,
        rememberLogin:state.settings.rememberLogin
      };
      saveState();applySettings();
    });
  });
}
function setupGlobalNotifListener(){
  document.addEventListener('click',e=>{
    const wrapper=document.querySelector('.notif-wrapper');
    const dd=document.getElementById('notifDropdown');
    if(wrapper && dd && !wrapper.contains(e.target)){
      dd.classList.remove('show');
    }
  });
}
function applySettings(){
  document.documentElement.dataset.theme = state.settings.darkMode?'dark':'light';
  document.getElementById('darkModeIcon').className = state.settings.darkMode?'fas fa-sun':'fas fa-moon';
  const sd = document.getElementById('setDark');if(sd)sd.checked=state.settings.darkMode;
  const se = document.getElementById('setEmail');if(se)se.checked=state.settings.notifEmail;
  const ss = document.getElementById('setSms');if(ss)ss.checked=state.settings.notifSms;
  const sf = document.getElementById('setFont');if(sf)sf.value=state.settings.fontSize;
  const sr = document.getElementById('setReaderTheme');if(sr)sr.value=state.settings.readerTheme;
  const rm = document.getElementById('rememberMe');if(rm)rm.checked=state.settings.rememberLogin;
}
function toggleDarkMode(){state.settings.darkMode=!state.settings.darkMode;saveState();applySettings();}

/* ===================== NOTIFICATIONS DROPDOWN ===================== */
function toggleNotifDropdown(){
  const dd=document.getElementById('notifDropdown');
  dd.classList.toggle('show');
  renderNotifList();
}
function closeNotifDropdown(){document.getElementById('notifDropdown')?.classList.remove('show')}
function pushNotification(text,icon='fa-circle-info',type='info',unread=true){
  const newN={id:uid(),text,icon,type,unread,time:'Just now'};
  state.notifications=[newN,...state.notifications].slice(0,30);
  saveState();
  updateNotifBadge();
  renderNotifList();
}
function clearAllNotifs(){
  state.notifications=[];saveState();updateNotifBadge();renderNotifList();
  showToast('All notifications cleared','info');
}
function updateNotifBadge(){
  const unread=state.notifications.filter(n=>n.unread).length;
  const dot=document.getElementById('notifCountDot');
  if(dot){dot.textContent=unread;dot.style.display=unread>0?'grid':'none'}
}
function renderNotifList(){
  const list=document.getElementById('notifList');
  updateNotifBadge();
  if(!list)return;
  if(state.notifications.length===0){
    list.innerHTML=`<div class="notif-empty"><i class="fas fa-bell-slash" style="font-size:32px;margin-bottom:10px;opacity:.5"></i><div>You're all caught up!</div></div>`;
    return;
  }
  list.innerHTML=state.notifications.slice(0,12).map(n=>`
    <div class="notif-item ${n.unread?'unread':''}" onclick="this.classList.remove('unread');state.notifications.find(x=>x.id==='${n.id}').unread=false;saveState();updateNotifBadge()">
      <div class="notif-icon ${n.type}"><i class="fas ${n.icon}"></i></div>
      <div class="notif-content">
        <div class="notif-text">${n.text}</div>
        <div class="notif-time">${n.time||'Just now'}</div>
      </div>
    </div>
  `).join('');
}

/* ===================== FORGOT PASSWORD ===================== */

let forgotOTP = '';
let forgotUserEmail = '';

function showForgotPassword(event){
    if(event) event.preventDefault();

    document.getElementById('forgotEmailStep').style.display = 'block';
    document.getElementById('forgotOtpStep').style.display = 'none';
    document.getElementById('forgotPasswordStep').style.display = 'none';

    document.getElementById('forgotEmail').value = '';

    navigate('forgotPassword');
}


function onForgotEmail(e){
    e.preventDefault();

    const email = document
        .getElementById('forgotEmail')
        .value
        .trim()
        .toLowerCase();

    const demo = LS.get('lms_demo', null);
    const savedUsers = LS.get('lms_users', []);

    let user = null;

    if(demo && demo.email === email){
        user = demo;
    }

    if(!user){
        user = savedUsers.find(u => u.email === email);
    }

    if(!user){
        showToast('No account found with this email','error');
        return;
    }

    forgotUserEmail = email;

    /* Generate a NEW random OTP every time */
    forgotOTP = Math.floor(
        100000 + Math.random() * 900000
    ).toString();

    document.getElementById('forgotOtpEmail').textContent = email;
    document.getElementById('forgotDemoOtp').textContent = forgotOTP;

    document.getElementById('forgotEmailStep').style.display = 'none';
    document.getElementById('forgotOtpStep').style.display = 'block';

    showToast('OTP generated successfully','success');

    document.querySelector('.forgot-otp-box')?.focus();
}


function onForgotOTP(e){
    e.preventDefault();

    const boxes = document.querySelectorAll('.forgot-otp-box');

    const code = [...boxes]
        .map(box => box.value)
        .join('');

    if(code.length !== 6){
        showToast('Please enter all 6 digits','warning');
        return;
    }

    if(code !== forgotOTP){
        showToast('Invalid OTP','error');
        return;
    }

    document.getElementById('forgotOtpStep').style.display = 'none';
    document.getElementById('forgotPasswordStep').style.display = 'block';

    showToast('OTP verified successfully','success');
}


function onResetPassword(e){
    e.preventDefault();

    const newPassword =
        document.getElementById('newPassword').value;

    const confirmPassword =
        document.getElementById('confirmNewPassword').value;

    if(newPassword.length < 6){
        showToast(
            'Password must be at least 6 characters',
            'warning'
        );
        return;
    }

    if(newPassword !== confirmPassword){
        showToast(
            'Passwords do not match',
            'error'
        );
        return;
    }

    const demo = LS.get('lms_demo', null);
    const savedUsers = LS.get('lms_users', []);

    let updated = false;

    /* Update Demo User */
    if(demo && demo.email === forgotUserEmail){
        demo.password = newPassword;
        LS.set('lms_demo', demo);
        updated = true;
    }

    /* Update Registered User */
    const index = savedUsers.findIndex(
        u => u.email === forgotUserEmail
    );

    if(index >= 0){
        savedUsers[index].password = newPassword;
        LS.set('lms_users', savedUsers);
        updated = true;
    }

    if(!updated){
        showToast('Unable to reset password','error');
        return;
    }

    showToast(
        'Password reset successfully! Please login.',
        'success'
    );

    /* Clear reset data */
    forgotOTP = '';
    forgotUserEmail = '';

    document.getElementById('newPassword').value = '';
    document.getElementById('confirmNewPassword').value = '';

    setTimeout(() => {
        navigate('login');
    }, 1200);
}

/* ===================== LOGIN / REGISTER ===================== */
function onLogin(e){
  e.preventDefault();
  showLoading(true);
  const email=document.getElementById('loginEmail').value.trim().toLowerCase();
  const password=document.getElementById('loginPassword').value;
  const remember=document.getElementById('rememberMe').checked;
  setTimeout(()=>{
    showLoading(false);
    const demo = LS.get('lms_demo',null);
    const savedUsers = LS.get('lms_users',[]);
    let user=null;
    if(demo && demo.email===email && demo.password===password) user=demo;
    if(!user){const u=savedUsers.find(x=>x.email===email && x.password===password);if(u)user=u}
    if(!user){showToast('Invalid email or password','error');return}
    if(!user.verified){showToast('Please verify your account first','warning');state.tempUser=user;saveState();document.getElementById('otpEmailDisplay').textContent=email;generateOTP();startOtpCountdown();navigate('otp');return}
    state.user=user;state.settings.rememberLogin=remember;saveState();
    LS.set('lms_active',true);
    showToast(`Welcome back, ${user.name.split(' ')[0]}! 🎉`,'success');
    showApp();
  },600);
}

function onRegister(e){
  e.preventDefault();
  const name=document.getElementById('regName').value.trim();
  const email=document.getElementById('regEmail').value.trim().toLowerCase();
  const phone=document.getElementById('regPhone').value.trim();
  const password=document.getElementById('regPassword').value;
  const cpass=document.getElementById('regConfirmPass').value;
  if(password!==cpass){showToast('Passwords do not match','error');return}
  if(password.length<6){showToast('Password must be at least 6 characters','error');return}
  if(name.length<2){showToast('Please enter your full name','warning');return}
  const savedUsers = LS.get('lms_users',[]);
  if(savedUsers.some(u=>u.email===email)){showToast('Email already registered','error');return}
  const newUser={name,email,phone,password,verified:false,memberId:'LMS-'+uid().toUpperCase(),avatar:null};
  state.tempUser=newUser;saveState();
  showToast('Account created! Please verify with OTP','success');
  document.getElementById('otpEmailDisplay').textContent=email;
  generateOTP();
  startOtpCountdown();
  navigate('otp');
}

function startOtpCountdown(){
  otpCountdown=30;
  const timer=document.getElementById('otpTimer'), resend=document.getElementById('resendBtn');
  resend.disabled=true;
  clearInterval(otpTimer);
  otpTimer=setInterval(()=>{
    otpCountdown--;
    timer.textContent=`Resend OTP in ${otpCountdown}s`;
    if(otpCountdown<=0){clearInterval(otpTimer);timer.textContent='';resend.disabled=false}
  },1000);
  document.querySelectorAll('.otp-box').forEach(b=>{b.value='';b.classList.remove('filled')});
  setTimeout(()=>document.querySelector('.otp-box')?.focus(),200);
}
function resendOtp(){
  generateOTP();
  showToast(`A new OTP has been sent. Demo: ${demoOTP}`,'info');
  startOtpCountdown();
}
function onVerifyOTP(e){
  e.preventDefault();
  const code = [...document.querySelectorAll('.otp-box')].map(b=>b.value).join('');
  if(code.length<6){showToast('Please enter all 6 digits','warning');return}
  showLoading(true);
  setTimeout(()=>{
    showLoading(false);
    if(code===demoOTP){
      const temp=state.tempUser;
      if(temp){
        temp.verified=true;
        const savedUsers = LS.get('lms_users',[]);
        const idx=savedUsers.findIndex(u=>u.email===temp.email);
        if(idx>=0)savedUsers[idx]=temp;else savedUsers.push(temp);
        LS.set('lms_users',savedUsers);
        state.user=temp;state.tempUser=null;state.settings.rememberLogin=true;saveState();
        LS.set('lms_active',true);
        pushNotification(`Welcome to LibraTech, ${temp.name.split(' ')[0]}! 🎉`,'fa-star','success',true);
      }
      showToast('✅ Account verified successfully!','success');
      showApp();
    } else {
      showToast('Invalid OTP. Hint: try '+demoOTP,'error');
    }
  },600);
}

function logout(){
  showConfirm('Logout','Are you sure you want to logout?',()=>{
    state.user=null;saveState();
    LS.del('lms_active');
    document.getElementById('mainApp').style.display='none';
    showToast('Logged out successfully','info');
    navigate('login');
  },'info');
}
function showApp(silent=false){
  document.getElementById('loginPage').style.display='none';
  document.getElementById('registerPage').style.display='none';
  document.getElementById('otpPage').style.display='none';
  document.getElementById('mainApp').style.display='grid';
  clearInterval(otpTimer);
  updateProfileUI();
  populateCategories();
  if(!silent){
    const hour=new Date().getHours();
    const greet = hour<12?'Good Morning':hour<18?'Good Afternoon':'Good Evening';
    const n = state.user.name.split(' ')[0];
    document.getElementById('welcomeText').textContent=`${greet}, ${n}!`;
  }
  showPage('dashboard');
  checkLibraryStatus();
  updateNotifBadge();
  setInterval(checkLibraryStatus,60000);
}

function populateCategories(){
  const sel=document.getElementById('categoryFilter');
  if(!sel || sel.options.length>1)return;
  CATEGORIES.forEach(c=>{
    const o=document.createElement('option');o.value=c;o.textContent=c;sel.appendChild(o);
  });
}

/* ===================== PROFILE UI ===================== */
function updateProfileUI(){
  const u=state.user;if(!u)return;
  const initials = u.name.split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
  ['sidebarAvatar','profileAvatar','profileAvatarMed'].forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    el.style.backgroundImage=u.avatar?`url("${u.avatar}")`:'';
    el.textContent=u.avatar?'':initials;
  });
  document.getElementById('sidebarName').textContent=u.name;
  document.getElementById('sidebarEmail').textContent=u.email;
  const pid=document.getElementById('profileName');if(pid)pid.textContent=u.name;
  const pe=document.getElementById('profileEmail');if(pe)pe.textContent=u.email;
  const pp=document.getElementById('profilePhone');if(pp)pp.textContent=u.phone||'--';
  const pm=document.getElementById('profileMemberId');if(pm)pm.textContent=u.memberId;
}

/* ===================== LIBRARY STATUS — 24/7 ALWAYS OPEN ===================== */
function checkLibraryStatus(){
  // Always open as per requirements
  document.querySelectorAll('#libStatusDot, #sideLibDot, #timingDot').forEach(el=>{
    if(!el)return;el.className='status-indicator';
  });
  const ls=document.getElementById('libStatusText');
  if(ls){
    ls.innerHTML=`<span style="color:var(--success)">🟢 Open 24/7</span>`;
    ls.style.color='var(--success)';
  }
  const sl=document.getElementById('sideLibText');if(sl)sl.innerHTML='<span style="color:var(--success);font-weight:700">🟢 Open 24/7</span>';
  const th=document.getElementById('timingHeader');if(th){th.textContent='🟢 Library is Always Open'}
  const ts=document.getElementById('timingSub');if(ts){ts.textContent='Open 24 Hours · 7 Days a Week — Every single day of the year'}
  // Update hours card too
  const hc=document.querySelector('.lib-hours-card .hours-status');
  if(hc){hc.innerHTML=`<span class="status-indicator"></span><span style="color:var(--success);font-weight:700">🟢 Open 24/7</span>`}
  const hl=document.querySelector('.lib-hours-card .hours-list');
  if(hl){
    hl.innerHTML=`
      <div><span>Monday - Sunday</span><span style="color:var(--success);font-weight:600">Open 24 Hours</span></div>
      <div><span>All Holidays</span><span style="color:var(--success);font-weight:600">Open 24/7</span></div>
      <div><span>365 Days / Year</span><span style="color:var(--success);font-weight:600">Always Open</span></div>
    `;
  }
  // Update timing table
  const trs=document.querySelectorAll('.timing-row:not(.head)');
  if(trs.length){
    trs.forEach(r=>{
      const spans=r.querySelectorAll('span');
      if(spans.length>=3 && !r.classList.contains('closed-row')){
        spans[1].textContent='Open 24 Hours';
        spans[2].innerHTML='<span style="color:var(--success);font-weight:700">🟢 Open 24/7</span>';
      } else if(r.classList.contains('closed-row')){
        r.classList.remove('closed-row');
        spans[1].textContent='Open 24 Hours';
        spans[2].innerHTML='<span style="color:var(--success);font-weight:700">🟢 Open 24/7</span>';
      }
    });
  }
}

/* ===================== DASHBOARD ===================== */
function renderDashboard(){
  const total = BOOKS_DATA.length;
  const avail = BOOKS_DATA.filter(b=>!isBorrowed(b.id)).length;
  const avg = (BOOKS_DATA.reduce((s,b)=>s+b.rating,0)/total).toFixed(1);
  const myBorrowed = Object.keys(state.borrowed).filter(k=>!state.borrowed[k].returned).length;
  document.getElementById('statTotalBooks').textContent=total;
  document.getElementById('statAvailable').textContent=avail;
  document.getElementById('statRating').textContent=avg;
  document.getElementById('statBorrowed').textContent=myBorrowed;
  const featured = [...BOOKS_DATA].sort((a,b)=>b.rating-a.rating).slice(0,4);
  renderCardsGrid(featured,'featuredBooks',false);
  const crIds = Object.keys(state.readingProgress).filter(k=>state.readingProgress[k].chapter>0);
  const crList = crIds.map(id=>getItem(id)).filter(Boolean);
  const crGrid=document.getElementById('continueReadingGrid');
  const crSec=document.getElementById('continueReadingSec');
  if(crList.length){
    crSec.style.display='';
    renderCardsGrid(crList.slice(0,4),'continueReadingGrid',true);
  } else {
    crSec.style.display='none';
  }
  const recent = Object.entries(state.borrowed).filter(([k,v])=>!v.returned).sort((a,b)=>b[1].date.localeCompare(a[1].date)).slice(0,4).map(([id])=>getItem(id)).filter(Boolean);
  renderCardsGrid(recent.length?recent:[...BOOKS_DATA].sort(()=>Math.random()-0.5).slice(0,4),'recentlyBorrowedGrid',false);
  const popular = [...BOOKS_DATA].sort((a,b)=>b.rating-a.rating).slice(2,6);
  renderCardsGrid(popular,'popularBooksGrid',false);
  updateSideStreak();
  updateGoalCard();
  updateXPCard();
  const sb=document.getElementById('streakBadge');if(sb)sb.textContent=`🔥${state.streak.current}`;
}

function updateSideStreak(){
  document.getElementById('sideStreakDays').textContent=state.streak.current;
  const wk=document.getElementById('sideStreakWeek');if(!wk)return;
  const now=new Date();
  const dayMap=['S','M','T','W','T','F','S'];
  let html='';
  for(let i=6;i>=0;i--){
    const d=new Date(now);
    d.setDate(now.getDate()-i);

    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const done=state.streak.readingDays[k]?1:0;

    html+=`<div class="swd ${done?'done':''}">${dayMap[d.getDay()]}</div>`;
}
  wk.innerHTML=html;
}
function updateGoalCard(){
  const goal=state.streak.dailyGoal;const min=state.streak.todayMinutes;const pct=Math.min(100,Math.round(min/goal*100));
  const circ=2*Math.PI*52;
  ['goalProgress','goalProgress2'].forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    el.style.strokeDashoffset = (circ - (circ*pct/100)).toString();
  });
  document.getElementById('goalMin').textContent=min;
  document.getElementById('goalText').textContent=`of ${goal} min goal`;
  const gm2=document.getElementById('goalMin2');if(gm2)gm2.textContent=min;
  const gt2=document.getElementById('goalText2');if(gt2)gt2.textContent=`of ${goal} min goal`;
  const gs=document.getElementById('goalSelect');if(gs)gs.value=goal;
}
function updateXPCard(){
  const xp=state.streak.xp;const level=Math.floor(xp/500)+1;const cur=xp%500;const pct=cur/5;
  ['xpTotal','xpTotal2'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=xp+' XP'});
  ['xpFill','xpFill2'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.width=pct+'%'});
  ['xpLevel','xpLevel2'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=level});
  ['xpNext','xpNext2'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=500-cur});
}

/* ===================== BORROW / FAV / WISHLIST HELPERS ===================== */
function isBorrowed(id){return state.borrowed[id] && !state.borrowed[id].returned}
function isFavorite(id){return !!state.favorites[id]}
function isWishlisted(id){return !!state.wishlist[id]}
function getItem(id){return ALL_ITEMS.find(x=>x.id===id)}

/* ===================== DUE DATE ===================== */

function getDueDate(days = 14) {
    const date = new Date();
    date.setDate(date.getDate() + days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function toggleBorrow(id){
  const it=getItem(id);
  if(isBorrowed(id)){
    state.borrowed[id].returned=true;saveState();
    showToast(`📚 "${it?.title||'Book'}" returned successfully`,'success');
    pushNotification(`You returned "${it?.title||'book'}"`,'fa-undo','',false);

  } else {
    state.borrowed[id] = {
    date: todayStr(),
    dueDate: getDueDate(14),
    returned: false
};

saveState();

    showToast(`✅ "${it?.title||'Book'}" borrowed! Due in 14 days`,'success');
    pushNotification(`🎉 Borrowed: "${it?.title||'book'}" — enjoy reading!`,'fa-book-open','success',true);
  }
  refreshCurrent();
}
function toggleFavorite(id){
  const it=getItem(id);
  if(isFavorite(id)){delete state.favorites[id];saveState();showToast(`Removed "${it?.title||'item'}" from favorites`,'info')}
  else{state.favorites[id]=true;saveState();showToast(`❤️ "${it?.title||'Item'}" added to favorites!`,'success');pushNotification(`❤️ Added "${it?.title||'item'}" to favorites`,'fa-heart','success',false);}
  refreshCurrent();
}
function toggleWishlist(id){
  const it=getItem(id);
  if(isWishlisted(id)){delete state.wishlist[id];saveState();showToast(`Removed from wishlist`,'info')}
  else{state.wishlist[id]=true;saveState();showToast(`🔖 "${it?.title||'Item'}" added to wishlist!`,'success');pushNotification(`🔖 Added "${it?.title||'item'}" to wishlist`,'fa-bookmark','',false);}
  refreshCurrent();
}
function refreshCurrent(){
  const active=document.querySelector('.nav-item.active')?.dataset.page;
  if(active)showPage(active);
}

/* ===================== CARD RENDERING ===================== */
async function renderCardsGrid(items, targetId, showProgress = false) {
    const target = document.getElementById(targetId);
    if (!target) return;

    if (!items.length) {
        target.innerHTML = '';
        return;
    }

    target.innerHTML = items.map(i => cardHTML(i, showProgress)).join('');

    for (const item of items) {
    item.coverUrl = await getBookCover(item.title, item.author);
}
    target.innerHTML = items.map(i => cardHTML(i, showProgress)).join('');
}
function coverContentHTML(item){

  if (item.coverUrl) {
    return `
        <img
            src="${item.coverUrl}"
            alt="${item.title}"
            style="width:100%;height:100%;object-fit:cover;display:block;"
            onerror="this.style.display='none';"
        />
    `;
}

  const icon=item.coverIcon||'fa-book';
  const initials = (item.title||'').split(' ').map(s=>s[0]).slice(0,2).join('');
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:10px;z-index:1;text-shadow:0 2px 8px rgba(0,0,0,.4)">
    <div style="width:54px;height:54px;border-radius:14px;background:rgba(255,255,255,.18);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.25);display:grid;place-items:center">
      <i class="fas ${icon} fa-lg"></i>
    </div>
    <div style="font-size:14px;line-height:1.3;max-width:92%;word-break:break-word">${item.title}</div>
  </div>`;
}
function cardHTML(item,showProgress){
  const borrowed = isBorrowed(item.id);
  const borrowInfo = state.borrowed?.[item.id];
  const dueDate = borrowInfo?.dueDate
    ? new Date(borrowInfo.dueDate)
    : null;

const today = new Date();
today.setHours(0,0,0,0);

const due = dueDate ? new Date(dueDate) : null;
if(due) due.setHours(0,0,0,0);

const daysLeft = due
    ? Math.ceil((due - today) / (1000 * 60 * 60 * 24))
    : null;
  const fav = isFavorite(item.id);

  const finePerDay = 5;
let fineAmount = 0;
let overdueDays = 0;

if (borrowed && borrowInfo?.dueDate && !borrowInfo.returned) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(borrowInfo.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    overdueDays = Math.max(
        0,
        Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24))
    );

    fineAmount = overdueDays * finePerDay;
}

  const wl = isWishlisted(item.id);
  const type = item.id.startsWith('n')?'Newspaper':item.id.startsWith('m')?'Magazine':'Book';
  const progress = state.readingProgress[item.id];
  const chapters = item.chapters||5;
  const progPct = progress ? Math.min(100,Math.round(((progress.chapter-1)/Math.max(1,chapters-1))*100)) : 0;
  return `<div class="book-card">
    <div class="book-cover ${item.coverClass}">
      <button class="wl-btn ${wl?'active':''}" onclick="event.stopPropagation();toggleWishlist('${item.id}')" title="${wl?'Remove from Wishlist':'Add to Wishlist'}"><i class="fas fa-bookmark"></i></button>
      <button class="fav-btn ${fav?'active':''}" onclick="event.stopPropagation();toggleFavorite('${item.id}')" title="${fav?'Remove from Favorites':'Add to Favorites'}"><i class="fas fa-heart"></i></button>
      <span class="book-status-pill ${borrowed?'borrowed':'available'}">${borrowed?'Borrowed':'Available'}</span>
      ${coverContentHTML(item)}
    </div>
    <div class="book-body">
      <div class="book-title" onclick="openBookModal('${item.id}')" style="cursor:pointer">${item.title}</div>
      <div class="book-author">${item.author||item.publisher||type}</div>
      <span class="book-cat">${item.category}</span>
      <div class="book-rating"><i class="fas fa-star"></i>${item.rating.toFixed(1)}</div>

      ${borrowed && dueDate ? `
<div class="due-date-info">
    <i class="fas fa-calendar-alt"></i>
    <span>
        Due: ${due.toLocaleDateString('en-IN', {
            day:'2-digit',
            month:'short',
            year:'numeric'
        })}
    </span>
    <strong>
        ${daysLeft < 0
            ? `${Math.abs(daysLeft)} days overdue`
            : daysLeft === 0
                ? 'Due today'
                : `${daysLeft} days left`
        }
    </strong>
</div>
` : ''}

      ${borrowed && fineAmount > 0 ? `
<div class="fine-info overdue">
    <i class="fas fa-exclamation-triangle"></i>
    <span>Fine</span>
    <strong>₹${fineAmount}</strong>
</div>
` : ''}

      <div class="book-actions">
        ${borrowed
          ? `<button class="action-return" onclick="toggleBorrow('${item.id}')"><i class="fas fa-undo"></i> Return</button>`
          : `<button class="action-borrow" onclick="toggleBorrow('${item.id}')"><i class="fas fa-hand-holding"></i> Borrow</button>`}
        <button class="action-read" onclick="openReader('${item.id}')"><i class="fas fa-book-open"></i> Read</button>
      </div>
    </div>
    ${(showProgress || progPct>0) ? `<div class="book-progress">
      <div class="book-progress-top"><span>${progPct>0?'Reading':'Not Started'}</span><span>${progPct}%</span></div>
      <div class="book-progress-bar"><div class="book-progress-fill" style="width:${progPct}%"></div></div>
    </div>`:''}
  </div>`;
}

/* ===================== BOOKS (with filters/sort) ===================== */
function renderBooks(){
  const cf=document.getElementById('categoryFilter')?.value||'';
  const sf=document.getElementById('statusFilter')?.value||'';
  const so=document.getElementById('sortFilter')?.value||'rating';
  const q=(document.getElementById('bookSearch')?.value||document.getElementById('globalSearch')?.value||'').trim().toLowerCase();
  let items = [...BOOKS_DATA];
  if(cf)items=items.filter(b=>b.category===cf);
  if(sf==='available')items=items.filter(b=>!isBorrowed(b.id));
  if(sf==='borrowed')items=items.filter(b=>isBorrowed(b.id));
  if(q)items=items.filter(b=>(b.title+' '+b.author+' '+b.category+' '+b.year).toLowerCase().includes(q));
  if(so==='rating')items.sort((a,b)=>b.rating-a.rating);
  if(so==='title-az')items.sort((a,b)=>a.title.localeCompare(b.title));
  if(so==='title-za')items.sort((a,b)=>b.title.localeCompare(a.title));
  document.getElementById('booksCount').textContent=items.length;
  renderCardsGrid(items,'booksGrid',true);
  document.getElementById('booksEmpty').style.display=items.length?'none':'flex';
}

/* ===================== NEWSPAPERS ===================== */
function renderNewspapers(){
  const cf=document.getElementById('newsCategoryFilter')?.value||'';
  const so=document.getElementById('newsSortFilter')?.value||'rating';
  const q=(document.getElementById('newsSearch')?.value||document.getElementById('globalSearch')?.value||'').trim().toLowerCase();
  let items=[...NEWSPAPERS_DATA];
  if(cf)items=items.filter(n=>n.category===cf);
  if(q)items=items.filter(n=>(n.title+' '+n.category+' '+(n.publisher||'')).toLowerCase().includes(q));
  if(so==='rating')items.sort((a,b)=>b.rating-a.rating);
  if(so==='title-az')items.sort((a,b)=>a.title.localeCompare(b.title));
  if(so==='title-za')items.sort((a,b)=>b.title.localeCompare(a.title));
  document.getElementById('newspapersCount').textContent=items.length;
  renderCardsGrid(items,'newspapersGrid',false);
  document.getElementById('newspapersEmpty').style.display=items.length?'none':'flex';
}

/* ===================== MAGAZINES ===================== */
function renderMagazines(){
  const cf=document.getElementById('magCategoryFilter')?.value||'';
  const so=document.getElementById('magSortFilter')?.value||'rating';
  const q=(document.getElementById('magSearch')?.value||document.getElementById('globalSearch')?.value||'').trim().toLowerCase();
  let items=[...MAGAZINES_DATA];
  if(cf)items=items.filter(m=>m.category===cf);
  if(q)items=items.filter(m=>(m.title+' '+m.category+' '+(m.publisher||'')).toLowerCase().includes(q));
  if(so==='rating')items.sort((a,b)=>b.rating-a.rating);
  if(so==='title-az')items.sort((a,b)=>a.title.localeCompare(b.title));
  if(so==='title-za')items.sort((a,b)=>b.title.localeCompare(a.title));
  document.getElementById('magazinesCount').textContent=items.length;
  renderCardsGrid(items,'magazinesGrid',false);
  document.getElementById('magazinesEmpty').style.display=items.length?'none':'flex';
}

/* ===================== MY LIBRARY / FAVORITES / WISHLIST / HISTORY ===================== */
let currentLibTab='borrowed';
function switchLibTab(btn){
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  currentLibTab=btn.dataset.tab;
  renderMyLibrary(currentLibTab);
}
function renderMyLibrary(tab){
  currentLibTab=tab;
  let items=[];
  if(tab==='borrowed'){items=Object.entries(state.borrowed).filter(([k,v])=>!v.returned).map(([id])=>getItem(id)).filter(Boolean)}
  if(tab==='reading'){items=Object.keys(state.readingProgress).filter(k=>state.readingProgress[k].chapter>0).map(id=>getItem(id)).filter(Boolean)}
  if(tab==='completed'){items=Object.keys(state.readingProgress).filter(id=>{const p=state.readingProgress[id];const it=getItem(id);return it && p.chapter>=it.chapters}).map(id=>getItem(id)).filter(Boolean)}
  if(tab==='favorites'){items=Object.keys(state.favorites).map(id=>getItem(id)).filter(Boolean)}
  if(tab==='wishlist'){items=Object.keys(state.wishlist).map(id=>getItem(id)).filter(Boolean)}
  renderCardsGrid(items,'myLibraryGrid',true);
  const empty=document.getElementById('myLibraryEmpty');
  const emptyMsgs={borrowed:['fa-shelf-empty','Empty Shelf','Start borrowing books to build your library!'],reading:['fa-book-open-reader','Nothing In Progress','Open a book to start reading — your progress will show here!'],completed:['fa-check-circle','No Completed Books','Finish at least one book to see it here!'],favorites:['fa-heart','No Favorites Yet','Click the heart icon on any book to save it here.'],wishlist:['fa-bookmark','Wishlist is Empty','Explore the library and save items you want to read later!']};
  const m=emptyMsgs[tab]||emptyMsgs.borrowed;
  if(empty){
    empty.innerHTML=`<i class="fas ${m[0]}"></i><h3>${m[1]}</h3><p>${m[2]}</p>`;
    empty.style.display=items.length?'none':'flex';
  }
}
function renderFavorites(){
  const items=Object.keys(state.favorites).map(id=>getItem(id)).filter(Boolean);
  renderCardsGrid(items,'favoritesGrid',true);
  document.getElementById('favoritesEmpty').style.display=items.length?'none':'flex';
}
function renderWishlist(){
  const items=Object.keys(state.wishlist).map(id=>getItem(id)).filter(Boolean);
  renderCardsGrid(items,'wishlistGrid',true);
  document.getElementById('wishlistEmpty').style.display=items.length?'none':'flex';
}
function renderHistory(){
  const hist=[...state.readingHistory].sort((a,b)=>b.date.localeCompare(a.date));
  const target=document.getElementById('historyList');
  const empty=document.getElementById('historyEmpty');
  if(!target)return;
  if(hist.length===0){target.innerHTML='';empty.style.display='flex';return}
  empty.style.display='none';
  target.innerHTML=hist.map(h=>{
    const it=getItem(h.id);const c=it?.coverClass||'c1';
    const initials = (h.title||'?').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
    return `<div class="history-item" ${it?`onclick="openBookModal('${it.id}')" style="cursor:pointer"`:''}>
      <div class="history-thumb ${c}">${initials}</div>
      <div class="history-info">
        <div class="history-title">${h.title}</div>
        <div class="history-type">${h.type||'Book'} • Read ${fmtDate(h.date)}</div>
      </div>
      <div class="history-meta">
        <div class="history-date">${fmtDate(h.date)}</div>
        <div class="history-minutes"><i class="fas fa-clock"></i> ${h.minutes||0} min</div>
      </div>
    </div>`;
  }).join('');
}

/* ===================== SHARE FUNCTIONALITY ===================== */
function shareItem(id){
  const it=getItem(id);if(!it)return;
  const text=`Check out "${it.title}" ${it.author?'by '+it.author:''} on LibraTech!`;
  if(navigator.share){
    navigator.share({title:it.title,text:text}).catch(()=>{});
    showToast('Shared successfully!','success');
  } else {
    const fakeLink=encodeURIComponent(`${text}\n\nLibraTech — Your Premium Digital Library`);
    showToast('Link prepared! Share text copied (demo).','success');
    // Simple copy fallback
    try{
      navigator.clipboard?.writeText(text);
      showToast('Share text copied to clipboard!','success');
    }catch(e){
      showToast('Share ready — use the text: '+text,'info',5000);
    }
  }
  pushNotification(`Shared "${it.title}"`,'fa-share','',false);
}

/* ===================== BOOK MODAL — ENHANCED ===================== */
function openBookModal(id){
  const b=getItem(id);if(!b)return;
  const borrowed=isBorrowed(id);const fav=isFavorite(id);const wl=isWishlisted(id);
  const type = b.id.startsWith('n')?'Newspaper':b.id.startsWith('m')?'Magazine':'Book';
  const subTypeLine1 = b.author?`by <strong>${b.author}</strong>`:`Published by <strong>${b.publisher||type}</strong>`;
  const subTypeLine2 = b.date?`${b.date}${b.issue?` · Issue #${b.issue}`:''}`:'';
  const prog = state.readingProgress[id]?.chapter||0;
  const chapters=b.chapters||5;
  const extraStats = b.year && b.pages && b.language ? `
    <div class="bm-stat"><div class="bm-stat-val">${b.year}</div><div class="bm-stat-lbl">Year</div></div>
    <div class="bm-stat"><div class="bm-stat-val">${b.pages}</div><div class="bm-stat-lbl">Pages</div></div>
    <div class="bm-stat"><div class="bm-stat-val">${b.language||'EN'}</div><div class="bm-stat-lbl">Lang</div></div>
  ` : `
    <div class="bm-stat"><div class="bm-stat-val">${b.date||'Latest'}</div><div class="bm-stat-lbl">Edition</div></div>
    <div class="bm-stat"><div class="bm-stat-val">${b.pages||'N/A'}</div><div class="bm-stat-lbl">Pages</div></div>
    <div class="bm-stat"><div class="bm-stat-val">${b.issue||'N/A'}</div><div class="bm-stat-lbl">Issue</div></div>
  `;
  const headlines = b.headlines && b.headlines.length ? `
    <div style="margin-bottom:18px;padding:14px;background:var(--bg2);border-radius:10px">
      <div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--primary)">📰 Today's Headlines</div>
      <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px">
        ${b.headlines.map(h=>`<li style="font-size:13px;color:var(--text2);display:flex;gap:8px;align-items:flex-start"><i class="fas fa-angle-right" style="color:var(--primary);margin-top:3px"></i><span>${h}</span></li>`).join('')}
      </ul>
    </div>
  `:'';
  const readingTime = b.pages ? `≈ ${Math.max(2,Math.round(b.pages/40))} hr read` : '';
  document.getElementById('bookModalBody').innerHTML=`
    <div class="bm-cover ${b.coverClass}" style="position:relative;overflow:hidden">${coverContentHTML(b)}
      ${readingTime?`<div style="position:absolute;bottom:10px;left:10px;padding:5px 10px;border-radius:14px;background:rgba(0,0,0,.5);backdrop-filter:blur(6px);font-size:11px;font-weight:600"><i class="fas fa-clock" style="margin-right:5px"></i>${readingTime}</div>`:''}
    </div>
    <div class="bm-info">
      <div class="bm-title">${b.title}</div>
      <div class="bm-author">${subTypeLine1} ${subTypeLine2?`· ${subTypeLine2}`:''}</div>
      <div class="bm-meta">
        <span class="book-cat">${b.category}</span>
        <span class="book-cat" style="background:var(--grad-gold);color:#78350f"><i class="fas fa-star"></i> ${b.rating.toFixed(1)}</span>
        <span class="book-status-pill ${borrowed?'borrowed':'available'}" style="position:static">${borrowed?'Borrowed':'Available'}</span>
      </div>
      <p class="bm-desc">${b.description}</p>
      ${headlines}
      <div class="bm-stats">
        <div class="bm-stat"><div class="bm-stat-val">${chapters}</div><div class="bm-stat-lbl">Chapters</div></div>
        <div class="bm-stat"><div class="bm-stat-val">${Math.round(b.rating*20)}%</div><div class="bm-stat-lbl">Score</div></div>
        <div class="bm-stat"><div class="bm-stat-val">${prog}/${chapters}</div><div class="bm-stat-lbl">${prog>0?'Progress':'Read'}</div></div>
        ${extraStats}
      </div>
      <div class="bm-actions">
        ${borrowed
          ?`<button class="btn-danger" onclick="toggleBorrow('${id}');closeBookModal()"><i class="fas fa-undo"></i> Return</button>`
          :`<button class="btn-primary" onclick="toggleBorrow('${id}');closeBookModal()"><i class="fas fa-hand-holding"></i> Borrow</button>`}
        <button class="btn-outline" onclick="openReader('${id}');closeBookModal()"><i class="fas fa-book-open"></i> Read Now</button>
        <button class="btn-ghost" onclick="toggleFavorite('${id}');closeBookModal()"><i class="fas fa-heart"></i> ${fav?'Favorited':'Favorite'}</button>
        <button class="btn-ghost" onclick="toggleWishlist('${id}');closeBookModal()"><i class="fas fa-bookmark"></i> ${wl?'Wishlisted':'Wishlist'}</button>
        <button class="btn-ghost" onclick="shareItem('${id}')"><i class="fas fa-share-alt"></i> Share</button>
      </div>
    </div>`;
  document.getElementById('bookModal').classList.add('show');
}
function closeBookModal(event){if(event && event.target!==event.currentTarget)return;document.getElementById('bookModal').classList.remove('show')}

/* ===================== READER ===================== */
let reader=null;let readerInterval=null;
function openReader(id){
  const item=getItem(id);if(!item)return;
  const prog = state.readingProgress[id] || {chapter:1,minutes:0};
  const chapters = item.id.startsWith('n')?SAMPLE_CHAPTERS_NEWS:item.id.startsWith('m')?SAMPLE_CHAPTERS_MAG:SAMPLE_CHAPTERS_BOOK;
  const maxCh = Math.min(item.chapters||chapters.length,chapters.length);
  reader = {item, chapters, chapter: Math.min(Math.max(prog.chapter,1),maxCh), startTs: Date.now(), elapsed: prog.minutes*60};
  document.getElementById('readerTitle').textContent=item.title;
  document.getElementById('readerOverlay').style.display='flex';
  document.documentElement.setAttribute('data-reader-theme', state.settings.readerTheme);
  document.body.style.overflow='hidden';
  setFontSizeUI(state.settings.fontSize);
  setReaderTheme(state.settings.readerTheme,false);
  updateReaderBookmark();
  renderReaderChapter();
  clearInterval(readerInterval);
  readerInterval=setInterval(()=>{
    reader.elapsed++;
    const m=Math.floor(reader.elapsed/60),s=reader.elapsed%60;
    const rt=document.getElementById('readerTimer');if(rt)rt.textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  },1000);
  pushNotification(`Now reading: "${item.title}" 📖`,'fa-book-open','',false);
}
function closeReader(){
  if(!reader)return;
  const readMin = Math.max(1,Math.floor(reader.elapsed/60));
  const id=reader.item.id;
  const was0 = !state.readingProgress[id]?.chapter || state.readingProgress[id].chapter<=0;
  state.readingProgress[id]={chapter:reader.chapter, minutes:(state.readingProgress[id]?.minutes||0)+readMin, bookmark:state.readingProgress[id]?.bookmark};
  const today=todayStr();
  let histEntry=state.readingHistory.find(h=>h.id===id && h.date===today);
  if(histEntry){histEntry.minutes=(histEntry.minutes||0)+readMin}
  else{state.readingHistory.push({id,title:reader.item.title,type:reader.item.category,date:today,minutes:readMin})}
  if(readMin>=1)addReadingTime(readMin);
  saveState();
  clearInterval(readerInterval);readerInterval=null;
  reader=null;
  document.getElementById('readerOverlay').style.display='none';
  document.getElementById('readerSettingsPanel').classList.remove('show');
  document.body.style.overflow='';
  refreshCurrent();
}
function renderReaderChapter(){
  if(!reader)return;
  const chap=reader.chapters[reader.chapter-1]||SAMPLE_CHAPTERS_BOOK[0];
  document.getElementById('readerInner').innerHTML=`<h2 class="reader-chapter-title">${chap.title}</h2><div class="reader-text">${chap.content.split('\n\n').map(p=>`<p>${p}</p>`).join('')}</div>`;
  document.getElementById('readerChapNum').textContent=reader.chapter;
  document.getElementById('readerChapTotal').textContent=reader.chapters.length;
  const pct = Math.round(((reader.chapter-1)/Math.max(1,reader.chapters.length-1))*100);
  document.getElementById('readerProgressFill').style.width=pct+'%';
  document.getElementById('readerProgressText').textContent=pct+'%';
  updateReaderBookmark();
  setTimeout(()=>document.querySelector('.reader-content')?.scrollTo({top:0,behavior:'smooth'}),100);
}
function readerPrev(){if(reader.chapter>1){reader.chapter--;renderReaderChapter()}}
function readerNext(){
  if(reader.chapter<reader.chapters.length){reader.chapter++;renderReaderChapter()}
  else{
    if(!state.readingProgress[reader.item.id])state.readingProgress[reader.item.id]={chapter:reader.chapters.length,minutes:0};
    showToast('🎉 You finished this title! Great job!','success');
    pushNotification('🏆 You finished reading! +50 XP Bonus','fa-trophy','success',true);
    state.streak.xp+=50;state.readingProgress[reader.item.id].completed=true;saveState();
  }
}

function toggleReaderSettings(){document.getElementById('readerSettingsPanel').classList.toggle('show')}
function changeFontSize(delta){
  const curr=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--reader-fs')||state.settings.fontSize);
  const fs=Math.max(12,Math.min(26,curr+delta));
  setFontSizeUI(fs);
}
function setFontSizeUI(fs){
  document.documentElement.style.setProperty('--reader-fs',fs+'px');
  document.querySelector('.reader-text')?.style.setProperty('font-size',fs+'px');
  const l=document.getElementById('fontSizeLabel');if(l)l.textContent=fs+'px';
}
function setReaderTheme(t,write=true){
  document.documentElement.setAttribute('data-reader-theme',t);
  if(write){state.settings.readerTheme=t;saveState();const s=document.getElementById('setReaderTheme');if(s)s.value=t}
}
function updateReaderBookmark(){
  if(!reader)return;
  const prog=state.readingProgress[reader.item.id]||{};
  const marked=prog.bookmark===reader.chapter;
  const btn=document.getElementById('readerBookmarkBtn');if(!btn)return;
  btn.innerHTML=marked?'<i class="fas fa-bookmark" style="color:var(--primary)"></i>':'<i class="far fa-bookmark"></i>';
}
function toggleReaderBookmark(){
  if(!reader)return;
  const id=reader.item.id;
  if(!state.readingProgress[id])state.readingProgress[id]={chapter:reader.chapter,minutes:0};
  if(state.readingProgress[id].bookmark===reader.chapter){delete state.readingProgress[id].bookmark;showToast('Bookmark removed','info')}
  else{state.readingProgress[id].bookmark=reader.chapter;showToast('🔖 Chapter bookmarked!','success')}
  saveState();updateReaderBookmark();
}

/* ===================== STREAK SYSTEM ===================== */
function addReadingTime(minutes){
  ensureDailyFresh();
  const today=todayStr();
  state.streak.todayMinutes=(state.streak.todayMinutes||0)+minutes;
  state.streak.totalMinutes=(state.streak.totalMinutes||0)+minutes;
  state.streak.readingDays[today]=(state.streak.readingDays[today]||0)+minutes;
  if(!state.streak.todayDone && state.streak.todayMinutes>=state.streak.dailyGoal){
    state.streak.todayDone=true;
    processStreakIncrement();
    state.streak.xp+=100;
    showToast('🏆 Daily goal achieved! +100 XP','success');
    pushNotification('🔥 You met today\'s reading goal! Keep the streak going.','fa-fire','warning',true);
  }
  state.streak.xp+=1;
  state.streak.lastDate=today;
  checkAchievements();
  saveState();
}
function processStreakIncrement(){
  const today=todayStr();
  const last=state.streak.lastDate;
  const t=new Date(today);
  if(!last){
    state.streak.current=1;
  } else {
    const ld=new Date(last);
    const diff=Math.round((t-ld)/86400000);
    if(today===last){
    } else if(diff===1){state.streak.current++}
    else if(diff>1){state.streak.current=1;showToast('🔥 Streak restarted! Keep reading daily!','warning')}
  }
  state.streak.longest=Math.max(state.streak.longest,state.streak.current);
}
function checkAchievements(){
  let unlocked=false;
  ACHIEVEMENTS.forEach(a=>{
    if(state.streak.current>=a.days && !state.streak.unlockedAch[a.id]){
      state.streak.unlockedAch[a.id]=true;unlocked=true;
      setTimeout(()=>showToast(`🏆 Achievement Unlocked: ${a.name}!`,'success',4000),800);
      state.streak.xp+=200;
      pushNotification(`🏆 Achievement: ${a.name} — ${a.desc}`,'fa-trophy','success',true);
    }
  });
}

function renderStreak(){
  document.getElementById('heroStreak').textContent=state.streak.current;
  document.getElementById('heroLongest').textContent=state.streak.longest;
  document.getElementById('heroReadDays').textContent=Object.keys(state.streak.readingDays).length;
  document.getElementById('heroReadMin').textContent=state.streak.totalMinutes||0;
  document.getElementById('heroLastDate').textContent=fmtDate(state.streak.lastDate||'--');
  renderCalendar();
  renderAchievements();
  updateGoalCard();
  updateXPCard();
  document.getElementById('streakBadge').textContent=`🔥${state.streak.current}`;
}
function renderCalendar(){
  const cal=document.getElementById('streakCalendar');if(!cal)return;
  const now=new Date();const y=now.getFullYear();const m=now.getMonth();
  const first=new Date(y,m,1);const startDay=first.getDay();
  const daysInMonth=new Date(y,m+1,0).getDate();
  const today=todayStr();
  const labels=['S','M','T','W','T','F','S'];
  let html=labels.map(l=>`<div class="cal-head">${l}</div>`).join('');
  for(let i=0;i<startDay;i++)html+=`<div class="cal-day other"></div>`;
  for(let d=1;d<=daysInMonth;d++){
    const dt=new Date(y,m,d);const k=dt.toISOString().slice(0,10);
    const done=!!state.streak.readingDays[k];
    const isToday=k===today;
    html+=`<div class="cal-day ${done?'done':''} ${isToday?'today':''}" title="${k}${done?` • ${state.streak.readingDays[k]} min`:''}">${d}</div>`;
  }
  cal.innerHTML=html;
}
function renderAchievements(){
  const grid=document.getElementById('achievementsGrid');if(!grid)return;
  grid.innerHTML=ACHIEVEMENTS.map(a=>{
    const unlocked=!!state.streak.unlockedAch[a.id]||state.streak.longest>=a.days;
    return `<div class="achievement ${unlocked?'unlocked':''}" title="${a.desc}">
      <div class="ach-icon">${a.icon}</div>
      <div class="ach-name">${a.name}</div>
      <div class="ach-desc">${a.days} days</div>
    </div>`;
  }).join('');
  const count = ACHIEVEMENTS.filter(a=>state.streak.unlockedAch[a.id]||state.streak.longest>=a.days).length;
  document.getElementById('achCount').textContent=`${count}/${ACHIEVEMENTS.length}`;
}
function renderTiming(){checkLibraryStatus()}
function renderSettings(){applySettings()}
function renderProfile(){
  updateProfileUI();
  const myB=Object.keys(state.borrowed).filter(k=>!state.borrowed[k].returned).length;
  const myF=Object.keys(state.favorites).length;
  document.getElementById('psBorrowed').textContent=myB;
  document.getElementById('psFavs').textContent=myF;
  document.getElementById('psStreak').textContent=state.streak.current;
  document.getElementById('psXP').textContent=state.streak.xp;
}

/* ===================== DEMO CONTROLS ===================== */
function demoAddStreak7(){
  const today=new Date();
  for(let i=6;i>=0;i--){
    const d=new Date(today);d.setDate(today.getDate()-i);
    const k=d.toISOString().slice(0,10);
    state.streak.readingDays[k]=state.streak.dailyGoal;
  }
  state.streak.current=7;
  state.streak.longest=Math.max(state.streak.longest,7);
  state.streak.lastDate=todayStr();
  state.streak.todayMinutes=state.streak.dailyGoal;
  state.streak.todayDone=true;
  state.streak.xp+=700;
  checkAchievements();saveState();
  showToast('🔥 7-Day Streak activated!','success');
  pushNotification('🔥 7-Day Reading Streak! Keep going strong.','fa-fire','warning',true);
  refreshCurrent();
}
function demoAddToday(){
  state.streak.todayMinutes=state.streak.dailyGoal;
  state.streak.totalMinutes+=state.streak.dailyGoal;
  state.streak.readingDays[todayStr()]=state.streak.dailyGoal;
  state.streak.todayDone=true;
  processStreakIncrement();
  state.streak.xp+=100;
  checkAchievements();saveState();
  showToast('✅ Today marked as reading complete!','success');
  pushNotification('✅ Daily reading goal met!','fa-check-circle','success',true);
  refreshCurrent();
}
function demoResetStreak(){
  state.streak.current=0;state.streak.todayDone=false;state.streak.todayMinutes=0;saveState();
  showToast('Streak reset','info');refreshCurrent();
}
function demoShowOTP(){
  showToast(`Demo OTP: 612928`,'info',5000);
}
function confirmResetAll(){
  showConfirm('Reset All Data','This will erase EVERYTHING — account, borrowed books, streak, favorites, settings. This cannot be undone.',()=>{
    localStorage.clear();
    state=structuredClone(DEFAULT_STATE);
    showToast('💥 All data reset! Redirecting to login...','success');
    setTimeout(()=>location.reload(),1200);
  },'danger',true);
}
