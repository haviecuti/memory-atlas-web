import type { ArchivalImage, Memory } from '../lib/types'
import { memoriesZh } from './memoriesZh'
import { graphicMemories } from './graphic'

/*
 * HOW THIS FILE IS ORGANISED
 * - summary, background, facts: documented history, checkable at sourceUrl (Wikipedia).
 * - images: Wikimedia Commons files, saved in /public/images/memories (Wikimedia is unreachable in
 *   mainland China without a VPN); sourceUrl still points to each file's Commons page. To use your own picture,
 *   put it in /public/images and set src: '/images/your-file.jpg'. Leave src out to show a placeholder plate.
 */

const enc = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())

/** A Commons file's local name: its title, ASCII, lower case, dashes. */
const localName = (file: string) =>
  file.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\.[a-z]+$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.jpg'

/** A Wikimedia Commons image, served from the 960px copy saved in /public/images/memories. */
function commons(_hash: string, file: string, meta: Omit<ArchivalImage, 'src' | 'sourceUrl'>): ArchivalImage {
  return {
    src: `/images/memories/${localName(file)}`,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${enc(file)}`,
    ...meta,
  }
}

const wiki = (title: string) => `https://en.wikipedia.org/wiki/${title}`

const documented: Omit<Memory, 'collection'>[] = [
  {
    id: 'paris-exposition-1900',
    index: 'MA-001',
    title: 'The World Comes to Paris',
    place: 'Paris',
    country: 'France',
    lat: 48.8566,
    lon: 2.3522,
    year: 1900,
    dateLabel: '14 April – 12 November 1900',
    category: 'Historical Events',
    themes: ['Gatherings', 'Modern Cities'],
    featured: true,
    summary: 'The Exposition Universelle of 1900 celebrated the century just ending and left Paris the Grand Palais, the Petit Palais and the Pont Alexandre III.',
    background: [
      'The Exposition Universelle ran from April to November 1900 and was among the most visited world’s fairs of its time, with attendance usually given as close to fifty million.',
      'Several of its structures outlived the fair and still stand: the Grand Palais, the Petit Palais and the Pont Alexandre III across the Seine. The first line of the Paris Métro opened in July 1900, while the exposition was under way.',
    ],
    facts: [
      { label: 'Dates', value: '14 April – 12 November 1900' },
      { label: 'Lasting buildings', value: 'Grand Palais, Petit Palais, Pont Alexandre III' },
      { label: 'Also in 1900', value: 'Métro Line 1 opens in July' },
    ],
    sourceUrl: wiki('Exposition_Universelle_(1900)'),
    images: [
      commons('4/4a', "L'Exposition_de_Paris,_LDUT1210(3)(3).jpg", {
        alt: 'Illustrated cover of a 1900 album on the Paris exposition',
        caption: 'L’Exposition de Paris, illustrated album, 1900.',
        credit: 'Luigi Loir; La Librairie Illustrée, 1900',
        license: 'CC0',
      }),
    ],
  },
  {
    id: 'hanoi-long-bien-1902',
    index: 'MA-002',
    title: 'A Bridge Across the Red River',
    place: 'Hanoi',
    country: 'Vietnam',
    lat: 21.0431,
    lon: 105.859,
    year: 1902,
    dateLabel: 'Completed 1902',
    category: 'Architecture',
    themes: ['Journeys', 'Modern Cities'],
    featured: true,
    summary: 'Long Biên Bridge, built 1898–1902 and first named after Governor-General Paul Doumer, carried Hanoi across the Red River.',
    background: [
      'The steel cantilever bridge was built between 1898 and 1902 under the French colonial administration and was originally named Pont Paul-Doumer. At about 1.7 kilometres it was one of the longest bridges in Asia when it opened.',
      'It was bombed repeatedly during the Vietnam War and repaired each time. Today it carries trains, motorbikes, bicycles and people on foot.',
    ],
    facts: [
      { label: 'Built', value: '1898–1902' },
      { label: 'Original name', value: 'Pont Paul-Doumer' },
      { label: 'Length', value: 'About 1.7 km' },
    ],
    sourceUrl: wiki('Long_Bi%C3%AAn_Bridge'),
    images: [
      commons('9/92', 'Long_Biên_Bridge_-_panoramio.jpg', {
        alt: 'The steel spans of Long Biên Bridge over the Red River',
        caption: 'Long Biên Bridge, Hanoi. Contemporary photograph.',
        credit: 'Panoramio contributor, via Wikimedia Commons',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'new-york-grand-central-1913',
    index: 'MA-003',
    title: 'A Concourse Under the Stars',
    place: 'New York',
    country: 'United States',
    lat: 40.7527,
    lon: -73.9772,
    year: 1913,
    dateLabel: '2 February 1913',
    category: 'Architecture',
    themes: ['Journeys', 'Modern Cities'],
    summary: 'Grand Central Terminal opened in 1913, a Beaux-Arts station whose main concourse is painted with the constellations.',
    background: [
      'Designed by the firms Reed & Stem and Warren & Wetmore, the terminal opened on 2 February 1913. Its main concourse is known for a ceiling painted with the zodiac constellations.',
      'Plans to build a tower over the terminal led to a long preservation fight. In 1978 the U.S. Supreme Court upheld New York City’s landmarks law in Penn Central Transportation Co. v. New York City.',
    ],
    facts: [
      { label: 'Opened', value: '2 February 1913' },
      { label: 'Architects', value: 'Reed & Stem; Warren & Wetmore' },
      { label: 'Preserved', value: 'Landmark law upheld, 1978' },
    ],
    sourceUrl: wiki('Grand_Central_Terminal'),
    images: [
      commons('7/71', 'Image-Grand_central_Station_Outside_Night_2.jpg', {
        alt: 'The façade of Grand Central Terminal lit at night',
        caption: 'Grand Central Terminal at night. Contemporary photograph.',
        credit: 'Wikimedia Commons contributor',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'tokyo-station-1914',
    index: 'MA-004',
    title: 'Red Brick at Marunouchi',
    place: 'Tokyo',
    country: 'Japan',
    lat: 35.6812,
    lon: 139.7671,
    year: 1914,
    dateLabel: 'December 1914',
    category: 'Architecture',
    themes: ['Journeys', 'Modern Cities'],
    summary: 'Tokyo Station’s red-brick Marunouchi building, designed by Tatsuno Kingo, opened in 1914 and was restored to its original form in 2012.',
    background: [
      'The station opened in December 1914. Its Marunouchi building, designed by the architect Tatsuno Kingo, is faced in red brick.',
      'Air raids in 1945 destroyed the domes and upper floor; the building was repaired in a simplified form. A restoration completed in 2012 brought back the third floor and the domed roofs.',
    ],
    facts: [
      { label: 'Opened', value: 'December 1914' },
      { label: 'Architect', value: 'Tatsuno Kingo' },
      { label: 'Restored', value: '2012' },
    ],
    sourceUrl: wiki('Tokyo_Station'),
    images: [
      commons('1/1d', 'Tokyo-STA_Marunouchi-Entrance_2023.jpg', {
        alt: 'The red-brick Marunouchi entrance of Tokyo Station',
        caption: 'Marunouchi entrance, Tokyo Station. Photograph, 2023.',
        credit: 'Wikimedia Commons contributor, 2023',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'luxor-tutankhamun-1922',
    index: 'MA-005',
    title: 'Wonderful Things in the Valley',
    place: 'Valley of the Kings, Luxor',
    country: 'Egypt',
    lat: 25.7402,
    lon: 32.6014,
    year: 1922,
    dateLabel: 'November 1922',
    category: 'Historical Events',
    themes: ['Discovery', 'Heritage'],
    featured: true,
    summary: 'In November 1922 Howard Carter’s team found the steps to the tomb of Tutankhamun, now catalogued as KV62.',
    background: [
      'The excavation was led by the archaeologist Howard Carter and funded by Lord Carnarvon. The first step down to the tomb was uncovered on 4 November 1922, and the sealed doorway was opened later that month.',
      'The tomb, catalogued as KV62 in the Valley of the Kings, was found largely intact. Clearing and recording its contents took about ten years.',
    ],
    facts: [
      { label: 'First step found', value: '4 November 1922' },
      { label: 'Led by', value: 'Howard Carter' },
      { label: 'Catalogue', value: 'KV62' },
    ],
    sourceUrl: wiki('Tomb_of_Tutankhamun'),
    images: [
      commons('f/f9', "Inside_Pharaoh_Tutankhamun's_tomb,_18th_dynasty.jpg", {
        alt: 'Painted wall of the burial chamber in the tomb of Tutankhamun',
        caption: 'Burial chamber, tomb of Tutankhamun. Contemporary photograph.',
        credit: 'Wikimedia Commons contributor',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'mumbai-gateway-1924',
    index: 'MA-006',
    title: 'A Gateway on the Harbour',
    place: 'Mumbai',
    country: 'India',
    lat: 18.922,
    lon: 72.8347,
    year: 1924,
    dateLabel: 'Completed 1924',
    category: 'Architecture',
    themes: ['Journeys', 'Monuments & Faith'],
    summary: 'The Gateway of India, designed by George Wittet, was completed in 1924 on the waterfront at Apollo Bunder.',
    background: [
      'The arch was built to commemorate the landing of King George V and Queen Mary at Apollo Bunder in 1911. Designed by George Wittet, it was completed in 1924.',
      'In February 1948, after independence, the last British troops to leave India marched out through the Gateway.',
    ],
    facts: [
      { label: 'Completed', value: '1924' },
      { label: 'Architect', value: 'George Wittet' },
      { label: 'Site', value: 'Apollo Bunder waterfront' },
    ],
    sourceUrl: wiki('Gateway_of_India'),
    images: [
      commons('3/3a', 'Mumbai_03-2016_30_Gateway_of_India.jpg', {
        alt: 'The basalt arch of the Gateway of India',
        caption: 'Gateway of India, Mumbai. Photograph, 2016.',
        credit: 'A. Savin, 2016',
        license: 'Free Art License',
      }),
    ],
  },
  {
    id: 'barcelona-gaudi-1926',
    index: 'MA-007',
    title: 'The Architect of an Unfinished Church',
    place: 'Barcelona',
    country: 'Spain',
    lat: 41.4036,
    lon: 2.1744,
    year: 1926,
    dateLabel: '10 June 1926',
    category: 'Art & Culture',
    themes: ['Monuments & Faith', 'Heritage'],
    summary: 'Antoni Gaudí died in Barcelona in June 1926, leaving the Sagrada Família, the work of his last decades, unfinished.',
    background: [
      'Gaudí was struck by a tram in Barcelona on 7 June 1926 and died three days later. He had devoted his final years almost entirely to the Sagrada Família, begun in 1882.',
      'Construction has continued for a century since his death. The church was consecrated as a minor basilica in 2010.',
    ],
    facts: [
      { label: 'Died', value: '10 June 1926' },
      { label: 'Work begun', value: '1882' },
      { label: 'Consecrated', value: '2010' },
    ],
    sourceUrl: wiki('Antoni_Gaud%C3%AD'),
    images: [
      commons('7/72', 'Antoni_Gaudi_1878.jpg', {
        alt: 'Portrait photograph of the young Antoni Gaudí',
        caption: 'Antoni Gaudí, photographed in 1878.',
        credit: 'Pau Audouard, 1878',
        license: 'Public domain',
      }),
    ],
  },
  {
    id: 'rio-cristo-1931',
    index: 'MA-008',
    title: 'Arms Open Over the City',
    place: 'Rio de Janeiro',
    country: 'Brazil',
    lat: -22.9519,
    lon: -43.2105,
    year: 1931,
    dateLabel: '12 October 1931',
    category: 'Art & Culture',
    themes: ['Monuments & Faith'],
    featured: true,
    summary: 'Christ the Redeemer, by the sculptor Paul Landowski and the engineer Heitor da Silva Costa, was inaugurated on Corcovado in 1931.',
    background: [
      'The statue was designed by the French sculptor Paul Landowski and built by the Brazilian engineer Heitor da Silva Costa, with the face modelled by Gheorghe Leonida. It is made of reinforced concrete clad in soapstone.',
      'Standing about 30 metres tall on the summit of Corcovado, it was inaugurated on 12 October 1931.',
    ],
    facts: [
      { label: 'Inaugurated', value: '12 October 1931' },
      { label: 'Height', value: 'About 30 m, without pedestal' },
      { label: 'Material', value: 'Reinforced concrete and soapstone' },
    ],
    sourceUrl: wiki('Christ_the_Redeemer_(statue)'),
    images: [
      commons('4/4f', 'Christ_the_Redeemer_-_Cristo_Redentor.jpg', {
        alt: 'The statue of Christ the Redeemer against the sky',
        caption: 'Christ the Redeemer, Corcovado. Photograph, 2022.',
        credit: 'Arne Müseler, 2022',
        license: 'CC BY-SA 3.0 DE',
      }),
    ],
  },
  {
    id: 'london-olympics-1948',
    index: 'MA-009',
    title: 'The Austerity Games',
    place: 'London',
    country: 'United Kingdom',
    lat: 51.556,
    lon: -0.2795,
    year: 1948,
    dateLabel: '29 July – 14 August 1948',
    category: 'Everyday Life',
    themes: ['Gatherings'],
    summary: 'London hosted the first Summer Olympics since 1936, in a city still under post-war rationing.',
    background: [
      'The 1948 Games were the first Summer Olympics held since 1936. With rationing still in force, no new venues were built; events used existing grounds, with Wembley Stadium at the centre.',
      'Athletes were housed in existing accommodation such as military camps and colleges rather than in a purpose-built village, which is why the Games are often called the Austerity Games.',
    ],
    facts: [
      { label: 'Dates', value: '29 July – 14 August 1948' },
      { label: 'Main stadium', value: 'Wembley' },
      { label: 'New venues', value: 'None built' },
    ],
    sourceUrl: wiki('1948_Summer_Olympics'),
    images: [
      {
        alt: 'Placeholder for a photograph of Wembley Stadium in 1948',
        caption: 'Plate awaiting a photograph of the 1948 Games.',
        credit: 'No image yet',
        license: 'Placeholder',
      },
    ],
  },
  {
    id: 'tokyo-tower-1958',
    index: 'MA-010',
    title: 'A Lattice Tower in Orange and White',
    place: 'Tokyo',
    country: 'Japan',
    lat: 35.6586,
    lon: 139.7454,
    year: 1958,
    dateLabel: 'Opened December 1958',
    category: 'Technology',
    themes: ['Modern Cities'],
    summary: 'Tokyo Tower, a 333-metre broadcasting tower inspired by the Eiffel Tower, opened at the end of 1958.',
    background: [
      'Built as a broadcasting tower, it opened in December 1958 and stands 333 metres tall. Its lattice design is modelled on the Eiffel Tower.',
      'It is painted in white and international orange to comply with air-safety regulations.',
    ],
    facts: [
      { label: 'Opened', value: 'December 1958' },
      { label: 'Height', value: '333 m' },
      { label: 'Purpose', value: 'Broadcasting' },
    ],
    sourceUrl: wiki('Tokyo_Tower'),
    images: [
      commons('5/58', 'Tokyo_Tower_2023.jpg', {
        alt: 'Tokyo Tower in orange and white',
        caption: 'Tokyo Tower. Photograph, 2023.',
        credit: 'Wikimedia Commons contributor, 2023',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'liverpool-cavern-1961',
    index: 'MA-011',
    title: 'Lunchtime in a Cellar',
    place: 'Liverpool',
    country: 'United Kingdom',
    lat: 53.4065,
    lon: -2.9879,
    year: 1961,
    dateLabel: '9 February 1961',
    category: 'Music',
    themes: ['Gatherings'],
    featured: true,
    summary: 'The Beatles first played the Cavern Club on 9 February 1961 and returned to its cellar stage hundreds of times.',
    background: [
      'The Cavern Club opened in 1957 as a jazz club in a cellar on Mathew Street. The Beatles played their first show there on 9 February 1961.',
      'They performed at the club around 292 times up to August 1963. Brian Epstein first saw them there in November 1961 and became their manager.',
    ],
    facts: [
      { label: 'Club opened', value: '1957' },
      { label: 'First Beatles show', value: '9 February 1961' },
      { label: 'Last Beatles show', value: 'August 1963' },
    ],
    sourceUrl: wiki('The_Cavern_Club'),
    images: [
      commons('3/3e', 'The_Cavern_of_the_Cavern_Club_(clip),_2009.jpg', {
        alt: 'The arched brick cellar stage of the Cavern Club',
        caption: 'The cellar of the Cavern Club. Photograph, 2009.',
        credit: 'Wikimedia Commons contributor, 2009',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'bethel-woodstock-1969',
    index: 'MA-012',
    title: 'Three Days on a Dairy Farm',
    place: 'Bethel, New York',
    country: 'United States',
    lat: 41.701,
    lon: -74.88,
    year: 1969,
    dateLabel: '15–18 August 1969',
    category: 'Music',
    themes: ['Gatherings', 'Freedom'],
    summary: 'The Woodstock Music & Art Fair drew an estimated 400,000 people to Max Yasgur’s dairy farm in Bethel, New York.',
    background: [
      'The festival was held on Max Yasgur’s dairy farm in Bethel, New York, from 15 to 18 August 1969. Attendance is usually estimated at around 400,000.',
      'Thirty-two acts played over the weekend. Jimi Hendrix closed the festival on the morning of 18 August.',
    ],
    facts: [
      { label: 'Dates', value: '15–18 August 1969' },
      { label: 'Site', value: 'Max Yasgur’s dairy farm' },
      { label: 'Attendance', value: 'About 400,000 (estimate)' },
    ],
    sourceUrl: wiki('Woodstock'),
    images: [
      commons('b/b7', 'Woodstock_poster.jpg', {
        alt: 'The 1969 Woodstock festival poster with a bird on a guitar neck',
        caption: 'Festival poster, 1969.',
        credit: 'Arnold Skolnick, 1969',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'florida-apollo-11-1969',
    index: 'MA-013',
    title: 'Leaving From Pad 39A',
    place: 'Kennedy Space Center, Florida',
    country: 'United States',
    lat: 28.6082,
    lon: -80.6041,
    year: 1969,
    dateLabel: '16–24 July 1969',
    category: 'Technology',
    themes: ['Discovery', 'Journeys'],
    summary: 'Apollo 11 launched from Kennedy Space Center on 16 July 1969; four days later two of its crew walked on the Moon.',
    background: [
      'Apollo 11 lifted off from Launch Complex 39A on 16 July 1969 with Neil Armstrong, Buzz Aldrin and Michael Collins aboard.',
      'Armstrong and Aldrin landed in the Sea of Tranquility on 20 July while Collins remained in lunar orbit. The crew returned to Earth on 24 July.',
    ],
    facts: [
      { label: 'Launch', value: '16 July 1969, LC-39A' },
      { label: 'Landing', value: '20 July 1969, Sea of Tranquility' },
      { label: 'Return', value: '24 July 1969' },
    ],
    sourceUrl: wiki('Apollo_11'),
    images: [
      commons('4/41', 'A_Man_on_the_Moon,_AS11-40-5903_(cropped).jpg', {
        alt: 'Buzz Aldrin standing on the lunar surface',
        caption: 'Buzz Aldrin on the Moon, 20 July 1969 (NASA AS11-40-5903).',
        credit: 'Neil A. Armstrong / NASA, 1969',
        license: 'Public domain',
      }),
    ],
  },
  {
    id: 'sydney-opera-house-1973',
    index: 'MA-014',
    title: 'Sails on Bennelong Point',
    place: 'Sydney',
    country: 'Australia',
    lat: -33.8568,
    lon: 151.2153,
    year: 1973,
    dateLabel: '20 October 1973',
    category: 'Architecture',
    themes: ['Heritage', 'Modern Cities'],
    summary: 'Jørn Utzon’s Sydney Opera House was opened by Queen Elizabeth II in 1973, sixteen years after his design won the competition.',
    background: [
      'The Danish architect Jørn Utzon won the design competition in 1957. He left the project in 1966, and the building was completed by others.',
      'It was formally opened on 20 October 1973 and was inscribed as a UNESCO World Heritage Site in 2007.',
    ],
    facts: [
      { label: 'Opened', value: '20 October 1973' },
      { label: 'Architect', value: 'Jørn Utzon' },
      { label: 'World Heritage', value: '2007' },
    ],
    sourceUrl: wiki('Sydney_Opera_House'),
    images: [
      commons('3/38', 'Sydney_opera_house_side_view.jpg', {
        alt: 'Side view of the shell roofs of the Sydney Opera House',
        caption: 'Sydney Opera House. Contemporary photograph.',
        credit: 'Wikimedia Commons contributor',
        license: 'See file page',
      }),
    ],
  },
  {
    id: 'berlin-wall-1989',
    index: 'MA-015',
    title: 'The Night the Wall Opened',
    place: 'Berlin',
    country: 'Germany',
    lat: 52.5163,
    lon: 13.3777,
    year: 1989,
    dateLabel: '9 November 1989',
    category: 'Historical Events',
    themes: ['Freedom'],
    featured: true,
    summary: 'On the night of 9 November 1989 East Germans crossed freely into West Berlin as the border crossings opened.',
    background: [
      'At a press conference on the evening of 9 November 1989, East German official Günter Schabowski announced new travel rules and said they took effect immediately. Crowds gathered at the crossings, and that night the guards opened them.',
      'Germany was reunified less than a year later, on 3 October 1990.',
    ],
    facts: [
      { label: 'Date', value: '9 November 1989' },
      { label: 'First crossing opened', value: 'Bornholmer Straße' },
      { label: 'Reunification', value: '3 October 1990' },
    ],
    sourceUrl: wiki('Fall_of_the_Berlin_Wall'),
    images: [
      {
        src: '/images/memories/west-and-east-germans-at-the-brandenburg-gate-in-1989.jpg',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:West_and_East_Germans_at_the_Brandenburg_Gate_in_1989.jpg',
        alt: 'Crowds standing on the Berlin Wall at the Brandenburg Gate',
        caption: 'West and East Germans at the Brandenburg Gate, 1989.',
        credit: 'Unknown photographer, 1989',
        license: 'CC BY-SA 3.0',
      },
    ],
  },
  {
    id: 'hoi-an-1999',
    index: 'MA-016',
    title: 'An Old Port Remembered',
    place: 'Hội An',
    country: 'Vietnam',
    lat: 15.8801,
    lon: 108.338,
    year: 1999,
    dateLabel: 'Inscribed December 1999',
    category: 'Traditions',
    themes: ['Heritage', 'Journeys'],
    summary: 'Hội An Ancient Town, a trading port of the 15th to 19th centuries, was inscribed on the UNESCO World Heritage List in 1999.',
    background: [
      'Hội An was a busy South-East Asian trading port between the 15th and 19th centuries, where Vietnamese, Chinese and Japanese merchants lived and traded.',
      'UNESCO inscribed Hội An Ancient Town as a World Heritage Site in 1999, describing it as an exceptionally well-preserved example of a traditional trading port.',
    ],
    facts: [
      { label: 'Inscribed', value: 'December 1999' },
      { label: 'Trading era', value: '15th–19th century' },
      { label: 'Landmark', value: 'Japanese Covered Bridge' },
    ],
    sourceUrl: wiki('H%E1%BB%99i_An'),
    images: [
      {
        alt: 'Placeholder for a photograph of Hội An’s old town',
        caption: 'Plate awaiting a photograph of Hội An.',
        credit: 'No image yet',
        license: 'Placeholder',
      },
    ],
  },
  {
    id: 'mexico-dia-de-muertos-2008',
    index: 'MA-017',
    title: 'Marigolds for the Returning',
    place: 'Mexico City',
    country: 'Mexico',
    lat: 19.4326,
    lon: -99.1332,
    year: 2008,
    dateLabel: 'Inscribed by UNESCO, 2008',
    category: 'Traditions',
    themes: ['Heritage', 'Monuments & Faith'],
    summary: 'Día de Muertos, observed across Mexico on 1–2 November, was inscribed on UNESCO’s list of Intangible Cultural Heritage in 2008.',
    background: [
      'Families build ofrendas, home altars with photographs, food and cempasúchil marigolds, to welcome the dead back on 1 and 2 November.',
      'The elegant skeleton La Catrina comes from an etching by José Guadalupe Posada made around 1910. UNESCO inscribed the festivity on its Representative List of Intangible Cultural Heritage in 2008.',
    ],
    facts: [
      { label: 'Observed', value: '1–2 November' },
      { label: 'UNESCO list', value: '2008' },
      { label: 'La Catrina', value: 'After José Guadalupe Posada, c. 1910' },
    ],
    sourceUrl: wiki('Day_of_the_Dead'),
    images: [
      commons('6/68', 'Catrina_3.jpg', {
        alt: 'A person in La Catrina face paint and flowers',
        caption: 'La Catrina, Día de Muertos. Photograph, 2015.',
        credit: 'Paolaricaurte, 2015',
        license: 'CC BY-SA 4.0',
      }),
    ],
  },
  {
    id: 'dubai-burj-khalifa-2010',
    index: 'MA-018',
    title: 'A Needle in the Desert Sky',
    place: 'Dubai',
    country: 'United Arab Emirates',
    lat: 25.1972,
    lon: 55.2744,
    year: 2010,
    dateLabel: '4 January 2010',
    category: 'Technology',
    themes: ['Modern Cities'],
    summary: 'Burj Khalifa opened in January 2010 and, at 828 metres, became the tallest building in the world.',
    background: [
      'Designed by Skidmore, Owings & Merrill, with Adrian Smith as lead architect, the tower opened on 4 January 2010.',
      'At 828 metres it has remained the tallest building in the world since its completion.',
    ],
    facts: [
      { label: 'Opened', value: '4 January 2010' },
      { label: 'Height', value: '828 m' },
      { label: 'Architects', value: 'Skidmore, Owings & Merrill' },
    ],
    sourceUrl: wiki('Burj_Khalifa'),
    images: [
      commons('9/90', 'Burj_Khalifa_(worlds_tallest_building)_and_the_Dubai_skyline_(25781049892).jpg', {
        alt: 'Burj Khalifa rising above the Dubai skyline',
        caption: 'Burj Khalifa and the Dubai skyline. Photograph, 2016.',
        credit: 'Imran Shahabuddin, 2016',
        license: 'CC BY 2.0',
      }),
    ],
  },
]

export const memories: Memory[] = [
  ...documented.map((m) => ({
    ...m,
    collection: 'memories' as const,
    titleZh: memoriesZh[m.id]?.title,
    placeZh: memoriesZh[m.id]?.place,
    countryZh: memoriesZh[m.id]?.country,
  })),
  ...graphicMemories,
]

export const memoryById = Object.fromEntries(memories.map((m) => [m.id, m])) as Record<string, Memory>

/** Memories that share a category or theme, nearest in time first. */
export function relatedMemories(m: Memory, limit = 3): Memory[] {
  return memories
    .filter((o) => o.id !== m.id)
    .map((o) => ({
      o,
      score: (o.category === m.category ? 2 : 0) + o.themes.filter((t) => m.themes.includes(t)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || Math.abs(a.o.year - m.year) - Math.abs(b.o.year - m.year))
    .slice(0, limit)
    .map((x) => x.o)
}

export function formatCoords(lat: number, lon: number) {
  const f = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`
  return `${f(lat, 'N', 'S')}, ${f(lon, 'E', 'W')}`
}
