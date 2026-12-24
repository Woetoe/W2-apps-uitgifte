/* W2 Apps — Jaarband: in welk jaar kwam een liedje uit? Eén regel per jaar: "jaar: Artiest > Titel | Artiest > Titel".
   Staat een liedje hier niet bij, dan zoekt jaarband.js het op. Alleen zetten wat zeker is: het jaar van de eerste uitgave. */
(function (root) {
  'use strict';
  const TEKST = `
1956: Elvis Presley > Hound Dog
1957: Bobby Helms > Jingle Bell Rock | Elvis Presley > Jailhouse Rock
1958: Brenda Lee > Rockin' Around the Christmas Tree | Chuck Berry > Johnny B. Goode
1961: Ben E. King > Stand by Me
1963: Darlene Love > Christmas (Baby Please Come Home) | Andy Williams > It's the Most Wonderful Time of the Year
1964: The Animals > The House of the Rising Sun | Roy Orbison > Oh, Pretty Woman | The Kinks > You Really Got Me
1965: The Rolling Stones > (I Can't Get No) Satisfaction | The Beatles > Yesterday
1966: The Rolling Stones > Paint It Black | Nancy Sinatra > These Boots Are Made for Walkin'
1967: Aretha Franklin > Respect | Procol Harum > A Whiter Shade of Pale | Van Morrison > Brown Eyed Girl | The Doors > Light My Fire
1968: The Beatles > Hey Jude | Simon & Garfunkel > Mrs. Robinson | Louis Armstrong > What a Wonderful World
1969: Elvis Presley > Suspicious Minds | Neil Diamond > Sweet Caroline | Shocking Blue > Venus | David Bowie > Space Oddity | Creedence Clearwater Revival > Bad Moon Rising
1970: Simon & Garfunkel > Bridge over Troubled Water | José Feliciano > Feliz Navidad | Mungo Jerry > In the Summertime
1971: John Lennon > Imagine | John Lennon > Happy Xmas (War Is Over) | John Denver > Take Me Home, Country Roads | Don McLean > American Pie
1972: Stevie Wonder > Superstition
1973: Golden Earring > Radar Love | Slade > Merry Xmas Everybody | Wizzard > I Wish It Could Be Christmas Everyday | Elton John > Step into Christmas | Dolly Parton > Jolene
1974: ABBA > Waterloo | Mud > Lonely This Christmas | Carl Douglas > Kung Fu Fighting
1975: Queen > Bohemian Rhapsody | ABBA > Mamma Mia | ABBA > SOS
1976: ABBA > Dancing Queen | Boney M. > Daddy Cool
1977: Bee Gees > Stayin' Alive | David Bowie > Heroes | Eagles > Hotel California | Fleetwood Mac > Dreams | Normaal > Oerend hard | Queen > We Are the Champions
1978: Earth, Wind & Fire > September | Gloria Gaynor > I Will Survive | Chic > Le Freak | Toto > Hold the Line | Boney M. > Rasputin | Kate Bush > Wuthering Heights | Village People > Y.M.C.A.
1979: Queen > Don't Stop Me Now | Donna Summer > Hot Stuff | Paul McCartney > Wonderful Christmastime | The Buggles > Video Killed the Radio Star | The Police > Message in a Bottle | AC/DC > Highway to Hell
1980: Blondie > Call Me | David Bowie > Ashes to Ashes
1981: Phil Collins > In the Air Tonight | Journey > Don't Stop Believin' | Kim Wilde > Kids in America | Soft Cell > Tainted Love
1982: Michael Jackson > Billie Jean | Survivor > Eye of the Tiger | Toto > Africa | Golden Earring > Twilight Zone | The Clash > Should I Stay or Should I Go
1983: Eurythmics > Sweet Dreams | The Police > Every Breath You Take | Culture Club > Karma Chameleon | Nena > 99 Luftballons | David Bowie > Let's Dance | Billy Joel > Uptown Girl | Elton John > I'm Still Standing | Lionel Richie > All Night Long | Michael Jackson > Beat It | Cyndi Lauper > Girls Just Want to Have Fun | Bonnie Tyler > Total Eclipse of the Heart
1984: Queen > Radio Ga Ga | Prince > Purple Rain | Wham! > Last Christmas | Wham! > Wake Me Up Before You Go-Go | George Michael > Careless Whisper | Bruce Springsteen > Dancing in the Dark | Alphaville > Forever Young | Duran Duran > Wild Boys | Band Aid > Do They Know It's Christmas? | Queen > Thank God It's Christmas | Bronski Beat > Smalltown Boy | Stevie Wonder > I Just Called to Say I Love You
1985: Simple Minds > Don't You | Tears for Fears > Everybody Wants to Rule the World | Dire Straits > Money for Nothing | a-ha > Take On Me | Bryan Adams > Summer of '69 | Bryan Adams > Christmas Time | Kate Bush > Running Up That Hill
1986: Bon Jovi > Livin' on a Prayer | Europe > The Final Countdown | Genesis > Invisible Touch | Prince > Kiss
1987: Rick Astley > Never Gonna Give You Up | U2 > With or Without You | Whitney Houston > I Wanna Dance with Somebody | The Pogues > Fairytale of New York | George Michael > Faith | Sting > Englishman in New York | Guns N' Roses > Sweet Child O' Mine
1988: Tracy Chapman > Fast Car | Bobby McFerrin > Don't Worry, Be Happy
1989: Madonna > Like a Prayer | Tina Turner > The Best | Black Box > Ride on Time
1990: Depeche Mode > Enjoy the Silence | Sinéad O'Connor > Nothing Compares 2 U | MC Hammer > U Can't Touch This | Vanilla Ice > Ice Ice Baby
1991: Nirvana > Smells Like Teen Spirit | R.E.M. > Losing My Religion | Bryan Adams > (Everything I Do) I Do It for You | U2 > One
1992: Whitney Houston > I Will Always Love You | Snap! > Rhythm Is a Dancer
1993: Haddaway > What Is Love | 4 Non Blondes > What's Up? | Radiohead > Creep | Lenny Kravitz > Are You Gonna Go My Way
1994: Mariah Carey > All I Want for Christmas Is You | East 17 > Stay Another Day | The Cranberries > Zombie | Marco Borsato > Dromen zijn bedrog | Bon Jovi > Always
1995: Coolio > Gangsta's Paradise | Oasis > Wonderwall | Guus Meeuwis > Het is een nacht | Alanis Morissette > You Oughta Know
1996: Spice Girls > Wannabe | Fugees > Killing Me Softly | Los del Río > Macarena
1997: The Verve > Bitter Sweet Symphony | Blur > Song 2 | Anouk > Nobody's Wife | Aqua > Barbie Girl | Céline Dion > My Heart Will Go On | Natalie Imbruglia > Torn | Elton John > Candle in the Wind 1997
1998: Cher > Believe | Britney Spears > Baby One More Time | Britney Spears > ...Baby One More Time | Stardust > Music Sounds Better with You
1999: Backstreet Boys > I Want It That Way | TLC > No Scrubs | Eiffel 65 > Blue (Da Ba Dee) | Lou Bega > Mambo No. 5
2000: Coldplay > Yellow | *NSYNC > Bye Bye Bye | Bon Jovi > It's My Life
2001: Shakira > Whenever, Wherever | Kylie Minogue > Can't Get You Out of My Head
2002: Eminem > Lose Yourself | Justin Timberlake > Cry Me a River | Las Ketchup > Aserejé
2003: OutKast > Hey Ya! | Beyoncé > Crazy in Love | The White Stripes > Seven Nation Army | 50 Cent > In da Club | The Killers > Mr. Brightside | Evanescence > Bring Me to Life
2004: Green Day > Boulevard of Broken Dreams | Keane > Somewhere Only We Know | Usher > Yeah!
2005: Madonna > Hung Up | Coldplay > Fix You | James Blunt > You're Beautiful
2006: Snow Patrol > Chasing Cars | Shakira > Hips Don't Lie | Amy Winehouse > Back to Black | Amy Winehouse > Rehab | Gnarls Barkley > Crazy
2007: Rihanna > Umbrella
2008: Coldplay > Viva la Vida | Kings of Leon > Use Somebody | Kings of Leon > Sex on Fire | Lady Gaga > Poker Face | Beyoncé > Halo | Duffy > Mercy | Beyoncé > Single Ladies (Put a Ring on It) | Jason Mraz > I'm Yours
2009: The Black Eyed Peas > I Gotta Feeling | Lady Gaga > Bad Romance | Train > Hey, Soul Sister
2010: Adele > Rolling in the Deep | Coldplay > Christmas Lights | Bruno Mars > Just the Way You Are | Katy Perry > Firework
2011: Adele > Someone Like You | Gotye > Somebody That I Used to Know | Rihanna > We Found Love | Avicii > Levels | One Direction > What Makes You Beautiful | Maroon 5 > Moves Like Jagger
2012: Psy > Gangnam Style | Carly Rae Jepsen > Call Me Maybe | Imagine Dragons > Radioactive | Bruno Mars > Locked Out of Heaven
2013: Daft Punk > Get Lucky | Avicii > Wake Me Up | Pharrell Williams > Happy | Katy Perry > Roar | OneRepublic > Counting Stars | Miley Cyrus > Wrecking Ball | Kelly Clarkson > Underneath the Tree | Leona Lewis > One More Sleep | Martin Garrix > Animals | Hozier > Take Me to Church | John Legend > All of Me
2014: Ariana Grande > Santa Tell Me | Taylor Swift > Shake It Off | Mark Ronson > Uptown Funk | Sia > Chandelier | Clean Bandit > Rather Be | Sam Smith > Stay with Me | Ed Sheeran > Thinking Out Loud
2015: Adele > Hello | Justin Bieber > Sorry | Major Lazer > Lean On
2016: Justin Timberlake > Can't Stop the Feeling! | Sia > Cheap Thrills | Rag'n'Bone Man > Human
2017: Ed Sheeran > Shape of You | Ed Sheeran > Perfect | Luis Fonsi > Despacito | Dua Lipa > New Rules | Sia > Snowman | Imagine Dragons > Believer | BLØF > Zoutelande
2018: Lady Gaga > Shallow | Calvin Harris > One Kiss | Lewis Capaldi > Someone You Loved | Ariana Grande > Thank U, Next
2019: The Weeknd > Blinding Lights | Billie Eilish > Bad Guy | Tones and I > Dance Monkey | Duncan Laurence > Arcade | Dua Lipa > Don't Start Now | Danny Vera > Roller Coaster | Harry Styles > Watermelon Sugar
2020: Dua Lipa > Levitating
2021: Olivia Rodrigo > Good 4 U | Ed Sheeran > Bad Habits | Ed Sheeran > Merry Christmas | Adele > Easy on Me | ABBA > Little Things
2022: Harry Styles > As It Was | Taylor Swift > Anti-Hero | S10 > De diepte
2023: Miley Cyrus > Flowers | Teddy Swims > Lose Control
2024: Sabrina Carpenter > Espresso | Chappell Roan > Good Luck, Babe! | Benson Boone > Beautiful Things | Hozier > Too Sweet | Billie Eilish > Birds of a Feather | Shaboozey > A Bar Song`;
  const JAREN = [];
  TEKST.trim().split('\n').forEach(r => { const jaar = +r.slice(0, 4); r.slice(5).split('|').forEach(s => { const [artiest, titel] = s.split(' > ').map(x => x.trim()); JAREN.push({ artiest, titel, jaar }); }); });
  if (typeof module !== 'undefined') module.exports = JAREN; else root.W2Jaren = JAREN;
})(typeof window !== 'undefined' ? window : globalThis);
